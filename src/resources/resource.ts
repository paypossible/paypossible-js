import type { HttpClient, RequestInput } from '../core/http.ts';
import type { SuccessBody } from '../core/types.ts';
import type { OperationId } from '../generated/operations.ts';

/** Base of every resource namespace: holds the shared HTTP client. */
export abstract class Resource {
  protected readonly http: HttpClient;

  /** @internal Resources are created by `PayPossible`; use `client.leads` etc. */
  constructor(http: HttpClient) {
    this.http = http;
  }

  /** Sends one operation's request and returns its parsed body. */
  protected async data<Id extends OperationId>(
    operationId: Id,
    input: RequestInput<Id>,
  ): Promise<SuccessBody<Id>> {
    return (await this.http.request(operationId, input)).data;
  }
}
