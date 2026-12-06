/**
 * The `statusChanged` webhook, POSTed to a lead's `callback_url` when the lead,
 * or one of its loans or orders, changes status.
 *
 * Webhooks aren't signed, may repeat, and may arrive out of order. Treat one as
 * a prompt: answer 2xx quickly, then fetch the object it names with your own
 * credentials (`retrieveSubject`) and act on that, never on the webhook body.
 */
import { InvalidWebhookError } from './core/errors.ts';
import type { HttpClient } from './core/http.ts';
import type { RequestOptions } from './core/types.ts';
import type {
  LeadDetail,
  LeadStatus,
  LoanDetail,
  LoanStatus,
  OrderDetail,
  OrderStatus,
} from './generated/schemas.ts';

export interface LeadStatusWebhook {
  type: 'lead';
  /** The lead's id. */
  id: string;
  /** New statuses may be added; handle unknown ones. */
  status: LeadStatus | (string & {});
}

export interface LoanStatusWebhook {
  type: 'loan';
  /** The loan's id. */
  id: string;
  /** New statuses may be added; handle unknown ones. */
  status: LoanStatus | (string & {});
}

export interface OrderStatusWebhook {
  type: 'order';
  /** The order's id. */
  id: string;
  /** New statuses may be added; handle unknown ones. */
  status: OrderStatus | (string & {});
  /** The merchant's order reference, which may be null. */
  reference_id: string | null;
}

export type StatusWebhook = LeadStatusWebhook | LoanStatusWebhook | OrderStatusWebhook;

function decode(body: unknown): unknown {
  let text: string;
  if (typeof body === 'string') text = body;
  else if (body instanceof Uint8Array) text = new TextDecoder().decode(body);
  else if (body instanceof ArrayBuffer) text = new TextDecoder().decode(new Uint8Array(body));
  else return body;
  try {
    return JSON.parse(text);
  } catch {
    throw new InvalidWebhookError('Webhook body is not valid JSON');
  }
}

function invalid(problem: string): InvalidWebhookError {
  // Names the problem, never the body: it may be attacker-controlled.
  return new InvalidWebhookError(`Invalid statusChanged webhook: ${problem}`);
}

/**
 * Checks a webhook body and returns it typed. Accepts the parsed JSON or the
 * raw body (a string, `Uint8Array` or `ArrayBuffer`). Only the known fields are
 * kept. Throws `InvalidWebhookError` for anything that isn't a valid payload,
 * which a handler can answer with 400.
 */
export function parseStatusWebhook(body: unknown): StatusWebhook {
  const value = decode(body);
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw invalid('expected a JSON object');
  }
  const { type, id, status, reference_id: referenceId } = value as Record<string, unknown>;
  if (typeof id !== 'string' || id === '') throw invalid('"id" must be a non-empty string');
  if (typeof status !== 'string' || status === '') {
    throw invalid('"status" must be a non-empty string');
  }
  switch (type) {
    case 'lead':
      return { type, id, status };
    case 'loan':
      return { type, id, status };
    case 'order':
      if (referenceId !== undefined && referenceId !== null && typeof referenceId !== 'string') {
        throw invalid('"reference_id" must be a string or null');
      }
      return { type, id, status, reference_id: referenceId ?? null };
    default:
      throw invalid('"type" must be "lead", "loan" or "order"');
  }
}

export type WebhookSubject =
  | { type: 'lead'; lead: LeadDetail }
  | { type: 'loan'; loan: LoanDetail }
  | { type: 'order'; order: OrderDetail };

/** Fetches the lead, loan or order a webhook names: the details to act on. */
export async function retrieveWebhookSubject(
  http: HttpClient,
  event: StatusWebhook,
  options?: RequestOptions,
): Promise<WebhookSubject> {
  const input = { path: { id: event.id }, ...(options === undefined ? {} : { options }) };
  switch (event.type) {
    case 'lead':
      return { type: 'lead', lead: (await http.request('getLead', input)).data };
    case 'loan':
      return { type: 'loan', loan: (await http.request('getLoan', input)).data };
    case 'order':
      return { type: 'order', order: (await http.request('getOrder', input)).data };
  }
}
