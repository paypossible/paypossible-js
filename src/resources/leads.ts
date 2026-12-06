import type { PagePromise } from '../core/pagination.ts';
import { listPage } from '../core/pagination.ts';
import type { QueryParams, RequestOptions } from '../core/types.ts';
import type {
  Lead,
  LeadCreate,
  LeadDetail,
  LeadDetailWithTask,
  LeadReplace,
  LeadUpdate,
} from '../generated/schemas.ts';
import { Resource } from './resource.ts';

export type ListLeadsParams = QueryParams<'listLeads'>;

/** Leads: applications for financing. */
export class Leads extends Resource {
  /**
   * Apply for financing. Anonymous callers may create leads (application forms).
   * Give the merchant by `merchant_id` or `merchant_code`. The lead starts
   * `pending`; call `ping` to ask lenders for offers. All or nothing: on a
   * `ValidationError` nothing is saved.
   * @see createLead
   */
  create(body: LeadCreate, options?: RequestOptions): Promise<LeadDetail> {
    return this.data('createLead', { body, options });
  }

  /**
   * List leads. Rows hold the essentials; use `get` for applicant details and
   * `actions`. Await for the first page, or `for await` over every lead.
   * @see listLeads
   */
  list(params?: ListLeadsParams, options?: RequestOptions): PagePromise<Lead> {
    return listPage(this.http, 'listLeads', { query: params, options });
  }

  /**
   * Get a lead with the applicant's details.
   * @see getLead
   */
  get(id: string, options?: RequestOptions): Promise<LeadDetail> {
    return this.data('getLead', { path: { id }, options });
  }

  /**
   * Replace a lead's details while it is pending. Unlike `update`, omitted
   * fields are reset: an omitted `agree` becomes false.
   * @see replaceLead
   */
  replace(id: string, body: LeadReplace, options?: RequestOptions): Promise<LeadDetail> {
    return this.data('replaceLead', { path: { id }, body, options });
  }

  /**
   * Update a pending lead. Omitted fields are left unchanged and `null` clears
   * a field; sections such as `personal` are merged field by field.
   * @see updateLead
   */
  update(id: string, body: LeadUpdate, options?: RequestOptions): Promise<LeadDetail> {
    return this.data('updateLead', { path: { id }, body, options });
  }

  /**
   * Start a new application from this one. Returns the **new** lead.
   * @see copyLead
   */
  copy(id: string, options?: RequestOptions): Promise<LeadDetail> {
    return this.data('copyLead', { path: { id }, options });
  }

  /**
   * Ask the merchant's lenders for offers. Validates the lead first, then
   * queues the work: the response shows the lead as it was **before** (still
   * `pending`). Follow `task_id` with `client.tasks.wait`, then `get` the lead
   * and list its offers with `client.offers.list({ lead: [id] })`.
   * @see pingLead
   */
  ping(id: string, options?: RequestOptions): Promise<LeadDetailWithTask> {
    return this.data('pingLead', { path: { id }, options });
  }

  /**
   * Apply again with updated details. Returns the **new** lead.
   * @see reapplyLead
   */
  reapply(id: string, body: LeadUpdate, options?: RequestOptions): Promise<LeadDetail> {
    return this.data('reapplyLead', { path: { id }, body, options });
  }

  /**
   * Check the lead is complete enough to ping, without pinging. Throws a
   * `ValidationError` listing what's missing.
   * @see validateLead
   */
  validate(id: string, options?: RequestOptions): Promise<LeadDetail> {
    return this.data('validateLead', { path: { id }, options });
  }
}
