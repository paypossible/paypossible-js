import type { RequestOptions } from '../core/types.ts';
import type { Token, TokenCreate, TokenInput } from '../generated/schemas.ts';
import { Resource } from './resource.ts';

/** JSON Web Tokens. These endpoints ignore the client's credentials. */
export class Tokens extends Resource {
  /**
   * Log in with a username or email address and a password, and get a JWT.
   * JWTs last one hour; pass one to `client.withAuth({ type: 'jwt', token })`.
   * After 5 failed logins the account is locked for an hour (403 `account_locked`).
   * Limited to 10 requests a minute.
   * @see createToken
   */
  create(body: TokenCreate, options?: RequestOptions): Promise<Token> {
    return this.data('createToken', { body, options });
  }

  /**
   * Exchange a JWT for a fresh one, up to seven days after login. Problems are
   * field errors on `token` (`token_expired`, `refresh_expired`, ...). Set
   * `autoRefresh` on the client's JWT auth to have this done for you.
   * @see refreshToken
   */
  refresh(body: TokenInput, options?: RequestOptions): Promise<Token> {
    return this.data('refreshToken', { body, options });
  }

  /**
   * Check a JWT. Returns it when valid; problems are field errors on `token`.
   * @see verifyToken
   */
  verify(body: TokenInput, options?: RequestOptions): Promise<Token> {
    return this.data('verifyToken', { body, options });
  }
}
