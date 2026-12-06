import type { PagePromise } from '../core/pagination.ts';
import { listPage } from '../core/pagination.ts';
import type { QueryParams, RequestOptions } from '../core/types.ts';
import type {
  Loan,
  LoanDetail,
  LoanDetailWithTask,
  OrderDetail,
  SDKCallbackInput,
} from '../generated/schemas.ts';
import { Resource } from './resource.ts';

export type ListLoansParams = QueryParams<'listLoans'>;

/** The result of `loans.createOrder`. */
export interface LoanOrder {
  order: OrderDetail;
  /** True when a new order was created; false when the loan's pending or sent order was returned. */
  created: boolean;
}

/** Loans: financing a lender has approved. */
export class Loans extends Resource {
  /**
   * List loans. Await for the first page, or `for await` over every loan.
   * @see listLoans
   */
  list(params?: ListLoansParams, options?: RequestOptions): PagePromise<Loan> {
    return listPage(this.http, 'listLoans', { query: params, options });
  }

  /**
   * Get a loan.
   * @see getLoan
   */
  get(id: string, options?: RequestOptions): Promise<LoanDetail> {
    return this.data('getLoan', { path: { id }, options });
  }

  /**
   * Start the order for a loan. Returns the loan's existing pending or sent
   * order unchanged (`created: false`), or creates one (`created: true`).
   * Declined or unfunded loans throw `BadRequestError` with code
   * `loan_declined`; locked ones `loan_locked`.
   * @see createLoanOrder
   */
  async createOrder(id: string, options?: RequestOptions): Promise<LoanOrder> {
    const response = await this.http.request('createLoanOrder', { path: { id }, options });
    return { order: response.data, created: response.status === 201 };
  }

  /**
   * Report a lender SDK's result for a loan. `token` must be sent; use `null`
   * if the SDK gave none.
   * @see sdkCallbackLoan
   */
  sdkCallback(id: string, body: SDKCallbackInput, options?: RequestOptions): Promise<LoanDetail> {
    return this.data('sdkCallbackLoan', { path: { id }, body, options });
  }

  /**
   * Get the parameters to start a lender's browser SDK for a loan, or null.
   * @see getLoanSdkParams
   */
  getSdkParams(id: string, options?: RequestOptions): Promise<Record<string, unknown> | null> {
    return this.data('getLoanSdkParams', { path: { id }, options });
  }

  /**
   * Sync a loan with its lender, in the background. The response shows the
   * loan as it was **before**; follow `task_id` with `client.tasks.wait`, then
   * `get` the loan. Limited to 5 requests a minute.
   * @see refreshLoan
   */
  refresh(id: string, options?: RequestOptions): Promise<LoanDetailWithTask> {
    return this.data('refreshLoan', { path: { id }, options });
  }
}
