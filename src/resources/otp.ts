import type { RequestOptions } from '../core/types.ts';
import type { OTP, OTPCreate, OTPToken, OTPVerify } from '../generated/schemas.ts';
import { Resource } from './resource.ts';

/**
 * Passwordless login for consumers with one-time passcodes. These endpoints
 * are for anonymous callers only, so the client never sends credentials to
 * them. They share a limit of 5 requests a minute.
 */
export class Otp extends Resource {
  /**
   * Send a passcode to a consumer account's email address or phone (E.164):
   * give exactly one of `email` or `phone`.
   * @see createOtp
   */
  create(body: OTPCreate, options?: RequestOptions): Promise<OTP> {
    return this.data('createOtp', { body, options });
  }

  /**
   * Get a passcode request's status. Only passcodes requested in the last hour
   * can be read; older ones are reported as not found.
   * @see getOtp
   */
  get(id: string, options?: RequestOptions): Promise<OTP> {
    return this.data('getOtp', { path: { id }, options });
  }

  /**
   * Exchange the 6-digit passcode for a JWT. A passcode can be verified once,
   * within 10 minutes; a wrong one fails with `otp_invalid` on `code`, a used or
   * expired one with `otp_expired`.
   * @see verifyOtp
   */
  verify(id: string, body: OTPVerify, options?: RequestOptions): Promise<OTPToken> {
    return this.data('verifyOtp', { path: { id }, body, options });
  }
}
