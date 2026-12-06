/** Your addresses, phones and email addresses. */
import type { PagePromise } from '../core/pagination.ts';
import { listPage } from '../core/pagination.ts';
import type { QueryParams, RequestOptions } from '../core/types.ts';
import type {
  Address,
  AddressCreate,
  Email,
  EmailConfirmationInput,
  EmailCreate,
  EmailInput,
  Phone,
  PhoneCreate,
  PhoneNumberInput,
  PhoneNumberOutput,
} from '../generated/schemas.ts';
import { Resource } from './resource.ts';

export type ListAddressesParams = QueryParams<'listAddresses'>;
export type ListPhonesParams = QueryParams<'listPhones'>;
export type ListEmailsParams = QueryParams<'listEmails'>;

/** Your postal addresses. */
export class Addresses extends Resource {
  /**
   * List addresses. Await for the first page, or `for await` over every address.
   * @see listAddresses
   */
  list(params?: ListAddressesParams, options?: RequestOptions): PagePromise<Address> {
    return listPage(this.http, 'listAddresses', { query: params, options });
  }

  /**
   * Add an address.
   * @see createAddress
   */
  create(body: AddressCreate, options?: RequestOptions): Promise<Address> {
    return this.data('createAddress', { body, options });
  }

  /**
   * Get an address.
   * @see getAddress
   */
  get(id: string, options?: RequestOptions): Promise<Address> {
    return this.data('getAddress', { path: { id }, options });
  }

  /**
   * Make an address your primary one.
   * @see makeAddressPrimary
   */
  makePrimary(id: string, options?: RequestOptions): Promise<Address> {
    return this.data('makeAddressPrimary', { path: { id }, options });
  }
}

/** Your phone numbers. */
export class Phones extends Resource {
  /**
   * List phones. Await for the first page, or `for await` over every phone.
   * @see listPhones
   */
  list(params?: ListPhonesParams, options?: RequestOptions): PagePromise<Phone> {
    return listPage(this.http, 'listPhones', { query: params, options });
  }

  /**
   * Add a phone.
   * @see createPhone
   */
  create(body: PhoneCreate, options?: RequestOptions): Promise<Phone> {
    return this.data('createPhone', { body, options });
  }

  /**
   * Check and normalise a phone number, and look up its line type.
   * @see validatePhone
   */
  validate(body: PhoneNumberInput, options?: RequestOptions): Promise<PhoneNumberOutput> {
    return this.data('validatePhone', { body, options });
  }

  /**
   * Get a phone.
   * @see getPhone
   */
  get(id: string, options?: RequestOptions): Promise<Phone> {
    return this.data('getPhone', { path: { id }, options });
  }

  /**
   * Make a phone your primary one.
   * @see makePhonePrimary
   */
  makePrimary(id: string, options?: RequestOptions): Promise<Phone> {
    return this.data('makePhonePrimary', { path: { id }, options });
  }
}

/** Your email addresses. An email address is its own id. */
export class Emails extends Resource {
  /**
   * List email addresses. Await for the first page, or `for await` over every one.
   * @see listEmails
   */
  list(params?: ListEmailsParams, options?: RequestOptions): PagePromise<Email> {
    return listPage(this.http, 'listEmails', { query: params, options });
  }

  /**
   * Add an email address.
   * @see createEmail
   */
  create(body: EmailCreate, options?: RequestOptions): Promise<Email> {
    return this.data('createEmail', { body, options });
  }

  /**
   * Check an email address and return it normalised.
   * @see validateEmail
   */
  validate(body: EmailInput, options?: RequestOptions): Promise<EmailInput> {
    return this.data('validateEmail', { body, options });
  }

  /**
   * Confirm an email address with the key from its confirmation email.
   * @see confirmEmail
   */
  async confirm(body: EmailConfirmationInput, options?: RequestOptions): Promise<void> {
    await this.data('confirmEmail', { body, options });
  }

  /**
   * Get an email address.
   * @see getEmail
   */
  get(email: string, options?: RequestOptions): Promise<Email> {
    return this.data('getEmail', { path: { email }, options });
  }

  /**
   * Make an email address your primary one.
   * @see makeEmailPrimary
   */
  makePrimary(email: string, options?: RequestOptions): Promise<Email> {
    return this.data('makeEmailPrimary', { path: { email }, options });
  }

  /**
   * Send an email address a new confirmation email.
   * @see sendEmailConfirmation
   */
  async sendConfirmation(email: string, options?: RequestOptions): Promise<void> {
    await this.data('sendEmailConfirmation', { path: { email }, options });
  }
}
