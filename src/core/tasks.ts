import type { Task } from '../generated/schemas.ts';
import { TaskTimeoutError } from './errors.ts';
import { defaultSleep, type HttpClient, type Sleep } from './http.ts';
import type { RequestOptions } from './types.ts';

/** The API asks for polls every few seconds at most. */
export const MIN_POLL_INTERVAL_MS = 2000;
export const DEFAULT_POLL_INTERVAL_MS = 3000;
export const DEFAULT_TASK_TIMEOUT_MS = 120_000;

export interface WaitForTaskOptions {
  /** Milliseconds between polls; at least 2000. Default 3000. */
  interval?: number;
  /** Give up after this many milliseconds. Default 120000. */
  timeout?: number;
  /** Cancels the wait (and any poll in flight). */
  signal?: AbortSignal;
  /** Called with each poll's result, e.g. to show `progress`. */
  onProgress?: (task: Task) => void;
  /** Options for each `getTask` request (timeout, headers, ...). */
  requestOptions?: Omit<RequestOptions, 'signal'>;
}

export interface WaitForTaskDeps {
  sleep?: Sleep;
  /** Milliseconds since the epoch. */
  now?: () => number;
}

function isFinished(task: Task): boolean {
  return task.state === 'succeeded' || task.state === 'failed';
}

/**
 * Polls `getTask` until the task has `succeeded` or `failed`, and returns it.
 *
 * A task's state says when the work is done, not what happened: read the lead,
 * offer, order or loan afterwards for the outcome. A `failed` task is returned,
 * not thrown. Resolves to `null` at once when `taskId` is null (nothing was
 * queued). Throws `TaskTimeoutError` if the task hasn't finished in time;
 * unknown or expired ids report `queued` forever, so they always time out.
 */
export async function waitForTask(
  http: HttpClient,
  taskId: string | null | undefined,
  options: WaitForTaskOptions = {},
  deps: WaitForTaskDeps = {},
): Promise<Task | null> {
  const {
    interval = DEFAULT_POLL_INTERVAL_MS,
    timeout = DEFAULT_TASK_TIMEOUT_MS,
    signal,
    onProgress,
    requestOptions,
  } = options;
  if (!Number.isFinite(interval) || interval < MIN_POLL_INTERVAL_MS) {
    throw new TypeError(`interval must be at least ${MIN_POLL_INTERVAL_MS} ms, got ${interval}`);
  }
  if (!Number.isFinite(timeout) || timeout <= 0) {
    throw new TypeError(`timeout must be a positive number of milliseconds, got ${timeout}`);
  }
  if (taskId === null || taskId === undefined) return null;

  const sleep = deps.sleep ?? defaultSleep;
  const now = deps.now ?? Date.now;
  const deadline = now() + timeout;

  for (;;) {
    const { data: task } = await http.request('getTask', {
      path: { id: taskId },
      options: { ...requestOptions, ...(signal === undefined ? {} : { signal }) },
    });
    onProgress?.(task);
    if (isFinished(task)) return task;
    if (now() + interval > deadline) throw new TaskTimeoutError(taskId, timeout, task);
    await sleep(interval, signal);
  }
}
