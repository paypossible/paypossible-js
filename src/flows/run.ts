/**
 * The machinery every flow shares: options, the current step, the records read
 * so far, waiting on background work, and wrapping failures in `FlowError`.
 * @internal
 */
import type { PayPossible } from '../client.ts';
import { TaskTimeoutError } from '../core/errors.ts';
import { defaultSleep, type Sleep } from '../core/http.ts';
import {
  DEFAULT_POLL_INTERVAL_MS,
  DEFAULT_TASK_TIMEOUT_MS,
  MIN_POLL_INTERVAL_MS,
} from '../core/tasks.ts';
import type { RequestOptions } from '../core/types.ts';
import type { Task } from '../generated/schemas.ts';
import { FlowError, type FlowName, type FlowRecords, type FlowStep } from './errors.ts';

/** Options every flow takes. */
export interface FlowOptions<Step extends FlowStep = FlowStep> {
  /** Milliseconds between polls of a task and of the record it works on; at least 2000. Default 3000. */
  interval?: number;
  /** How long each wait for the lender may take, in milliseconds. Default 120000. */
  timeout?: number;
  /** Cancels the flow. The `FlowError` it throws has the signal's reason as `cause`. */
  signal?: AbortSignal;
  /** Called as each step starts, with the records read so far. */
  onStep?: (step: Step, records: FlowRecords) => void;
  /** Options for each request (timeout, headers, ...). */
  requestOptions?: Omit<RequestOptions, 'signal'>;
}

/** Injectable for tests. */
export interface FlowDeps {
  sleep?: Sleep;
  /** Milliseconds since the epoch. */
  now?: () => number;
}

/** Thrown inside a flow to stop it with a reason; `guard` turns it into a `FlowError`. */
export class Stop {
  readonly reason: string;
  constructor(reason: string) {
    this.reason = reason;
  }
}

/**
 * The parts of a `FlowRun` a shared stage needs, limited to the steps it
 * enters, so any flow that has those steps can hand its run to the stage.
 */
export type StageRun<Step extends FlowStep> = Pick<
  FlowRun<Step>,
  'enter' | 'keep' | 'waitFor' | 'request' | 'token' | 'taskFailed'
>;

/** One run of a flow. */
export class FlowRun<Step extends FlowStep> {
  readonly flow: FlowName;
  readonly records: FlowRecords = {};
  /** The applicant's JWT, when the flow switched to it. */
  token: string | null = null;
  /** Per-request options, with the flow's signal. */
  readonly request: RequestOptions;
  readonly #interval: number;
  readonly #timeout: number;
  readonly #signal: AbortSignal | undefined;
  readonly #requestOptions: Omit<RequestOptions, 'signal'> | undefined;
  readonly #onStep: ((step: Step, records: FlowRecords) => void) | undefined;
  readonly #sleep: Sleep;
  readonly #now: () => number;
  #step: Step;

  constructor(flow: FlowName, firstStep: Step, options: FlowOptions<Step>, deps: FlowDeps = {}) {
    const { interval = DEFAULT_POLL_INTERVAL_MS, timeout = DEFAULT_TASK_TIMEOUT_MS } = options;
    if (!Number.isFinite(interval) || interval < MIN_POLL_INTERVAL_MS) {
      throw new TypeError(`interval must be at least ${MIN_POLL_INTERVAL_MS} ms, got ${interval}`);
    }
    if (!Number.isFinite(timeout) || timeout <= 0) {
      throw new TypeError(`timeout must be a positive number of milliseconds, got ${timeout}`);
    }
    this.flow = flow;
    this.#step = firstStep;
    this.#interval = interval;
    this.#timeout = timeout;
    this.#signal = options.signal;
    this.#requestOptions = options.requestOptions;
    this.#onStep = options.onStep;
    this.#sleep = deps.sleep ?? defaultSleep;
    this.#now = deps.now ?? Date.now;
    this.request = {
      ...options.requestOptions,
      ...(options.signal === undefined ? {} : { signal: options.signal }),
    };
  }

  get step(): Step {
    return this.#step;
  }

  /** Starts a step and reports it. */
  enter(step: Step): void {
    this.#step = step;
    this.#onStep?.(step, { ...this.records });
  }

  /** Records what was just read, so a failure reports it, and returns it. */
  keep<Key extends keyof FlowRecords>(
    key: Key,
    value: NonNullable<FlowRecords[Key]>,
  ): NonNullable<FlowRecords[Key]> {
    this.records[key] = value;
    return value;
  }

  /**
   * Waits for background work: the task first (when there is one), then the
   * record it works on, read with `read` until `isBusy` is false. A task can
   * finish with its record still busy, so the record decides. Stops polling
   * once the task has failed, and stops the flow at the deadline.
   */
  async waitFor<Record>(
    api: PayPossible,
    taskId: string | null,
    read: () => Promise<Record>,
    isBusy: (record: Record) => boolean,
    describe: (record: Record) => string,
  ): Promise<Record> {
    const deadline = this.#now() + this.#timeout;
    const task = await api.tasks.wait(taskId, {
      interval: this.#interval,
      timeout: this.#timeout,
      ...(this.#signal === undefined ? {} : { signal: this.#signal }),
      ...(this.#requestOptions === undefined ? {} : { requestOptions: this.#requestOptions }),
    });
    if (task !== null) this.keep('task', task);
    let latest = await read();
    while (isBusy(latest) && task?.state !== 'failed') {
      if (this.#now() + this.#interval > deadline) {
        throw new Stop(`${describe(latest)} after ${this.#timeout} ms`);
      }
      await this.#sleep(this.#interval, this.#signal);
      latest = await read();
    }
    return latest;
  }

  /** Whether the last task waited for failed. */
  get taskFailed(): boolean {
    return this.records.task?.state === 'failed';
  }

  /** Runs the flow's body, turning any failure (an abort included) into a `FlowError`. */
  async guard<Result>(body: () => Promise<Result>): Promise<Result> {
    try {
      return await body();
    } catch (error) {
      if (error instanceof Stop) throw this.#error({ reason: error.reason });
      if (error instanceof TaskTimeoutError) this.keep('task', error.lastTask as Task);
      throw this.#error({ cause: error });
    }
  }

  #error(why: { cause: unknown } | { reason: string }): FlowError {
    return new FlowError({
      flow: this.flow,
      step: this.#step,
      records: { ...this.records },
      token: this.token,
      ...why,
    });
  }
}
