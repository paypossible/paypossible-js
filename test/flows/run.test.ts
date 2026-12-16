import { describe, expect, it } from 'vitest';
import { FlowError, type PrequalifyStep } from '../../src/flows/errors.ts';
import { FlowRun, Stop } from '../../src/flows/run.ts';
import type { LeadDetail } from '../../src/generated/schemas.ts';
import { flowSetup, LEAD_ID, TASK_ID, task } from '../helpers/flows.ts';
import { json } from '../helpers/mock-fetch.ts';

const lead = (status: string) => ({ id: LEAD_ID, status }) as LeadDetail;

describe('FlowRun', () => {
  it('reports each step with a snapshot of the records', () => {
    const seen: [string, unknown][] = [];
    const run = new FlowRun<PrequalifyStep>('prequalify', 'load', {
      onStep: (step, records) => seen.push([step, records]),
    });
    run.enter('load');
    run.keep('lead', lead('pending'));
    run.enter('validate');
    expect(seen).toEqual([
      ['load', {}],
      ['validate', { lead: lead('pending') }],
    ]);
    expect(run.step).toBe('validate');
  });

  it('wraps a Stop and any other error with the step and records', async () => {
    const run = new FlowRun<PrequalifyStep>('prequalify', 'load', {});
    const stopped = await run
      .guard(async () => {
        run.keep('lead', lead('expired'));
        throw new Stop('the lead is expired');
      })
      .catch((e: unknown) => e);
    expect(stopped).toBeInstanceOf(FlowError);
    expect(stopped).toMatchObject({ step: 'load', lead: lead('expired') });
    expect((stopped as FlowError).cause).toBeUndefined();

    const cause = new RangeError('boom');
    const failed = await run
      .guard(async () => {
        throw cause;
      })
      .catch((e: unknown) => e);
    expect(failed).toMatchObject({ step: 'load', cause });
  });

  it('waits for the task, then polls the record while it is busy', async () => {
    const { client, mock, deps, delays } = flowSetup();
    mock.enqueue(task('succeeded'), json(200, { n: 1 }), json(200, { n: 2 }));
    const run = new FlowRun<PrequalifyStep>('prequalify', 'wait', {}, deps);
    const result = await run.waitFor(
      client,
      TASK_ID,
      async () => (await client.leads.get(LEAD_ID)) as unknown as { n: number },
      (record) => record.n < 2,
      () => 'still busy',
    );
    expect(result).toEqual({ n: 2 });
    expect(run.records.task?.state).toBe('succeeded');
    expect(delays).toEqual([3000]);
  });

  it('stops at the deadline, naming what was still busy', async () => {
    const { client, mock, deps } = flowSetup();
    mock.enqueue(json(200, { n: 1 }), json(200, { n: 1 }));
    const run = new FlowRun<PrequalifyStep>('prequalify', 'wait', { timeout: 4000 }, deps);
    const error = await run
      .guard(() =>
        run.waitFor(
          client,
          null,
          () => client.leads.get(LEAD_ID),
          () => true,
          () => 'the lead was still processing',
        ),
      )
      .catch((e: unknown) => e);
    expect(error).toMatchObject({
      step: 'wait',
      message: 'prequalify failed at wait: the lead was still processing after 4000 ms',
    });
  });

  it('rejects bad options', () => {
    expect(() => new FlowRun('prequalify', 'load', { interval: 100 })).toThrow(TypeError);
    expect(() => new FlowRun('prequalify', 'load', { timeout: -1 })).toThrow(TypeError);
  });
});
