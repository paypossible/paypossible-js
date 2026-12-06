import { type WaitForTaskOptions, waitForTask } from '../core/tasks.ts';
import type { RequestOptions } from '../core/types.ts';
import type { Task } from '../generated/schemas.ts';
import { Resource } from './resource.ts';

/** Background tasks queued by actions such as `leads.ping` (their `task_id`). */
export class Tasks extends Resource {
  /**
   * Get a background task's state. It never reports the result: once the task
   * has finished, read the resource it worked on. Unknown or expired ids
   * report `queued`.
   * @see getTask
   */
  get(id: string, options?: RequestOptions): Promise<Task> {
    return this.data('getTask', { path: { id }, options });
  }

  /**
   * Poll a task until it has `succeeded` or `failed`, then return it. A
   * `failed` task is returned, not thrown. Resolves to `null` at once when
   * `taskId` is null (nothing was queued). Throws `TaskTimeoutError` after
   * `timeout` (default 2 minutes). Polls every `interval` ms (default 3000,
   * at least 2000).
   *
   * ```ts
   * const lead = await client.leads.ping(id);
   * await client.tasks.wait(lead.task_id);
   * const offers = await client.offers.list({ lead: [id] });
   * ```
   */
  wait(taskId: string | null | undefined, options?: WaitForTaskOptions): Promise<Task | null> {
    return waitForTask(this.http, taskId, options);
  }
}
