import type { PagePromise } from '../core/pagination.ts';
import { listPage } from '../core/pagination.ts';
import type { QueryParams, RequestOptions } from '../core/types.ts';
import type {
  ApproveInput,
  Order,
  OrderCreate,
  OrderDetail,
  OrderDetailWithTask,
  OrderReplace,
  OrderUpdate,
  SDKCallbackInput,
  ShipInput,
} from '../generated/schemas.ts';
import { Resource } from './resource.ts';

export type ListOrdersParams = QueryParams<'listOrders'>;

/** Orders: what a customer is buying with their financing. */
export class Orders extends Resource {
  /**
   * List orders. Rows hold the essentials; use `get` for items and `order_url`.
   * Await for the first page, or `for await` over every order.
   * @see listOrders
   */
  list(params?: ListOrdersParams, options?: RequestOptions): PagePromise<Order> {
    return listPage(this.http, 'listOrders', { query: params, options });
  }

  /**
   * Create an order. Give the merchant by `merchant_id` or `merchant_code`, and
   * the customer by `lead_id` or `customer`.
   * @see createOrder
   */
  create(body: OrderCreate, options?: RequestOptions): Promise<OrderDetail> {
    return this.data('createOrder', { body, options });
  }

  /**
   * Get an order with its items.
   * @see getOrder
   */
  get(id: string, options?: RequestOptions): Promise<OrderDetail> {
    return this.data('getOrder', { path: { id }, options });
  }

  /**
   * Replace an order's details. Omitted fields are reset; `items` is the
   * complete list, matched by item `id`.
   * @see replaceOrder
   */
  replace(id: string, body: OrderReplace, options?: RequestOptions): Promise<OrderDetail> {
    return this.data('replaceOrder', { path: { id }, body, options });
  }

  /**
   * Update an order. Only the fields sent change. Without `items` the items are
   * kept; with it, it is the complete list, matched by item `id`.
   * @see updateOrder
   */
  update(id: string, body: OrderUpdate, options?: RequestOptions): Promise<OrderDetail> {
    return this.data('updateOrder', { path: { id }, body, options });
  }

  /**
   * Delete an order while it is pending (otherwise 403 `permission_denied`).
   * Its offers and transfers are kept.
   * @see deleteOrder
   */
  async delete(id: string, options?: RequestOptions): Promise<void> {
    await this.data('deleteOrder', { path: { id }, options });
  }

  /**
   * Approve an order for financing, choosing one of its offers with `offer_id`
   * when there is a choice. The lender is told in the background: follow
   * `task_id` with `client.tasks.wait`.
   * @see approveOrder
   */
  approve(
    id: string,
    body: ApproveInput = {},
    options?: RequestOptions,
  ): Promise<OrderDetailWithTask> {
    return this.data('approveOrder', { path: { id }, body, options });
  }

  /**
   * Cancel an order. The lender is told in the background: follow `task_id`
   * with `client.tasks.wait`.
   * @see cancelOrder
   */
  cancel(id: string, options?: RequestOptions): Promise<OrderDetailWithTask> {
    return this.data('cancelOrder', { path: { id }, options });
  }

  /**
   * Pay for an order from the customer's bank.
   * @see payOrder
   */
  pay(id: string, options?: RequestOptions): Promise<OrderDetail> {
    return this.data('payOrder', { path: { id }, options });
  }

  /**
   * Refund an order.
   * @see refundOrder
   */
  refund(id: string, options?: RequestOptions): Promise<OrderDetail> {
    return this.data('refundOrder', { path: { id }, options });
  }

  /**
   * Send an order to the customer to approve.
   * @see sendOrder
   */
  send(id: string, options?: RequestOptions): Promise<OrderDetail> {
    return this.data('sendOrder', { path: { id }, options });
  }

  /**
   * Mark an order shipped or installed. Some lenders need install details
   * (`service_date`, `parts`) to fund it.
   * @see shipOrder
   */
  ship(id: string, body: ShipInput = {}, options?: RequestOptions): Promise<OrderDetail> {
    return this.data('shipOrder', { path: { id }, body, options });
  }

  /**
   * Report a lender SDK's result for an order. `token` must be sent; use
   * `null` if the SDK gave none.
   * @see sdkCallbackOrder
   */
  sdkCallback(id: string, body: SDKCallbackInput, options?: RequestOptions): Promise<OrderDetail> {
    return this.data('sdkCallbackOrder', { path: { id }, body, options });
  }

  /**
   * Get the parameters to start a lender's browser SDK for an order, or null.
   * @see getOrderSdkParams
   */
  getSdkParams(id: string, options?: RequestOptions): Promise<Record<string, unknown> | null> {
    return this.data('getOrderSdkParams', { path: { id }, options });
  }
}
