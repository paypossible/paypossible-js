import type { RequestOptions } from '../core/types.ts';
import { retrieveWebhookSubject, type StatusWebhook, type WebhookSubject } from '../webhooks.ts';
import { Resource } from './resource.ts';

/** Helpers for the `statusChanged` webhook. Parse bodies with `parseStatusWebhook`. */
export class Webhooks extends Resource {
  /**
   * Fetch the lead, loan or order a webhook names. Webhooks aren't signed and
   * may repeat or arrive out of order, so act on the fetched object, not the
   * webhook body.
   *
   * ```ts
   * const event = parseStatusWebhook(await request.text());
   * const subject = await client.webhooks.retrieveSubject(event);
   * if (subject.type === 'order') handleOrder(subject.order);
   * ```
   */
  retrieveSubject(event: StatusWebhook, options?: RequestOptions): Promise<WebhookSubject> {
    return retrieveWebhookSubject(this.http, event, options);
  }
}
