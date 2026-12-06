import { describe, expect, it, vi } from 'vitest';
import { credentialsFromAuth } from '../../src/core/auth.ts';
import { TaskTimeoutError } from '../../src/core/errors.ts';
import { HttpClient } from '../../src/core/http.ts';
import { waitForTask } from '../../src/core/tasks.ts';
import { fakeClock } from '../helpers/clock.ts';
import { json, mockFetch } from '../helpers/mock-fetch.ts';

const BASE = 'https://api.test';
const TASK_ID = 'c0ffee00-task';

function task(state: string, progress: { current: number; total: number } | null = null) {
  return json(200, { id: TASK_ID, state, progress });
}

function setup() {
  const mock = mockFetch();
  const clock = fakeClock();
  const delays: number[] = [];
  const http = new HttpClient({
    baseUrl: BASE,
    credentials: credentialsFromAuth({ type: 'token', token: 'tok' }),
    fetch: mock.fetch,
  });
  const deps = {
    now: clock.now,
    sleep: async (ms: number, signal: AbortSignal | undefined) => {
      delays.push(ms);
      clock.advance(ms);
      if (signal?.aborted) throw signal.reason;
    },
  };
  return { http, mock, deps, delays };
}

describe('waitForTask', () => {
  it('polls until the task succeeds, reporting progress', async () => {
    const { http, mock, deps, delays } = setup();
    mock.enqueue(task('queued'), task('running', { current: 1, total: 3 }), task('succeeded'));
    const onProgress = vi.fn();
    const result = await waitForTask(http, TASK_ID, { onProgress }, deps);
    expect(result).toEqual({ id: TASK_ID, state: 'succeeded', progress: null });
    expect(onProgress.mock.calls.map(([t]) => t.state)).toEqual(['queued', 'running', 'succeeded']);
    expect(onProgress.mock.calls[1]?.[0].progress).toEqual({ current: 1, total: 3 });
    expect(delays).toEqual([3000, 3000]);
    expect(mock.requests[0]?.url).toBe(`${BASE}/api/v2/tasks/${TASK_ID}`);
  });

  it('returns a failed task rather than throwing', async () => {
    const { http, mock, deps } = setup();
    mock.enqueue(task('failed'));
    expect((await waitForTask(http, TASK_ID, {}, deps))?.state).toBe('failed');
  });

  it('times out on a task that stays queued, keeping the last state', async () => {
    const { http, mock, deps, delays } = setup();
    mock.enqueue(task('queued'), task('queued'), task('queued'), task('queued'));
    const error = await waitForTask(http, TASK_ID, { interval: 2000, timeout: 5000 }, deps).catch(
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(TaskTimeoutError);
    const timeout = error as TaskTimeoutError;
    expect(timeout.taskId).toBe(TASK_ID);
    expect(timeout.timeout).toBe(5000);
    expect(timeout.lastTask).toEqual({ id: TASK_ID, state: 'queued', progress: null });
    expect(timeout.message).toContain('report "queued" forever');
    expect(delays).toEqual([2000, 2000]);
    expect(mock.requests).toHaveLength(3);
  });

  it('resolves to null at once when nothing was queued', async () => {
    const { http, mock, deps } = setup();
    expect(await waitForTask(http, null, {}, deps)).toBeNull();
    expect(mock.requests).toHaveLength(0);
  });

  it('refuses to poll more often than every 2 seconds', async () => {
    const { http, deps } = setup();
    await expect(waitForTask(http, TASK_ID, { interval: 1000 }, deps)).rejects.toThrow(
      'interval must be at least 2000 ms',
    );
    await expect(waitForTask(http, TASK_ID, { timeout: 0 }, deps)).rejects.toThrow('timeout');
  });

  it('stops when the caller aborts during a wait', async () => {
    const { http, mock, deps } = setup();
    const controller = new AbortController();
    mock.enqueue(task('running'));
    const reason = new Error('stop waiting');
    const pending = waitForTask(
      http,
      TASK_ID,
      { signal: controller.signal, onProgress: () => controller.abort(reason) },
      deps,
    );
    await expect(pending).rejects.toBe(reason);
    expect(mock.requests).toHaveLength(1);
  });
});
