// Generated from spec/openapi.json by tools/codegen/generate.ts. Do not edit.

export interface paths {
  '/api/v2/token': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Log in for a JWT
     * @description #### Who can call
     *
     *     Anyone: credentials sent with the request are ignored. Limited to 10 requests a minute per client IP address; after 5 failed logins an account is locked for an hour.
     *
     *     #### Behaviour
     *
     *     Checks the username (or email address) and password and returns a JWT for the user. It lasts 1 hour and can be refreshed with `refreshToken` for 7 days. Wrong credentials and a disabled account fail with `{"non_field_errors": [...]}`, e.g. `["Unable to log in with provided credentials."]`; a locked account with 403 `account_locked`. Tokens are the same as v1's `/api/token/` endpoints issue, and either version's tokens work with both.
     *
     *     #### Side effects
     *
     *     Records failed logins, which lock the account after 5.
     *
     *     #### Idempotency
     *
     *     Each call issues a new token.
     */
    post: operations['createToken'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/token/refresh': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Refresh a JWT
     * @description #### Who can call
     *
     *     Anyone: credentials sent with the request are ignored.
     *
     *     #### Behaviour
     *
     *     Returns a new JWT for the token's user, lasting another hour. A token can be refreshed, and its refreshed tokens in turn, for 7 days after the login that issued the first one; after that it fails with `refresh_expired` on `token`. A token that can't be used fails on `token` with `token_expired`, `token_invalid`, `token_blacklisted`, `user_not_found` or `account_disabled`. Tokens are the same as v1's `/api/token/` endpoints issue, and either version's tokens work with both.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Each call issues a new token; the old one stays valid.
     */
    post: operations['refreshToken'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/token/verify': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Check a JWT
     * @description #### Who can call
     *
     *     Anyone: credentials sent with the request are ignored.
     *
     *     #### Behaviour
     *
     *     Returns the token unchanged if it can be used: correctly signed, not expired (allowing 15 minutes of clock skew), not revoked, and for an active user. A token that can't be used fails on `token` with `token_expired`, `token_invalid`, `token_blacklisted`, `user_not_found` or `account_disabled`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe to repeat.
     */
    post: operations['verifyToken'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/otp': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Send a one-time passcode
     * @description #### Who can call
     *
     *     Anonymous callers only: a request with credentials gets 403 `permission_denied`. The passcode endpoints share a limit of 5 requests a minute per client IP address.
     *
     *     #### Behaviour
     *
     *     Sends a 6-digit passcode to a consumer account's email address or phone (by text message). Send exactly one of `email` or `phone`; it must belong to exactly one consumer account. Business and ISO accounts are reported as not found. Use the returned `id` to verify the passcode.
     *
     *     #### Side effects
     *
     *     Sends the passcode to the email address, or by text message (SMS) to the phone, which can take a few seconds; a delivery failure is a 500. Records the request with the caller's IP address and its location.
     *
     *     #### Idempotency
     *
     *     Not idempotent: each call sends a passcode. While an earlier passcode to the same destination is unexpired, the same code is sent again.
     */
    post: operations['createOtp'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/otp/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a one-time passcode's status
     * @description #### Who can call
     *
     *     Anonymous callers only: a request with credentials gets 403 `permission_denied`. The passcode endpoints share a limit of 5 requests a minute per client IP address.
     *
     *     #### Behaviour
     *
     *     Only passcodes requested in the last hour can be read or verified; older ones are reported as not found. A passcode that isn't verified within 10 minutes expires.
     *
     *     #### Side effects
     *
     *     Marks passcodes older than 10 minutes as expired.
     *
     *     #### Idempotency
     *
     *     Safe to repeat.
     */
    get: operations['getOtp'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/otp/{id}/verify': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Exchange a one-time passcode for a token
     * @description #### Who can call
     *
     *     Anonymous callers only: a request with credentials gets 403 `permission_denied`. The passcode endpoints share a limit of 5 requests a minute per client IP address.
     *
     *     #### Behaviour
     *
     *     Only passcodes requested in the last hour can be read or verified; older ones are reported as not found. A passcode that isn't verified within 10 minutes expires. Checks the code and, if it is right, marks the passcode's email address or phone as verified and returns a JWT for its user. A passcode that is no longer pending fails with `otp_expired` on `code`; a wrong code fails with `otp_invalid`.
     *
     *     #### Side effects
     *
     *     Updates the passcode's status, and on success verifies the email address or phone number it was sent to.
     *
     *     #### Idempotency
     *
     *     Not idempotent: a passcode can be verified once. Repeating a successful call fails with `Code has expired.`.
     */
    post: operations['verifyOtp'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/users': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Create a user account
     * @description #### Who can call
     *
     *     Anyone, including anonymous callers (sign-up) and business users creating accounts for customers.
     *
     *     #### Behaviour
     *
     *     Creates a consumer account. The email address must not belong to another account. `password`, if sent, must satisfy the password rules. `account_type` can't be chosen; it is set by PayPossible.
     *
     *     #### Side effects
     *
     *     Creates the user, their settings and an unverified email address record, and sends a confirmation email to the address.
     *
     *     #### Idempotency
     *
     *     Not idempotent: repeating a successful call fails because the email address is then taken.
     */
    post: operations['createUser'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/users/me': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get the authenticated user
     * @description #### Who can call
     *
     *     Any authenticated user, for their own account only.
     *
     *     #### Behaviour
     *
     *     Returns the caller's account and settings. Addresses, email addresses and phone numbers have their own endpoints.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['getCurrentUser'];
    /**
     * Replace the authenticated user's details
     * @description #### Who can call
     *
     *     Any authenticated user, for their own account only.
     *
     *     #### Behaviour
     *
     *     Sets `email`, `first_name` and `last_name` (required) and, if sent, `username` and `password`. `username` must be unused and `email` must not belong to another account. Changing the password requires `current_password`, and invalidates the user's existing sessions (including the caller's, if session-authenticated); tokens stay valid.
     *
     *     #### Side effects
     *
     *     Updates the account. Changing `email` here doesn't add or verify an email address record; use the email endpoints for that.
     *
     *     #### Idempotency
     *
     *     Idempotent, except that changing the password twice needs the new current password.
     */
    put: operations['replaceCurrentUser'];
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    /**
     * Update the authenticated user's details
     * @description #### Who can call
     *
     *     Any authenticated user, for their own account only.
     *
     *     #### Behaviour
     *
     *     Sets only the fields sent. `username` must be unused and `email` must not belong to another account. Changing the password requires `current_password`, and invalidates the user's existing sessions (including the caller's, if session-authenticated); tokens stay valid.
     *
     *     #### Side effects
     *
     *     Updates the account. Changing `email` here doesn't add or verify an email address record; use the email endpoints for that.
     *
     *     #### Idempotency
     *
     *     Idempotent, except that changing the password twice needs the new current password.
     */
    patch: operations['updateCurrentUser'];
    trace?: never;
  };
  '/api/v2/users/me/settings': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get the authenticated user's settings
     * @description #### Who can call
     *
     *     Any authenticated user, for their own account only.
     *
     *     #### Behaviour
     *
     *     Returns the caller's account type, language and time zone.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['getUserSettings'];
    /**
     * Replace the authenticated user's settings
     * @description #### Who can call
     *
     *     Any authenticated user, for their own account only.
     *
     *     #### Behaviour
     *
     *     Sets `language` and `timezone`, both required. `account_type` is read-only. Time zones are IANA names (see `listTimezones`).
     *
     *     #### Side effects
     *
     *     Updates the settings, which localise the site and emails.
     *
     *     #### Idempotency
     *
     *     Idempotent.
     */
    put: operations['replaceUserSettings'];
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    /**
     * Update the authenticated user's settings
     * @description #### Who can call
     *
     *     Any authenticated user, for their own account only.
     *
     *     #### Behaviour
     *
     *     Sets only the fields sent. `account_type` is read-only. Time zones are IANA names (see `listTimezones`).
     *
     *     #### Side effects
     *
     *     Updates the settings, which localise the site and emails.
     *
     *     #### Idempotency
     *
     *     Idempotent.
     */
    patch: operations['updateUserSettings'];
    trace?: never;
  };
  '/api/v2/users/timezones': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List the time zones users can choose
     * @description #### Who can call
     *
     *     Any authenticated user.
     *
     *     #### Behaviour
     *
     *     Returns every IANA time zone as `{name, label}`, in IANA order. The list doesn't change, so it isn't paginated.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['listTimezones'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/users/validate-password': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Check a password against the password rules
     * @description #### Who can call
     *
     *     Anyone, including anonymous callers.
     *
     *     #### Behaviour
     *
     *     Checks the password against the site's rules (length, similarity, common passwords, all-numeric) without storing it. Problems are reported as field errors on `password`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe to repeat.
     */
    post: operations['validatePassword'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/addresses': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List addresses
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: the caller's own records, and those of the ISO partners of the businesses the caller is a member of (as in v1). Applicants' details are on their leads, not here.
     *
     *     #### Behaviour
     *
     *     Lists visible addresses.
     *
     *     Ordering: `-date_updated` (default), `date_updated`, `-date_added`, `date_added`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['listAddresses'];
    put?: never;
    /**
     * Add an address for the caller
     * @description #### Who can call
     *
     *     Any authenticated user, for themselves.
     *
     *     #### Behaviour
     *
     *     Cleans and normalises the address (punctuation, capitalisation, USPS-style abbreviations) before saving it; the response shows the stored form. `type` is set to unknown.
     *
     *     #### Side effects
     *
     *     Creates the address; with `primary`, unsets the caller's other primary address. Geocodes the address in the background.
     *
     *     #### Idempotency
     *
     *     Not idempotent: each call adds an address.
     */
    post: operations['createAddress'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/addresses/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get an address
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: the caller's own records, and those of the ISO partners of the businesses the caller is a member of (as in v1). Applicants' details are on their leads, not here.
     *
     *     #### Behaviour
     *
     *     Returns a visible address.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['getAddress'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/addresses/{id}/make-primary': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Make an address the user's primary address
     * @description #### Who can call
     *
     *     The record's owner, staff or a superuser; others who can see it get `permission_denied`.
     *
     *     #### Behaviour
     *
     *     Marks the address primary and unsets the owner's other primary address.
     *
     *     #### Side effects
     *
     *     Updates the owner's addresses.
     *
     *     #### Idempotency
     *
     *     Idempotent.
     */
    post: operations['makeAddressPrimary'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/phones': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List phone numbers
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: the caller's own records, and those of the ISO partners of the businesses the caller is a member of (as in v1). Applicants' details are on their leads, not here.
     *
     *     #### Behaviour
     *
     *     Lists visible phone numbers.
     *
     *     Ordering: `-date_updated` (default), `date_updated`, `-date_added`, `date_added`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['listPhones'];
    put?: never;
    /**
     * Add a phone number for the caller
     * @description #### Who can call
     *
     *     Any authenticated user, for themselves.
     *
     *     #### Behaviour
     *
     *     Parses the number (US national format is accepted) and looks up its line type. A number the lookup service rejects is a field error on `number`.
     *
     *     #### Side effects
     *
     *     May look up the number's line type, which can take a moment. Creates the number; with `primary`, unsets the caller's other primary number.
     *
     *     #### Idempotency
     *
     *     Not idempotent: each call adds a number.
     */
    post: operations['createPhone'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/phones/validate': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Check that a phone number is valid
     * @description #### Who can call
     *
     *     Anyone, including anonymous callers.
     *
     *     #### Behaviour
     *
     *     Parses the number and returns it in E.164 format. Doesn't check whether it is in use or look up its line type.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe to repeat.
     */
    post: operations['validatePhone'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/phones/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a phone number
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: the caller's own records, and those of the ISO partners of the businesses the caller is a member of (as in v1). Applicants' details are on their leads, not here.
     *
     *     #### Behaviour
     *
     *     Returns a visible phone number.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['getPhone'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/phones/{id}/make-primary': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Make a phone number the user's primary number
     * @description #### Who can call
     *
     *     The record's owner, staff or a superuser; others who can see it get `permission_denied`.
     *
     *     #### Behaviour
     *
     *     Marks the number primary and unsets the owner's other primary number.
     *
     *     #### Side effects
     *
     *     Updates the owner's phone numbers.
     *
     *     #### Idempotency
     *
     *     Idempotent.
     */
    post: operations['makePhonePrimary'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/emails': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List email addresses
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: the caller's own records, and those of the ISO partners of the businesses the caller is a member of (as in v1). Applicants' details are on their leads, not here.
     *
     *     #### Behaviour
     *
     *     Lists visible email addresses.
     *
     *     Ordering: `email` (default), `-email`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['listEmails'];
    put?: never;
    /**
     * Add an email address for the caller
     * @description #### Who can call
     *
     *     Any authenticated user, for themselves.
     *
     *     #### Behaviour
     *
     *     Adds an unverified, non-primary address, stored lowercased. Use `sendEmailConfirmation` to verify it and `makeEmailPrimary` to make it primary.
     *
     *     #### Side effects
     *
     *     Creates the address. No email is sent.
     *
     *     #### Idempotency
     *
     *     Not idempotent: the caller can't add the same address twice.
     */
    post: operations['createEmail'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/emails/validate': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Check that an email address is available
     * @description #### Who can call
     *
     *     Anyone, including anonymous callers.
     *
     *     #### Behaviour
     *
     *     Checks the address is well formed and available: anonymous callers can't use a registered address, and a consumer can't use another account's. Returns the cleaned address.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe to repeat.
     */
    post: operations['validateEmail'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/emails/confirm': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Confirm an email address with its emailed key
     * @description #### Who can call
     *
     *     Anyone, including anonymous callers: the key is the proof.
     *
     *     #### Behaviour
     *
     *     Verifies the address the key was sent for. An unknown or expired key fails with `invalid_confirmation_key` on `key`.
     *
     *     #### Side effects
     *
     *     Marks the address verified.
     *
     *     #### Idempotency
     *
     *     Idempotent while the key is valid.
     */
    post: operations['confirmEmail'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/emails/{email}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get an email address
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: the caller's own records, and those of the ISO partners of the businesses the caller is a member of (as in v1). Applicants' details are on their leads, not here.
     *
     *     #### Behaviour
     *
     *     Returns a visible email address. If two visible users share it, the caller's own is returned.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['getEmail'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/emails/{email}/make-primary': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Make an email address the user's primary address
     * @description #### Who can call
     *
     *     The record's owner, staff or a superuser; others who can see it get `permission_denied`.
     *
     *     #### Behaviour
     *
     *     Marks the address primary, unsets the owner's other primary address, and sets it as the account's email.
     *
     *     #### Side effects
     *
     *     Updates the owner's email addresses and account email.
     *
     *     #### Idempotency
     *
     *     Idempotent.
     */
    post: operations['makeEmailPrimary'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/emails/{email}/send-confirmation': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Email a confirmation link for an address
     * @description #### Who can call
     *
     *     The record's owner, staff or a superuser; others who can see it get `permission_denied`.
     *
     *     #### Behaviour
     *
     *     Sends a confirmation email unless the address is already verified.
     *
     *     #### Side effects
     *
     *     Sends an email to the address.
     *
     *     #### Idempotency
     *
     *     Not idempotent: each call sends another email.
     */
    post: operations['sendEmailConfirmation'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/businesses': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List businesses
     * @description #### Who can call
     *
     *     Business and ISO accounts. Visible: active businesses the caller is a member or channel partner of; staff with the business view permission see all.
     *
     *     #### Behaviour
     *
     *     Lists visible businesses with their contact details. Members are listed by `listBusinessUsers`.
     *
     *     Ordering: `-date_created` (default), `date_created`, `name`, `-name`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['listBusinesses'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/businesses/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a business
     * @description #### Who can call
     *
     *     Business and ISO accounts. Visible: active businesses the caller is a member or channel partner of; staff with the business view permission see all.
     *
     *     #### Behaviour
     *
     *     Returns a visible business with its contact details.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['getBusiness'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/businesses/{id}/users': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List a business's members
     * @description #### Who can call
     *
     *     Business and ISO accounts. Visible: active businesses the caller is a member or channel partner of; staff with the business view permission see all.
     *
     *     #### Behaviour
     *
     *     Lists the members of a visible business, with whether each administers or owns it.
     *
     *     Ordering: `username` (default), `-username`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['listBusinessUsers'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/merchants': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List merchants
     * @description #### Who can call
     *
     *     Business and ISO accounts. Visible: active merchants of businesses the caller is a member or channel partner of; staff with the merchant view permission see all.
     *
     *     #### Behaviour
     *
     *     Lists visible merchants with their contact details.
     *
     *     Ordering: `-date_created` (default), `date_created`, `name`, `-name`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['listMerchants'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/merchants/search/{code}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Look up a merchant by its public code
     * @description #### Who can call
     *
     *     Anyone: this is public, and credentials are ignored.
     *
     *     #### Behaviour
     *
     *     Returns an active merchant's public profile and the fields its lenders need to pre-qualify (`ping_fields`) and apply (`apply_fields`). Used by application forms and widgets.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only. Responses may be cached for an hour.
     */
    get: operations['searchMerchant'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/merchants/search/{code}/as-low-as': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Estimate the lowest monthly payment for an amount
     * @description #### Who can call
     *
     *     Anyone: this is public, and credentials are ignored.
     *
     *     #### Behaviour
     *
     *     Asks the merchant's lending programs, in priority order, for an "as low as" estimate for `amount`, and returns the first as an HTML snippet. If none offers one, fails with `as_low_as_unavailable`.
     *
     *     #### Side effects
     *
     *     Calls the lenders' services synchronously, which can take a few seconds. Nothing is stored.
     *
     *     #### Idempotency
     *
     *     Safe to repeat.
     */
    post: operations['getMerchantAsLowAs'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/merchants/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a merchant
     * @description #### Who can call
     *
     *     Business and ISO accounts. Visible: active merchants of businesses the caller is a member or channel partner of; staff with the merchant view permission see all.
     *
     *     #### Behaviour
     *
     *     Returns a visible merchant with its contact details.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['getMerchant'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/classifications': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List industry classifications
     * @description #### Who can call
     *
     *     Any authenticated user. The list is the same for everyone.
     *
     *     #### Behaviour
     *
     *     Lists the industry subcategories businesses are classified under, with their category.
     *
     *     Ordering: `name` (default).
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['listClassifications'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/classifications/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get an industry classification
     * @description #### Who can call
     *
     *     Any authenticated user.
     *
     *     #### Behaviour
     *
     *     Returns an industry subcategory.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['getClassification'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/sources': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List funding sources
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: unremoved bank accounts of the caller and of the businesses they are a member or channel partner of. Superusers see every source.
     *
     *     #### Behaviour
     *
     *     Lists visible bank accounts.
     *
     *     Ordering: `-date_created` (default), `date_created`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['listSources'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/sources/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a funding source
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: unremoved bank accounts of the caller and of the businesses they are a member or channel partner of. Superusers see every source.
     *
     *     #### Behaviour
     *
     *     Returns a visible bank account.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['getSource'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/transfers': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List transfers
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: transfers to or from the caller, the businesses they are a member or channel partner of, or those parties' funding sources. Staff with the transfer view permission see all.
     *
     *     #### Behaviour
     *
     *     Lists visible transfers.
     *
     *     Ordering: `-date_created` (default), `date_created`, `-amount`, `amount`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['listTransfers'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/transfers/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a transfer
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: transfers to or from the caller, the businesses they are a member or channel partner of, or those parties' funding sources. Staff with the transfer view permission see all.
     *
     *     #### Behaviour
     *
     *     Returns a visible transfer.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['getTransfer'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/products': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List products
     * @description #### Who can call
     *
     *     Anyone: catalogs are public, and credentials are ignored.
     *
     *     #### Behaviour
     *
     *     Lists active products. Filter by `business` or `merchant` to get one catalog.
     *
     *     Ordering: `sort_order` (default), `-sort_order`, `price`, `-price`, `description`, `-date_created`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only. Responses may be cached for five minutes.
     */
    get: operations['listProducts'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/products/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a product
     * @description #### Who can call
     *
     *     Anyone: catalogs are public, and credentials are ignored.
     *
     *     #### Behaviour
     *
     *     Returns an active product; inactive products are not found.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only. Responses may be cached for five minutes.
     */
    get: operations['getProduct'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/categories': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List product categories
     * @description #### Who can call
     *
     *     Anyone: catalogs are public, and credentials are ignored.
     *
     *     #### Behaviour
     *
     *     Lists categories that contain at least one active product, with how many.
     *
     *     Ordering: `sort_order` (default), `-sort_order`, `name`, `-product_count`, `product_count`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only. Responses may be cached for five minutes.
     */
    get: operations['listCategories'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/categories/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a product category
     * @description #### Who can call
     *
     *     Anyone: catalogs are public, and credentials are ignored.
     *
     *     #### Behaviour
     *
     *     Returns a category; one without active products is not found.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only. Responses may be cached for five minutes.
     */
    get: operations['getCategory'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/carts': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Create a cart
     * @description #### Who can call
     *
     *     Anyone, including anonymous callers (store checkouts).
     *
     *     #### Behaviour
     *
     *     Creates a cart with its items; pass its `id` as `cart_id` to createLead. Amounts default to 0.00. Anonymous callers can't read the cart back.
     *
     *     #### Side effects
     *
     *     Creates the cart and its items.
     *
     *     #### Idempotency
     *
     *     Not idempotent: each call creates a cart.
     */
    post: operations['createCart'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/carts/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a cart
     * @description #### Who can call
     *
     *     Any authenticated user with the cart's `id`, until a lead uses the cart. From then on, only callers who can see one of the leads using it, and staff; to anyone else it is not found.
     *
     *     #### Behaviour
     *
     *     Returns the cart with its items and totals.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['getCart'];
    /**
     * Replace a cart's contents
     * @description #### Who can call
     *
     *     Any authenticated user with the cart's `id`, until a lead uses the cart. From then on, only callers who can see one of the leads using it, and staff; to anyone else it is not found.
     *
     *     #### Behaviour
     *
     *     Replaces the cart's fields and items: omitted amounts become 0.00 and omitted references are cleared. Totals are recomputed from the items. `items` is the complete list: items with an `id` are updated, items without are added and items left out are removed; an `id` that isn't one of the cart's items is a field error.
     *
     *     #### Side effects
     *
     *     Updates, adds and removes items.
     *
     *     #### Idempotency
     *
     *     Idempotent, except that items sent without an `id` are added each time.
     */
    put: operations['replaceCart'];
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    /**
     * Update a cart
     * @description #### Who can call
     *
     *     Any authenticated user with the cart's `id`, until a lead uses the cart. From then on, only callers who can see one of the leads using it, and staff; to anyone else it is not found.
     *
     *     #### Behaviour
     *
     *     Changes the fields sent and leaves the rest; without `items` the items are kept. Totals are recomputed from the items. `items` is the complete list: items with an `id` are updated, items without are added and items left out are removed; an `id` that isn't one of the cart's items is a field error.
     *
     *     #### Side effects
     *
     *     Updates, adds and removes items when `items` is sent.
     *
     *     #### Idempotency
     *
     *     Idempotent, except that items sent without an `id` are added each time.
     */
    patch: operations['updateCart'];
    trace?: never;
  };
  '/api/v2/leads': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List leads
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: business accounts see leads at merchants of businesses they are a member of; ISO accounts, of businesses they are channel partner of; other users, their own applications. Staff with the lead view permission see all.
     *
     *     #### Behaviour
     *
     *     Lists visible leads with their status and applicant. The applicant's details, available actions and links are only in `getLead`; offers and loans are listed with `?lead=` on their own endpoints.
     *
     *     Ordering: `-date_created` (default), `date_created`, `-date_updated`, `date_updated`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['listLeads'];
    put?: never;
    /**
     * Apply for financing
     * @description #### Who can call
     *
     *     Anyone, including anonymous callers (application forms). Whose application it is depends on the caller: anonymous callers get a new consumer account for the applicant (an email already registered is a field error); business and ISO accounts apply for the account with the applicant's email, creating one if needed; anyone else applies for themselves.
     *
     *     #### Behaviour
     *
     *     Creates a pending lead with the applicant's details. The merchant is given by `merchant_id` or `merchant_code`; business and ISO accounts may only use their own businesses' merchants. A `cart_id` already used by a lead the caller can't see, or a `product_id` of another business, is a field error. With a cart, `amount` is the cart's total rounded up; with a product, its price × quantity, and `purpose` is the product's. Every section is created, empty if not sent. The response includes the SSN, the full account number, `token` and a tokenised `app_url` only for the callers their fields name, which include an anonymous caller creating a lead. To ask lenders for offers, call pingLead.
     *
     *     #### Side effects
     *
     *     Saves the applicant's details. May look up the phone's line type, which can take a moment. Adds the phone and address to the applicant's account as primary. Records the request's IP address and its location. Geocodes a new address in the background. Sends a status callback to `callback_url` in the background. May create the applicant's account and, with `verify_email`, send it an email confirmation once the lead is saved. All or nothing: on an error nothing is saved.
     *
     *     #### Idempotency
     *
     *     Not idempotent: each call creates a lead.
     */
    post: operations['createLead'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/leads/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a lead with the applicant's details
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: business accounts see leads at merchants of businesses they are a member of; ISO accounts, of businesses they are channel partner of; other users, their own applications. Staff with the lead view permission see all.
     *
     *     #### Behaviour
     *
     *     Returns a visible lead with the applicant's details, what the caller may do with it (`actions`) and the application link. The SSN, the full bank account number, `token` and a tokenised `app_url` are only given to the callers their fields name; other callers get `ssn: null`, `has_ssn` and the number masked to its last 4 digits.
     *
     *     #### Side effects
     *
     *     None, except that each returned `token` is a newly issued login token (earlier ones stay valid until they expire).
     *
     *     #### Idempotency
     *
     *     Safe to repeat: nothing is changed.
     */
    get: operations['getLead'];
    /**
     * Replace a lead's details
     * @description #### Who can call
     *
     *     Callers who can see the lead (see getLead), while it is pending; staff and superusers at any time. Otherwise `permission_denied`.
     *
     *     #### Behaviour
     *
     *     As updateLead, except that an omitted `agree` is reset to false and a `personal` section must include the applicant's names and email. The merchant is given by `merchant_id` or `merchant_code`; business and ISO accounts may only use their own businesses' merchants. A `cart_id` already used by a lead the caller can't see, or a `product_id` of another business, is a field error. With a cart, `amount` is the cart's total rounded up; with a product, its price × quantity, and `purpose` is the product's.
     *
     *     #### Side effects
     *
     *     Saves the applicant's details. May look up the phone's line type, which can take a moment. Adds the phone and address to the applicant's account as primary. Records the request's IP address and its location. Geocodes a new address in the background.
     *
     *     #### Idempotency
     *
     *     Idempotent.
     */
    put: operations['replaceLead'];
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    /**
     * Update a lead
     * @description #### Who can call
     *
     *     Callers who can see the lead (see getLead), while it is pending; staff and superusers at any time. Otherwise `permission_denied`.
     *
     *     #### Behaviour
     *
     *     Changes the fields sent and leaves the rest; within a section, only the fields sent change, and `null` clears one. A section the lead doesn't have yet is created. `amount` and `purpose` can change while the lead has no cart or product. The merchant is given by `merchant_id` or `merchant_code`; business and ISO accounts may only use their own businesses' merchants. A `cart_id` already used by a lead the caller can't see, or a `product_id` of another business, is a field error. With a cart, `amount` is the cart's total rounded up; with a product, its price × quantity, and `purpose` is the product's.
     *
     *     #### Side effects
     *
     *     Saves the applicant's details. May look up the phone's line type, which can take a moment. Adds the phone and address to the applicant's account as primary. Records the request's IP address and its location. Geocodes a new address in the background.
     *
     *     #### Idempotency
     *
     *     Idempotent.
     */
    patch: operations['updateLead'];
    trace?: never;
  };
  '/api/v2/leads/{id}/copy': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Start a new application from a lead
     * @description #### Who can call
     *
     *     The applicant, members of the merchant's business, superusers and staff with the copy permission; the lead must not be pending.
     *
     *     #### Behaviour
     *
     *     Creates a pending lead with the same merchant, amount and applicant's details, unchanged, and returns it (201). If the applicant already has a pending lead at the merchant, that lead is returned instead, also with 201. To start again with changes, once the lead has expired or is 30 days old, use reapplyLead.
     *
     *     #### Side effects
     *
     *     Creates the lead and copies of its sections.
     *
     *     #### Idempotency
     *
     *     Effectively idempotent: while the copy is pending, repeating the call returns it.
     */
    post: operations['copyLead'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/leads/{id}/ping': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Ask lenders for offers
     * @description #### Who can call
     *
     *     The applicant, members of the merchant's business, superusers and staff with the ping permission, while the lead is pending.
     *
     *     #### Behaviour
     *
     *     Checks the lead is ready, as validateLead does, then queues the request to the merchant's lenders. The lead moves to `processing` and then to its outcome in the background: the response still shows it pending. Poll getLead, or use `callback_url`, for the result, or follow `task_id` with getTask; offers are listed with `listOffers?lead=`.
     *
     *     #### Side effects
     *
     *     Queues the lender requests in the background, which change the lead's status, create offers and send status callbacks.
     *
     *     #### Idempotency
     *
     *     Repeating while the lead is pending queues the request again; the task runs once per lead at a time and skips leads no longer pending.
     */
    post: operations['pingLead'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/leads/{id}/reapply': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Apply again with updated details
     * @description #### Who can call
     *
     *     The applicant, members of the merchant's business, superusers and staff with the reapply permission, once the lead has expired or is 30 days old.
     *
     *     #### Behaviour
     *
     *     Creates a pending copy of the lead with the changes in the body applied as by updateLead, and returns it. Nothing is created if the changes are invalid.
     *
     *     #### Side effects
     *
     *     Creates the lead and copies of its sections; the same side effects as updateLead.
     *
     *     #### Idempotency
     *
     *     Not idempotent: each call creates a lead.
     */
    post: operations['reapplyLead'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/leads/{id}/validate': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Check a lead is ready for lenders
     * @description #### Who can call
     *
     *     Callers who can see the lead (see getLead), while it is pending.
     *
     *     #### Behaviour
     *
     *     Checks what pingLead needs: the merchant is active, `agree` is true, there is a cart, a product or an `amount` and `purpose`, the stored details are still valid (e.g. the next pay date hasn't passed), and the fields the merchant's lenders require are present. Problems are field errors (400); otherwise the lead is returned. Which fields lenders require is listed in searchMerchant's `ping_fields`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: changes nothing.
     */
    post: operations['validateLead'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/offers': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List offers
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: business accounts see offers on leads at merchants of businesses they are a member of; ISO accounts, of businesses they are channel partner of; other users, offers on their own leads and orders. Offers made only for an order (with no lead) are visible to the customer and staff, not to business or ISO accounts, as in v1. Staff with the offer view permission see all.
     *
     *     #### Behaviour
     *
     *     Lists visible offers with their amounts, rates and terms, both as values and as v1's formatted strings (`display`). Documents, the apply link, required fields and actions are only in `getOffer`. Use `?lead=` or `?order=` for one application's offers.
     *
     *     Ordering: `-date_created` (default), `date_created`, `-date_updated`, `date_updated`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['listOffers'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/offers/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get an offer with how to apply
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: business accounts see offers on leads at merchants of businesses they are a member of; ISO accounts, of businesses they are channel partner of; other users, offers on their own leads and orders. Offers made only for an order (with no lead) are visible to the customer and staff, not to business or ISO accounts, as in v1. Staff with the offer view permission see all.
     *
     *     #### Behaviour
     *
     *     Returns a visible offer with its documents, the fields needed to apply, where to apply, and what the caller may do with it. While the offer is `offered`, `apply_url` includes the applicant's login token for the applicant, staff and admins of the merchant's business.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['getOffer'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/offers/{id}/apply': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Apply for an offer
     * @description #### Who can call
     *
     *     Callers who can see the offer (see getOffer) and are the applicant, a member of the merchant's business, or a superuser; staff need the apply permission.
     *
     *     #### Behaviour
     *
     *     Saves the applicant's details sent (merged into the lead's, field by field) and sends the application to the lender in the background; the offer moves to `applying`. Only for lenders applied to on this site: offers `offered`, or `otp_valid` for lenders that verify a one-time passcode first. The fields the lender requires (`apply_fields` in getOffer) must be present once the changes are applied; a debit card, when required, must be in the request. Offers made for an order, without an application, can't be applied for. `task_id` follows the application with getTask; the offer's status gives the outcome.
     *
     *     #### Side effects
     *
     *     Updates the lead's sections and the applicant's primary phone and address. May look up the phone's line type and the card's type, which can take a moment. Queues the application in the background, which updates the offer and lead and may create a loan. The card is passed to the lender, not stored.
     *
     *     #### Idempotency
     *
     *     Not idempotent: once `applying`, repeating is refused.
     */
    post: operations['applyOffer'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/offers/{id}/sdk-auth': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Report a lender SDK's authentication
     * @description #### Who can call
     *
     *     Callers who can see the offer (see getOffer) and are the applicant, a member of the merchant's business, or a superuser; staff need the SDK permission.
     *
     *     #### Behaviour
     *
     *     For lenders whose SDK runs in the customer's browser, while the offer is `existing`: passes what the SDK reported to the lender's integration. For some lenders this replaces the offer with new ones, so nothing is returned: list the lead's offers afterwards.
     *
     *     #### Side effects
     *
     *     Calls the lender synchronously; may create offers and delete this one, and records the SDK's report on the lead.
     *
     *     #### Idempotency
     *
     *     Not idempotent.
     */
    post: operations['sdkAuthOffer'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/offers/{id}/sdk-callback': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Report a lender SDK's result
     * @description #### Who can call
     *
     *     Callers who can see the offer (see getOffer) and are the applicant, a member of the merchant's business, or a superuser; staff need the SDK permission.
     *
     *     #### Behaviour
     *
     *     For lenders whose SDK runs in the customer's browser, while the offer is `offered`: passes the SDK's result to the lender's integration, which updates the offer and may create a loan and an order. The offer's status is whatever the lender's integration set.
     *
     *     #### Side effects
     *
     *     Calls the lender synchronously; may update the offer, create a loan and an order, and records the SDK's report.
     *
     *     #### Idempotency
     *
     *     Not idempotent.
     */
    post: operations['sdkCallbackOffer'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/offers/{id}/sdk-params': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get parameters for a lender's SDK
     * @description #### Who can call
     *
     *     Callers who can see the offer (see getOffer) and are the applicant, a member of the merchant's business, or a superuser; staff need the SDK permission.
     *
     *     #### Behaviour
     *
     *     For lenders whose SDK runs in the customer's browser, while the offer is `existing` or `offered`: the parameters to start it with, as the lender's integration gives them (e.g. a session token), or null.
     *
     *     #### Side effects
     *
     *     Calls the lender synchronously (e.g. for a session token).
     *
     *     #### Idempotency
     *
     *     Safe to repeat; each call may get a new session token.
     */
    get: operations['getOfferSdkParams'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/offers/{id}/send-otp': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Send the customer a one-time passcode
     * @description #### Who can call
     *
     *     Callers who can see the offer (see getOffer) and are the applicant, a member of the merchant's business, or a superuser; staff need the passcode permission.
     *
     *     #### Behaviour
     *
     *     For lenders that verify the customer with a one-time passcode before applying, while the offer is `offered` or `otp_sent`: asks the lender to send a code by email or text. The offer moves to `otp_sent` even if the lender reports a problem, as in v1; its `errors` say what went wrong.
     *
     *     #### Side effects
     *
     *     Calls the lender synchronously, which sends the code.
     *
     *     #### Idempotency
     *
     *     Not idempotent: each call sends a new code.
     */
    post: operations['sendOfferOtp'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/offers/{id}/validate-otp': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Check the customer's one-time passcode
     * @description #### Who can call
     *
     *     Callers who can see the offer (see getOffer) and are the applicant, a member of the merchant's business, or a superuser; staff need the passcode permission.
     *
     *     #### Behaviour
     *
     *     While the offer is `otp_sent`: checks the code with the lender. The code must have as many characters as the lender sends (4 or 6, depending on the lender). A correct code moves the offer to `otp_valid`, ready for applyOffer; a wrong or expired one is a field error on `code` with the lender's message.
     *
     *     #### Side effects
     *
     *     Calls the lender synchronously; saves its errors on the offer.
     *
     *     #### Idempotency
     *
     *     Not idempotent: once `otp_valid`, repeating is refused.
     */
    post: operations['validateOfferOtp'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/loans': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List loans
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: business accounts see loans at merchants of businesses they are a member of; ISO accounts, of businesses they are channel partner of; other users, their own loans. Staff with the loan view permission see all.
     *
     *     #### Behaviour
     *
     *     Lists visible loans with amounts, terms and lender. Orders against a loan are listed with `listOrders?loan=`.
     *
     *     Ordering: `-date_created` (default), `date_created`, `-date_updated`, `date_updated`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['listLoans'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/loans/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a loan
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: business accounts see loans at merchants of businesses they are a member of; ISO accounts, of businesses they are channel partner of; other users, their own loans. Staff with the loan view permission see all.
     *
     *     #### Behaviour
     *
     *     Returns a visible loan with its contract links and what the caller may do with it. `create_order` is false for declined, unfunded or locked loans.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['getLoan'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/loans/{id}/create-order': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Start the order for a loan
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: business accounts see loans at merchants of businesses they are a member of; ISO accounts, of businesses they are channel partner of; other users, their own loans. Staff with the loan view permission see all.
     *
     *     #### Behaviour
     *
     *     Returns the loan's pending or sent order (200) if it has one. Otherwise creates one (201) for the loan's customer and merchant, dated today, with the lead's cart items, tax, shipping and discount (no tax for lease-to-own loans) or its product; and, when the business sends orders automatically and the order can be sent, sends it. Declined and unfunded loans get `loan_declined`, and locked loans `loan_locked`.
     *
     *     #### Side effects
     *
     *     Creates the order and its items; queues its status callback, and when sent, the lender notification, alert and offer revision.
     *
     *     #### Idempotency
     *
     *     Idempotent while the order is pending or sent: repeating returns it unchanged.
     */
    post: operations['createLoanOrder'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/loans/{id}/sdk-callback': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Report a lender SDK's result for a loan
     * @description #### Who can call
     *
     *     Callers who can see the loan and are its customer, a member of the merchant's business or a superuser; staff need the SDK permission.
     *
     *     #### Behaviour
     *
     *     For loans with lenders whose approval flow runs in the customer's browser, while the customer hasn't finished it (`customer`, with the flow still open): passes the SDK's result to the lender's integration, which records it and syncs the loan. The loan's status is whatever the sync set.
     *
     *     #### Side effects
     *
     *     Calls the lender synchronously and updates the loan.
     *
     *     #### Idempotency
     *
     *     Not idempotent.
     */
    post: operations['sdkCallbackLoan'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/loans/{id}/sdk-params': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get parameters for a lender's SDK for a loan
     * @description #### Who can call
     *
     *     Callers who can see the loan and are its customer, a member of the merchant's business or a superuser; staff need the SDK permission.
     *
     *     #### Behaviour
     *
     *     For loans with lenders whose approval flow runs in the customer's browser, while the customer hasn't finished it: the parameters to start the lender's SDK with (a session token), or null.
     *
     *     #### Side effects
     *
     *     Calls the lender synchronously for a session token.
     *
     *     #### Idempotency
     *
     *     Safe to repeat; each call may get a new session token.
     */
    get: operations['getLoanSdkParams'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/loans/{id}/refresh': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Sync a loan with its lender
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: business accounts see loans at merchants of businesses they are a member of; ISO accounts, of businesses they are channel partner of; other users, their own loans. Staff with the loan view permission see all.
     *
     *     #### Behaviour
     *
     *     Queues fetching the loan's latest state from the lender; the response shows it before the sync, and `task_id` follows the sync with getTask. Limited to 5 calls a minute per caller.
     *
     *     #### Side effects
     *
     *     Queues the sync in the background, which updates the loan.
     *
     *     #### Idempotency
     *
     *     Safe to repeat, within the rate limit.
     */
    post: operations['refreshLoan'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/orders': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List orders
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: business accounts see orders at merchants of businesses they are a member of; ISO accounts, of businesses they are channel partner of; other users, their own orders. Staff with the order view permission see all.
     *
     *     #### Behaviour
     *
     *     Lists visible orders with their amounts and dates. Items, the customer link and actions are only in `getOrder`; offers for an order are listed with `listOffers?order=`.
     *
     *     Ordering: `-date_created` (default), `date_created`, `-date_updated`, `date_updated`, `-total`, `total`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['listOrders'];
    put?: never;
    /**
     * Create an order
     * @description #### Who can call
     *
     *     Any authenticated user. Business and ISO accounts, for their own businesses' merchants.
     *
     *     #### Behaviour
     *
     *     Creates a pending order with its items. The merchant is given by `merchant_id` or `merchant_code`; business and ISO accounts may only use their own businesses' merchants. The customer is the applicant of `lead_id` (a lead the caller can see), or is found by `customer.email` or given a new account; an email of another account than the caller's is a field error. Amounts default to 0.00. An order created here has no loan, so it can be changed, cancelled or deleted but not sent, approved or paid. To finance a purchase, start its order from the approved loan with createLoanOrder instead.
     *
     *     #### Side effects
     *
     *     Creates the order and its items, and may create the customer's account (no email is sent). Queues the order's status callback.
     *
     *     #### Idempotency
     *
     *     Not idempotent: each call creates an order.
     */
    post: operations['createOrder'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/orders/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get an order with its items
     * @description #### Who can call
     *
     *     Any authenticated user. Visible: business accounts see orders at merchants of businesses they are a member of; ISO accounts, of businesses they are channel partner of; other users, their own orders. Staff with the order view permission see all.
     *
     *     #### Behaviour
     *
     *     Returns a visible order with its items, installed parts, the customer's order link and what the caller may do with it. `order_url` includes the customer's login token for the customer, staff and admins of the merchant's business.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only.
     */
    get: operations['getOrder'];
    /**
     * Replace an order's details
     * @description #### Who can call
     *
     *     Callers who can see the order (see getOrder), while it is pending or sent, including its customer; staff and superusers at any time. Otherwise `permission_denied`.
     *
     *     #### Behaviour
     *
     *     Replaces the order's details and items: omitted amounts become 0.00 and omitted references are cleared. `items` is the complete list: items with an `id` are updated, items without are added and items left out are removed; an `id` that isn't one of the order's items is a field error. Totals are recomputed. The merchant is given by `merchant_id` or `merchant_code`; business and ISO accounts may only use their own businesses' merchants. The customer is the applicant of `lead_id` (a lead the caller can see), or is found by `customer.email` or given a new account; an email of another account than the caller's is a field error.
     *
     *     #### Side effects
     *
     *     Updates, adds and removes items.
     *
     *     #### Idempotency
     *
     *     Idempotent, except that items sent without an `id` are added each time.
     */
    put: operations['replaceOrder'];
    post?: never;
    /**
     * Delete a pending order
     * @description #### Who can call
     *
     *     Callers who can see the order (see getOrder), including its customer, while it is pending. Otherwise `permission_denied`.
     *
     *     #### Behaviour
     *
     *     Deletes the order and its items. Its offers and transfers are kept.
     *
     *     #### Side effects
     *
     *     Deletes the order and its items.
     *
     *     #### Idempotency
     *
     *     Idempotent in effect: deleting again is a 404.
     */
    delete: operations['deleteOrder'];
    options?: never;
    head?: never;
    /**
     * Update an order
     * @description #### Who can call
     *
     *     Callers who can see the order (see getOrder), while it is pending or sent, including its customer; staff and superusers at any time. Otherwise `permission_denied`.
     *
     *     #### Behaviour
     *
     *     Changes the fields sent and leaves the rest; without `items` the items are kept. `items` is the complete list: items with an `id` are updated, items without are added and items left out are removed; an `id` that isn't one of the order's items is a field error. Totals are recomputed. The merchant is given by `merchant_id` or `merchant_code`; business and ISO accounts may only use their own businesses' merchants. The customer is the applicant of `lead_id` (a lead the caller can see), or is found by `customer.email` or given a new account; an email of another account than the caller's is a field error. A sent order isn't sent to the lender again.
     *
     *     #### Side effects
     *
     *     Updates, adds and removes items when `items` is sent.
     *
     *     #### Idempotency
     *
     *     Idempotent, except that items sent without an `id` are added each time.
     */
    patch: operations['updateOrder'];
    trace?: never;
  };
  '/api/v2/orders/{id}/approve': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Approve an order for financing
     * @description #### Who can call
     *
     *     The order's customer, superusers and staff with the approve permission; admins of the merchant's business only when the merchant doesn't contact customers.
     *
     *     #### Behaviour
     *
     *     From `sent` or `approving`, to `approving`. The order needs a loan with status `approved`, `funded`, `review`, or `customer` (with a contract), that isn't locked or direct-to-consumer, covers the total, and is escrowed or applied for on this site. Some lenders need another order of the loan to be approved first. `offer_id` picks one of the order's offers; lenders that verify a one-time passcode need one that is `otp_valid`. For loans applied for on this site, the order is submitted to the lender in the background, which moves it on; `task_id` follows the submission with getTask (null when nothing was submitted).
     *
     *     #### Side effects
     *
     *     Queues the submission to the lender in the background, which syncs the loan and sends a status callback. Queued work runs once the new status is saved.
     *
     *     #### Idempotency
     *
     *     Not idempotent: once the order is past the action's starting states, repeating is refused with `transition_not_allowed`.
     */
    post: operations['approveOrder'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/orders/{id}/cancel': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Cancel an order
     * @description #### Who can call
     *
     *     Admins of the merchant's business, superusers and staff with the cancel permission.
     *
     *     #### Behaviour
     *
     *     From `pending`, `sent`, `approving`, `approved` or `shipped`, to `cancelling`. Loans applied for on this site have the order cancelled with the lender in the background; for escrowed loans the order's first payment transfer is cancelled at once. `task_id` follows a lender cancellation with getTask (null when nothing was queued).
     *
     *     #### Side effects
     *
     *     Queues the cancellation with the lender in the background, or cancels the escrow payment transfer synchronously. Queued work runs once the new status is saved.
     *
     *     #### Idempotency
     *
     *     Not idempotent: once the order is past the action's starting states, repeating is refused with `transition_not_allowed`.
     */
    post: operations['cancelOrder'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/orders/{id}/pay': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Pay for an order from the customer's bank
     * @description #### Who can call
     *
     *     The order's customer, superusers and staff with the pay permission.
     *
     *     #### Behaviour
     *
     *     From `pending` or `sent`, to `processing`. For funded loans that aren't escrowed (or are direct-to-consumer), when the business is verified for payments and the customer has a verified bank account (and is verified, for totals over $5,000). Pays the total from the customer's bank to the business, adding the business's fee pass-through if it has one.
     *
     *     #### Side effects
     *
     *     Creates a payment transfer synchronously; may update the order's fee.
     *
     *     #### Idempotency
     *
     *     Not idempotent: once the order is past the action's starting states, repeating is refused with `transition_not_allowed`.
     */
    post: operations['payOrder'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/orders/{id}/refund': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Refund an order
     * @description #### Who can call
     *
     *     Admins of the merchant's business, superusers and staff with the refund permission.
     *
     *     #### Behaviour
     *
     *     From `processing` or `paid`, to `refunding`, when the business allows refunds and the order is within its refund period (or the loan is a test). Records a refund of the total; it is processed separately.
     *
     *     #### Side effects
     *
     *     Records the refund.
     *
     *     #### Idempotency
     *
     *     Not idempotent: once the order is past the action's starting states, repeating is refused with `transition_not_allowed`.
     */
    post: operations['refundOrder'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/orders/{id}/send': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Send an order to the customer to approve
     * @description #### Who can call
     *
     *     Members of the merchant's business, superusers and staff with the send permission.
     *
     *     #### Behaviour
     *
     *     From `pending` or `sent`, to `sent`. The order needs items, a total above zero, a loan with a lender covering the total, and at least the lender's minimum purchase, for lenders that have one. Clears the order's errors.
     *
     *     #### Side effects
     *
     *     Queues the status callback, the order-sent alert to the customer and the revision of the lender's offers. Queued work runs once the new status is saved.
     *
     *     #### Idempotency
     *
     *     Not idempotent: once the order is past the action's starting states, repeating is refused with `transition_not_allowed`.
     */
    post: operations['sendOrder'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/orders/{id}/ship': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Mark an order shipped or installed
     * @description #### Who can call
     *
     *     Members of the merchant's business, superusers and staff with the ship permission.
     *
     *     #### Behaviour
     *
     *     From `approved`, to `shipped`, for lenders that need to know. Records the install date and, with `parts`, each installed unit, replacing any sent before; lenders that fund on install details require `parts`.
     *
     *     #### Side effects
     *
     *     Saves the install details; Shopify orders are marked paid.
     *
     *     #### Idempotency
     *
     *     Not idempotent: once the order is past the action's starting states, repeating is refused with `transition_not_allowed`.
     */
    post: operations['shipOrder'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/orders/{id}/sdk-callback': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Report a lender SDK's result for an order
     * @description #### Who can call
     *
     *     Callers who can see the order and are its customer, a member of the merchant's business or a superuser; staff need the SDK permission.
     *
     *     #### Behaviour
     *
     *     For orders with lenders whose SDK confirms the order in the customer's browser, while `sent` or `approving` and no other order of the loan is approved: passes the SDK's confirmation to the lender's integration. Without a `token` the order goes back to `sent` with an error; with one it is submitted to the lender. The order's status is whatever the integration set.
     *
     *     #### Side effects
     *
     *     Calls the lender synchronously and updates the order.
     *
     *     #### Idempotency
     *
     *     Not idempotent: once the order is past the action's starting states, repeating is refused with `transition_not_allowed`.
     */
    post: operations['sdkCallbackOrder'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/orders/{id}/sdk-params': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get parameters for a lender's SDK for an order
     * @description #### Who can call
     *
     *     Callers who can see the order and are its customer, a member of the merchant's business or a superuser; staff need the SDK permission.
     *
     *     #### Behaviour
     *
     *     For orders with lenders whose SDK confirms the order in the customer's browser, while `sent` or `approving`: the parameters to start the lender's SDK with (a session token), or null.
     *
     *     #### Side effects
     *
     *     Calls the lender synchronously; may save the order's tax from the lender's tax rates.
     *
     *     #### Idempotency
     *
     *     Safe to repeat; each call may get a new session token.
     */
    get: operations['getOrderSdkParams'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/v2/tasks/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a background task's state
     * @description #### Who can call
     *
     *     Any authenticated user with the task's id. Ids are random and only given in the response of the action that queued the task.
     *
     *     #### Behaviour
     *
     *     Reports whether background work an action queued (see "Background work" in the API description) is queued, running or finished, with its progress when it reports it. Never its result: once it has finished, read the resource it worked on, or use the lead's `callback_url`. Ids of unknown or expired tasks report `queued`.
     *
     *     #### Side effects
     *
     *     None.
     *
     *     #### Idempotency
     *
     *     Safe: read-only. Poll it every few seconds at most.
     */
    get: operations['getTask'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
}
export interface webhooks {
  statusChanged: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * A lead, loan or order changed status
     * @description #### When
     *
     *     Sent to the lead's `callback_url`, when one is set:
     *
     *     - **lead:** when it is created, when asking lenders for offers starts
     *       (`processing`), and when they have answered.
     *     - **loan:** when it is created, and each time it is synced with the lender,
     *       even if its status didn't change.
     *     - **order:** when it is created, submitted to the lender, cancelled or
     *       processed, and when the lender updates it.
     *
     *     #### Delivery
     *
     *     A `POST` with a JSON body. The request times out after 5 seconds. If it can't
     *     be delivered (a connection error or a timeout), it is retried up to 5 times,
     *     after 1, 2, 4, 8 and 16 seconds. Any response counts as delivered, so a
     *     non-2xx response isn't retried. Webhooks aren't signed, and may repeat or
     *     arrive out of order.
     *
     *     #### Handling
     *
     *     Answer with any 2xx status quickly. Treat a webhook as a prompt: fetch the
     *     object it names (getLead, getLoan or getOrder) with your credentials, and act
     *     on that rather than on the webhook's body.
     */
    post: operations['statusChanged'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
}
export interface components {
  schemas: {
    /**
     * Token
     * @description A JSON Web Token.
     */
    Token: {
      /**
       * Token
       * @description A JWT for the user. Send it as `Authorization: JWT <token>`.
       * @example eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
       */
      token: string;
    };
    /**
     * ErrorCode
     * @description Machine-readable error code. See the error table in the API description.
     *
     *     - `not_authenticated`: 401: The route requires authentication and the request carried no credentials.
     *     - `authentication_failed`: 401: Credentials were sent but rejected: unknown, malformed or expired token, wrong username or password, or an inactive user. `detail` carries the specific reason, e.g. "Token has expired.".
     *     - `token_blacklisted`: 403: The JWT was valid but has been revoked.
     *     - `account_locked`: 403: A password login (`createToken` or HTTP Basic) for an account that has had 5 failed logins; it unlocks after an hour.
     *     - `csrf_failed`: 403: Session-authenticated request with an unsafe method and no valid `X-CSRFToken` header.
     *     - `permission_denied`: 403: Authenticated, but the caller's role or ownership does not allow this operation, or the object's state doesn't allow editing or deleting it.
     *     - `transition_not_allowed`: 403: The action (`POST /{id}/<action>`) is not available: the object is in the wrong state, a precondition failed, or the caller's role may not perform it.
     *     - `not_found`: 404: No such path, or no object with that ID that the caller can see. Objects outside the caller's scope are reported as not found.
     *     - `method_not_allowed`: 405: The path exists but does not support this HTTP method. The `Allow` header lists the methods it does support.
     *     - `parse_error`: 400: The request body could not be parsed as JSON.
     *     - `unsupported_media_type`: 415: The request had a body that was not declared as JSON.
     *     - `throttled`: 429: Rate limit exceeded. The `Retry-After` header gives the number of seconds to wait.
     *     - `server_error`: 500: Unexpected failure. It has been reported; retrying may succeed.
     *     - `as_low_as_unavailable`: 404: None of the merchant's lending programs offers an "as low as" estimate for the amount.
     *     - `loan_declined`: 400: An order can't be created for the loan: it was declined or not funded.
     *     - `loan_locked`: 400: An order can't be created for the loan: it is locked.
     * @enum {string}
     */
    ErrorCode:
      | 'not_authenticated'
      | 'authentication_failed'
      | 'token_blacklisted'
      | 'account_locked'
      | 'csrf_failed'
      | 'permission_denied'
      | 'transition_not_allowed'
      | 'not_found'
      | 'method_not_allowed'
      | 'parse_error'
      | 'unsupported_media_type'
      | 'throttled'
      | 'server_error'
      | 'as_low_as_unavailable'
      | 'loan_declined'
      | 'loan_locked';
    /**
     * ErrorResponse
     * @description A non-field error.
     */
    ErrorResponse: {
      /**
       * Detail
       * @description Human-readable explanation. Do not parse it; use `code`.
       * @example Not found.
       */
      detail: string;
      /**
       * @description Stable, machine-readable error code.
       * @example not_found
       */
      code: components['schemas']['ErrorCode'];
    };
    /**
     * FieldError
     * @description One problem with a field: a stable code and a message for people.
     */
    FieldError: {
      /** @description Why the field was rejected. */
      code: components['schemas']['FieldErrorCode'];
      /**
       * Message
       * @description For people; may change. Branch on `code`.
       */
      message: string;
    };
    /**
     * FieldErrorCode
     * @description Why a field was rejected: stable, machine-readable. Branch on it rather than on the message. New codes may be added.
     *
     *     - `required`: A required value is missing.
     *     - `null`: The value may not be null.
     *     - `blank`: The value may not be blank.
     *     - `invalid`: The value is not valid for this field.
     *     - `invalid_choice`: The value is not one of the field's choices.
     *     - `max_length`: The text is too long.
     *     - `min_length`: The text is too short.
     *     - `max_items`: The list has too many items.
     *     - `min_items`: The list has too few items.
     *     - `max_value`: The number is too large.
     *     - `min_value`: The number is too small.
     *     - `max_digits`: The number has too many digits.
     *     - `max_decimal_places`: The number has too many decimal places.
     *     - `max_whole_digits`: The number has too many digits before the decimal point.
     *     - `not_a_list`: A list was expected.
     *     - `not_an_object`: An object was expected.
     *     - `invalid_email`: Not a valid email address.
     *     - `invalid_phone`: Not a valid phone number.
     *     - `invalid_url`: Not a valid URL.
     *     - `invalid_ip`: Not a valid IPv4 or IPv6 address.
     *     - `invalid_timezone`: Not a known time zone.
     *     - `invalid_cursor`: The pagination cursor is not valid (or not for this ordering).
     *     - `invalid_reference`: The referenced object doesn't exist or can't be used by the caller.
     *     - `one_of`: Only one of several alternative fields may be given.
     *     - `need_one_of`: One of several alternative fields must be given.
     *     - `future_date`: The date may not be in the future.
     *     - `currency`: Only USD is supported.
     *     - `whole_dollars`: The amount must be a whole number of dollars.
     *     - `po_box`: The address may not be a P.O. box.
     *     - `under_18`: The applicant must be 18 or older.
     *     - `last_pay_date_future`: The last pay date must be today or earlier.
     *     - `next_pay_date_past`: The next pay date must be in the future.
     *     - `pay_date_order`: The last pay date must be before the next pay date.
     *     - `pay_dates_too_close`: The pay dates are too close together for the pay frequency.
     *     - `pay_dates_too_far`: The pay dates are too far apart for the pay frequency.
     *     - `next_pay_date_too_far`: The next pay date is too far ahead for the pay frequency.
     *     - `invalid_ssn`: Not a valid Social Security number (9 digits).
     *     - `invalid_zip`: Not a valid ZIP code.
     *     - `invalid_routing_number`: Not a valid bank routing number.
     *     - `invalid_account_number`: Not a valid bank account number.
     *     - `invalid_bin`: Not a valid debit card BIN.
     *     - `invalid_card`: Not a valid card number.
     *     - `invalid_cvv`: Not a valid card security code.
     *     - `card_expired`: The card's expiration date has passed.
     *     - `card_type`: The card must be a debit or credit card.
     *     - `card_prepaid`: The card may not be prepaid.
     *     - `email_taken`: A user is already registered with this email address.
     *     - `email_other_account`: The email address belongs to another account.
     *     - `username_taken`: The username is taken.
     *     - `wrong_password`: The current password is wrong.
     *     - `password_too_short`: The password is too short.
     *     - `password_too_common`: The password is too common.
     *     - `password_too_similar`: The password is too similar to the account's details.
     *     - `password_entirely_numeric`: The password is entirely numeric.
     *     - `account_failed`: An account couldn't be created for these details.
     *     - `invalid_confirmation_key`: The email confirmation key is not valid.
     *     - `invalid_credentials`: The username (or email address) and password don't match.
     *     - `account_disabled`: The account is disabled.
     *     - `token_expired`: The token has expired.
     *     - `token_invalid`: The token can't be decoded or is not valid.
     *     - `token_blacklisted`: The token has been revoked.
     *     - `refresh_expired`: The token can no longer be refreshed.
     *     - `user_not_found`: No user matches.
     *     - `multiple_users`: More than one user matches.
     *     - `invalid_otp_format`: The passcode is not in the expected format.
     *     - `otp_length`: The passcode has the wrong number of characters for the lender.
     *     - `otp_expired`: The passcode has expired or was already used.
     *     - `otp_invalid`: The passcode is wrong.
     *     - `otp_required`: The offer requires one-time passcode verification first.
     *     - `must_agree`: The applicant must agree to the terms.
     *     - `need_amount`: A cart, a product, or an amount and purpose is needed.
     *     - `merchant_inactive`: The merchant is not active.
     *     - `foreign_product`: The product doesn't belong to the merchant's business.
     *     - `cart_total_range`: The cart's total is outside the allowed range.
     *     - `unknown_item`: No item with this id in the cart or order.
     *     - `offer_without_lead`: The offer was made for an order and can't be applied for.
     *     - `program_unavailable`: The merchant no longer offers the lender's financing.
     *     - `parts_required`: The lender needs the model and serial of each installed unit.
     *     - `lender_rejected`: The lender rejected the value; the message is the lender's.
     * @enum {string}
     */
    FieldErrorCode:
      | 'required'
      | 'null'
      | 'blank'
      | 'invalid'
      | 'invalid_choice'
      | 'max_length'
      | 'min_length'
      | 'max_items'
      | 'min_items'
      | 'max_value'
      | 'min_value'
      | 'max_digits'
      | 'max_decimal_places'
      | 'max_whole_digits'
      | 'not_a_list'
      | 'not_an_object'
      | 'invalid_email'
      | 'invalid_phone'
      | 'invalid_url'
      | 'invalid_ip'
      | 'invalid_timezone'
      | 'invalid_cursor'
      | 'invalid_reference'
      | 'one_of'
      | 'need_one_of'
      | 'future_date'
      | 'currency'
      | 'whole_dollars'
      | 'po_box'
      | 'under_18'
      | 'last_pay_date_future'
      | 'next_pay_date_past'
      | 'pay_date_order'
      | 'pay_dates_too_close'
      | 'pay_dates_too_far'
      | 'next_pay_date_too_far'
      | 'invalid_ssn'
      | 'invalid_zip'
      | 'invalid_routing_number'
      | 'invalid_account_number'
      | 'invalid_bin'
      | 'invalid_card'
      | 'invalid_cvv'
      | 'card_expired'
      | 'card_type'
      | 'card_prepaid'
      | 'email_taken'
      | 'email_other_account'
      | 'username_taken'
      | 'wrong_password'
      | 'password_too_short'
      | 'password_too_common'
      | 'password_too_similar'
      | 'password_entirely_numeric'
      | 'account_failed'
      | 'invalid_confirmation_key'
      | 'invalid_credentials'
      | 'account_disabled'
      | 'token_expired'
      | 'token_invalid'
      | 'token_blacklisted'
      | 'refresh_expired'
      | 'user_not_found'
      | 'multiple_users'
      | 'invalid_otp_format'
      | 'otp_length'
      | 'otp_expired'
      | 'otp_invalid'
      | 'otp_required'
      | 'must_agree'
      | 'need_amount'
      | 'merchant_inactive'
      | 'foreign_product'
      | 'cart_total_range'
      | 'unknown_item'
      | 'offer_without_lead'
      | 'program_unavailable'
      | 'parts_required'
      | 'lender_rejected';
    /**
     * ValidationErrors
     * @description Invalid input (400): field errors, keyed like the request.
     *
     *     Each key names an input field (of the body, or of the query for lists)
     *     and holds a list of `FieldError`s. A nested object's errors are a nested
     *     `ValidationErrors` under its field; a list's are a list with one entry
     *     per item, in order (`{}` for items without errors). Problems with the
     *     input as a whole are under `non_field_errors`.
     */
    ValidationErrors: {
      /** @description Errors that concern the input as a whole. */
      non_field_errors?: components['schemas']['FieldError'][];
    } & {
      [key: string]:
        | (components['schemas']['FieldError'] | components['schemas']['ValidationErrors'])[]
        | components['schemas']['ValidationErrors'];
    };
    /**
     * TokenCreate
     * @description A login with a username or email address and a password.
     */
    TokenCreate: {
      /**
       * Username
       * @description The user's username or email address.
       * @example ann@example.com
       */
      username: string;
      /**
       * Password
       * @description The user's password.
       */
      password: string;
    };
    /**
     * TokenInput
     * @description A JWT to refresh or check.
     */
    TokenInput: {
      /**
       * Token
       * @description A JWT.
       * @example eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
       */
      token: string;
    };
    /**
     * OTP
     * @description A one-time passcode request.
     */
    OTP: {
      /**
       * Id
       * Format: uuid
       * @description Passcode identifier, used to verify it.
       */
      id: string;
      /** @description Where the passcode is. */
      status: components['schemas']['OneTimePasscodeStatus'];
      /** @description How it was delivered. */
      channel: components['schemas']['OneTimePasscodeChannel'];
      /**
       * Date Created
       * Format: date-time
       * @description When it was sent.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When its status last changed.
       */
      date_updated: string;
    };
    /**
     * OneTimePasscodeChannel
     * @description How the passcode was delivered.
     *
     *     - `call`: Voice call.
     *     - `email`: Email.
     *     - `sms`: Text message.
     * @enum {string}
     */
    OneTimePasscodeChannel: 'call' | 'email' | 'sms';
    /**
     * OneTimePasscodeStatus
     * @description Where the passcode is in its lifecycle.
     *
     *     - `pending`: Sent and awaiting verification.
     *     - `correct`: Verified with the right code.
     *     - `incorrect`: The last code submitted was wrong.
     *     - `approved`: Verified; a token was issued.
     *     - `cancelled`: Cancelled by the provider.
     *     - `expired`: Not verified within 10 minutes; request a new passcode.
     * @enum {string}
     */
    OneTimePasscodeStatus:
      | 'pending'
      | 'correct'
      | 'incorrect'
      | 'approved'
      | 'cancelled'
      | 'expired';
    /**
     * OTPCreate
     * @description Where to send a passcode: exactly one of an email address or a phone.
     */
    OTPCreate: {
      /**
       * Email
       * @description Email address of an existing consumer account. The passcode is emailed to it.
       * @example ann@example.com
       */
      email?: string | null;
      /**
       * Phone
       * @description Phone number of an existing consumer account, in E.164 format. The passcode is sent by text message.
       * @example +15125550123
       */
      phone?: string | null;
    };
    /**
     * OTPToken
     * @description Credentials issued for a verified passcode.
     */
    OTPToken: {
      /**
       * Token
       * @description A JWT for the passcode's user. Send it as `Authorization: JWT <token>`.
       * @example eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
       */
      token: string;
    };
    /**
     * OTPVerify
     * @description The passcode the user received.
     */
    OTPVerify: {
      /**
       * Code
       * @description The 6-digit passcode.
       * @example 123456
       */
      code: string;
    };
    /**
     * AccountType
     * @description The kind of account. Business and ISO accounts act for merchants; consumers apply for financing.
     *
     *     - `business`: Business
     *     - `consumer`: Consumer
     *     - `iso`: Channel Partner
     * @enum {string}
     */
    AccountType: 'business' | 'consumer' | 'iso';
    /**
     * UserDetail
     * @description A user account.
     */
    UserDetail: {
      /**
       * Id
       * @description The user's identifier, which is their username.
       * @example ann
       */
      id: string;
      /**
       * Username
       * @description Login name.
       * @example ann
       */
      username: string;
      /**
       * Email
       * @description Primary email address.
       * @example ann@example.com
       */
      email: string;
      /**
       * First Name
       * @description Given name.
       * @example Ann
       */
      first_name: string;
      /**
       * Last Name
       * @description Family name.
       * @example Smith
       */
      last_name: string;
      /**
       * Date Joined
       * Format: date-time
       * @description When the account was created.
       */
      date_joined: string;
      settings: components['schemas']['UserSettings'];
    };
    /**
     * UserSettings
     * @description Account preferences.
     */
    UserSettings: {
      /**
       * @description The kind of account. Set by PayPossible; read-only.
       * @example business
       */
      account_type: components['schemas']['AccountType'] | null;
      /**
       * Language
       * @description Preferred language, as a language code.
       * @example en
       */
      language: string;
      /**
       * Timezone
       * @description Preferred time zone, as an IANA name.
       * @example America/Chicago
       */
      timezone: string;
    };
    /**
     * SettingsInput
     * @description Preferences to set. `account_type` is read-only and not accepted.
     */
    SettingsInput: {
      /**
       * Language
       * @description Preferred language code.
       * @example en
       */
      language?: ('en' | 'es') | null;
      /**
       * Timezone
       * @description Preferred time zone, as an IANA name. See `listTimezones`.
       * @example America/Chicago
       */
      timezone?: string | null;
    };
    /**
     * UserCreate
     * @description A new account.
     */
    UserCreate: {
      /**
       * Username
       * @description Login name. Generated from the name when omitted.
       * @example ann
       */
      username?: string | null;
      /**
       * Email
       * @description Email address. A confirmation email is sent to it.
       * @example ann@example.com
       */
      email: string;
      /**
       * First Name
       * @description Given name.
       * @example Ann
       */
      first_name: string;
      /**
       * Last Name
       * @description Family name.
       * @example Smith
       */
      last_name: string;
      /**
       * Password
       * @description Password, checked against the password rules (see `validatePassword`). Without one, the user logs in with one-time passcodes (`createOtp`) or sets a password with the website's "Forgot password" page; the API can't set a first password, because changing it requires `current_password`.
       */
      password?: string | null;
      /** @description Preferences. */
      settings?: components['schemas']['SettingsInput'] | null;
    };
    /**
     * UserReplace
     * @description The current user's details. `email`, `first_name` and `last_name` are
     *     required; omitted optional fields are left unchanged.
     */
    UserReplace: {
      /**
       * Username
       * @description Login name.
       * @example ann
       */
      username?: string | null;
      /**
       * Email
       * @description Email address.
       * @example ann@example.com
       */
      email: string;
      /**
       * First Name
       * @description Given name.
       * @example Ann
       */
      first_name: string;
      /**
       * Last Name
       * @description Family name.
       * @example Smith
       */
      last_name: string;
      /**
       * Password
       * @description New password. Requires `current_password`.
       */
      password?: string | null;
      /**
       * Current Password
       * @description The current password, required to change it.
       */
      current_password?: string | null;
    };
    /**
     * UserUpdate
     * @description Changes to the current user. Omitted fields are left unchanged.
     */
    UserUpdate: {
      /**
       * Username
       * @description Login name.
       * @example ann
       */
      username?: string | null;
      /**
       * Email
       * @description Email address.
       * @example ann@example.com
       */
      email?: string | null;
      /**
       * First Name
       * @description Given name.
       * @example Ann
       */
      first_name?: string | null;
      /**
       * Last Name
       * @description Family name.
       * @example Smith
       */
      last_name?: string | null;
      /**
       * Password
       * @description New password. Requires `current_password`.
       */
      password?: string | null;
      /**
       * Current Password
       * @description The current password, required to change it.
       */
      current_password?: string | null;
    };
    /**
     * SettingsReplace
     * @description All preferences. `account_type` is read-only and not accepted.
     */
    SettingsReplace: {
      /**
       * Language
       * @description Preferred language code.
       * @example en
       * @enum {string}
       */
      language: 'en' | 'es';
      /**
       * Timezone
       * @description Preferred time zone, as an IANA name. See `listTimezones`.
       * @example America/Chicago
       */
      timezone: string;
    };
    /**
     * Timezone
     * @description A time zone users can choose.
     */
    Timezone: {
      /**
       * Name
       * @description IANA name, the value to send.
       * @example America/Chicago
       */
      name: string;
      /**
       * Label
       * @description Display name.
       * @example America/Chicago
       */
      label: string;
    };
    /**
     * PasswordInput
     * @description A candidate password.
     */
    PasswordInput: {
      /**
       * Password
       * @description The password to check.
       */
      password: string;
    };
    /**
     * AddressType
     * @description What kind of place the address is, when known.
     *
     *     - `commercial`: A business address.
     *     - `residential`: A home address.
     *     - ``: Not determined.
     * @enum {string}
     */
    AddressType: 'commercial' | 'residential' | '';
    /**
     * USState
     * @description Two-letter US state or territory code.
     *
     *     - `AL`: Alabama
     *     - `AK`: Alaska
     *     - `AS`: American Somoa
     *     - `AZ`: Arizona
     *     - `AR`: Arkansas
     *     - `CA`: California
     *     - `CO`: Colorado
     *     - `CT`: Connecticut
     *     - `DE`: Delaware
     *     - `DC`: District Of Columbia
     *     - `FM`: Federated States of Micronesia
     *     - `FL`: Florida
     *     - `GA`: Georgia
     *     - `GU`: Guam
     *     - `HI`: Hawaii
     *     - `ID`: Idaho
     *     - `IL`: Illinois
     *     - `IN`: Indiana
     *     - `IA`: Iowa
     *     - `KS`: Kansas
     *     - `KY`: Kentucky
     *     - `LA`: Louisiana
     *     - `ME`: Maine
     *     - `MH`: Marshall Islands
     *     - `MD`: Maryland
     *     - `MA`: Massachusetts
     *     - `MI`: Michigan
     *     - `MN`: Minnesota
     *     - `MS`: Mississippi
     *     - `MO`: Missouri
     *     - `MT`: Montana
     *     - `NE`: Nebraska
     *     - `NV`: Nevada
     *     - `NH`: New Hampshire
     *     - `NJ`: New Jersey
     *     - `NM`: New Mexico
     *     - `NY`: New York
     *     - `NC`: North Carolina
     *     - `ND`: North Dakota
     *     - `MP`: Northern Mariana
     *     - `OH`: Ohio
     *     - `OK`: Oklahoma
     *     - `OR`: Oregon
     *     - `PW`: Palau
     *     - `PA`: Pennsylvania
     *     - `PR`: Puerto Rico
     *     - `RI`: Rhode Island
     *     - `SC`: South Carolina
     *     - `SD`: South Dakota
     *     - `TN`: Tennessee
     *     - `TX`: Texas
     *     - `AA`: U.S. Armed Forces – Americas
     *     - `AE`: U.S. Armed Forces – Europe
     *     - `AP`: U.S. Armed Forces – Pacific
     *     - `UT`: Utah
     *     - `VT`: Vermont
     *     - `VI`: Virgin Islands
     *     - `VA`: Virginia
     *     - `WA`: Washington
     *     - `WV`: West Virginia
     *     - `WI`: Wisconsin
     *     - `WY`: Wyoming
     * @enum {string}
     */
    USState:
      | 'AL'
      | 'AK'
      | 'AS'
      | 'AZ'
      | 'AR'
      | 'CA'
      | 'CO'
      | 'CT'
      | 'DE'
      | 'DC'
      | 'FM'
      | 'FL'
      | 'GA'
      | 'GU'
      | 'HI'
      | 'ID'
      | 'IL'
      | 'IN'
      | 'IA'
      | 'KS'
      | 'KY'
      | 'LA'
      | 'ME'
      | 'MH'
      | 'MD'
      | 'MA'
      | 'MI'
      | 'MN'
      | 'MS'
      | 'MO'
      | 'MT'
      | 'NE'
      | 'NV'
      | 'NH'
      | 'NJ'
      | 'NM'
      | 'NY'
      | 'NC'
      | 'ND'
      | 'MP'
      | 'OH'
      | 'OK'
      | 'OR'
      | 'PW'
      | 'PA'
      | 'PR'
      | 'RI'
      | 'SC'
      | 'SD'
      | 'TN'
      | 'TX'
      | 'AA'
      | 'AE'
      | 'AP'
      | 'UT'
      | 'VT'
      | 'VI'
      | 'VA'
      | 'WA'
      | 'WV'
      | 'WI'
      | 'WY';
    /**
     * Address
     * @description A postal address.
     */
    Address: {
      /**
       * Id
       * Format: uuid
       * @description Address identifier.
       */
      id: string;
      /** @description The user the address belongs to. */
      user: components['schemas']['UserSummary'];
      /** @description What kind of place it is. */
      type: components['schemas']['AddressType'] | null;
      /**
       * Street1
       * @description First line of the street address.
       */
      street1: string;
      /**
       * Street2
       * @description Second line: suite, apartment, etc.
       */
      street2: string | null;
      /**
       * City
       * @description City.
       */
      city: string;
      /** @description Two-letter state code. */
      state: components['schemas']['USState'];
      /**
       * Zip
       * @description ZIP code.
       */
      zip: string;
      /**
       * Primary
       * @description Whether this is the user's primary address.
       */
      primary: boolean;
      /**
       * Date Added
       * Format: date-time
       * @description When the address was added.
       */
      date_added: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When the address last changed.
       */
      date_updated: string;
    };
    /**
     * AddressPage
     * @description A page of Address results.
     */
    AddressPage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['Address'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * UserSummary
     * @description Another user, as shown on records they own.
     */
    UserSummary: {
      /**
       * Id
       * @description The user's username.
       * @example ann
       */
      id: string;
      /**
       * Username
       * @description Login name.
       * @example ann
       */
      username: string;
      /**
       * Email
       * @description Primary email address.
       * @example ann@example.com
       */
      email: string;
      /**
       * First Name
       * @description Given name.
       * @example Ann
       */
      first_name: string;
      /**
       * Last Name
       * @description Family name.
       * @example Smith
       */
      last_name: string;
    };
    /**
     * AddressCreate
     * @description A new address for the caller. It is normalised before it is saved.
     */
    AddressCreate: {
      /**
       * Street1
       * @description First line of the street address.
       * @example 123 Main St
       */
      street1: string;
      /**
       * Street2
       * @description Second line: suite, apartment, etc.
       * @example Apt 4
       */
      street2?: string | null;
      /**
       * City
       * @description City.
       * @example Austin
       */
      city: string;
      /**
       * @description Two-letter state code.
       * @example TX
       */
      state: components['schemas']['USState'];
      /**
       * Zip
       * @description ZIP code.
       * @example 78701
       */
      zip: string;
      /**
       * Primary
       * @description Make it the caller's primary address, replacing the current one.
       * @default false
       */
      primary?: boolean;
    };
    /**
     * PhoneNumberType
     * @description The kind of line, when known (looked up when the number is added).
     *
     *     - `landline`: Landline.
     *     - `mobile`: Mobile; can receive text messages.
     *     - `voip`: Internet phone service.
     *     - ``: Not determined.
     * @enum {string}
     */
    PhoneNumberType: 'landline' | 'mobile' | 'voip' | '';
    /**
     * Phone
     * @description A phone number.
     */
    Phone: {
      /**
       * Id
       * Format: uuid
       * @description Phone number identifier.
       */
      id: string;
      /** @description The user the number belongs to. */
      user: components['schemas']['UserSummary'];
      /**
       * Number
       * @description The number in E.164 format.
       */
      number: string;
      /** @description The kind of line. */
      type: components['schemas']['PhoneNumberType'] | null;
      /**
       * Verified
       * @description Whether the user has proved they own it.
       */
      verified: boolean;
      /**
       * Primary
       * @description Whether this is the user's primary number.
       */
      primary: boolean;
      /**
       * Date Added
       * Format: date-time
       * @description When the number was added.
       */
      date_added: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When the number last changed.
       */
      date_updated: string;
    };
    /**
     * PhonePage
     * @description A page of Phone results.
     */
    PhonePage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['Phone'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * PhoneCreate
     * @description A new phone number for the caller.
     */
    PhoneCreate: {
      /**
       * Number
       * @description The number, in E.164 or US national format.
       * @example +15125550123
       */
      number: string;
      /**
       * Primary
       * @description Make it the caller's primary number, replacing the current one.
       * @default false
       */
      primary?: boolean;
    };
    /**
     * PhoneNumberOutput
     * @description A valid phone number.
     */
    PhoneNumberOutput: {
      /**
       * Number
       * @description The number in E.164 format.
       * @example +15125550123
       */
      number: string;
    };
    /**
     * PhoneNumberInput
     * @description A phone number to check.
     */
    PhoneNumberInput: {
      /**
       * Number
       * @description The number, in E.164 or US national format.
       * @example (512) 555-0123
       */
      number: string;
    };
    /**
     * Email
     * @description An email address.
     */
    Email: {
      /**
       * Id
       * @description The address itself, which identifies it.
       */
      id: string;
      /** @description The user the address belongs to. */
      user: components['schemas']['UserSummary'];
      /**
       * Email
       * @description The email address.
       */
      email: string;
      /**
       * Verified
       * @description Whether the user has confirmed it.
       */
      verified: boolean;
      /**
       * Primary
       * @description Whether this is the user's primary address.
       */
      primary: boolean;
    };
    /**
     * EmailPage
     * @description A page of Email results.
     */
    EmailPage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['Email'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * EmailCreate
     * @description A new email address for the caller.
     */
    EmailCreate: {
      /**
       * Email
       * @description The email address.
       * @example ann@example.com
       */
      email: string;
    };
    /**
     * EmailInput
     * @description An email address to check.
     */
    EmailInput: {
      /**
       * Email
       * @description The email address.
       * @example ann@example.com
       */
      email: string;
    };
    /**
     * EmailConfirmationInput
     * @description A confirmation key from a confirmation email.
     */
    EmailConfirmationInput: {
      /**
       * Key
       * @description The key from the confirmation link.
       */
      key: string;
    };
    /**
     * BusinessType
     * @description The business's legal structure.
     *
     *     - `corporation`: Corporation
     *     - `llc`: LLC
     *     - `partnership`: Partnership
     *     - `soleProprietorship`: Sole Proprietorship
     * @enum {string}
     */
    BusinessType: 'corporation' | 'llc' | 'partnership' | 'soleProprietorship';
    /**
     * CustomerStatus
     * @description The business's payments verification status.
     *
     *     - `deactivated`: Deactivated
     *     - `document`: Needs Verification Document
     *     - `retry`: Retry Verification
     *     - `suspended`: Suspended
     *     - `unverified`: Unverified
     *     - `verified`: Verified
     * @enum {string}
     */
    CustomerStatus: 'deactivated' | 'document' | 'retry' | 'suspended' | 'unverified' | 'verified';
    /**
     * Business
     * @description A business: the company that owns merchants and receives payments.
     */
    Business: {
      /**
       * Id
       * Format: uuid
       * @description Business identifier.
       */
      id: string;
      /**
       * Name
       * @description Legal name.
       */
      name: string;
      /**
       * Dba
       * @description "Doing business as" name; blank if the same.
       */
      dba: string;
      /** @description Legal structure. */
      type: components['schemas']['BusinessType'];
      /** @description Payments verification status; null if not set up. */
      status: components['schemas']['CustomerStatus'] | null;
      /** @description Industry classification. */
      classification: components['schemas']['ClassificationRef'] | null;
      /** @description Postal address. */
      address: components['schemas']['ContactAddress'] | null;
      /** @description Phone number. */
      phone: components['schemas']['ContactPhone'] | null;
      /** @description Email address. */
      email: components['schemas']['ContactEmail'] | null;
      /**
       * Website
       * @description Website.
       */
      website: string | null;
      /**
       * Ein
       * @description Employer Identification Number; blank for sole proprietors.
       */
      ein: string;
      /**
       * Facilitator Fee
       * @description Percentage of each transaction PayPossible collects.
       */
      facilitator_fee: string;
      /**
       * Auto Sweep
       * @description Whether funds are swept to the bank automatically.
       */
      auto_sweep: boolean;
      /**
       * Fee Passthrough
       * @description Whether the facilitator fee is passed to customers.
       */
      fee_passthrough: boolean;
      /**
       * Allow Refunds
       * @description Whether orders may be refunded.
       */
      allow_refunds: boolean;
      /**
       * Refund Period
       * @description Days after payment during which refunds are allowed.
       */
      refund_period: number;
      /**
       * Channel Partner
       * @description Username of the business's channel partner (ISO), if any.
       */
      channel_partner: string | null;
      /**
       * Date Created
       * Format: date-time
       * @description When the business was created.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When the business last changed.
       */
      date_updated: string;
    };
    /**
     * BusinessPage
     * @description A page of Business results.
     */
    BusinessPage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['Business'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * ClassificationRef
     * @description An industry classification.
     */
    ClassificationRef: {
      /**
       * Id
       * Format: uuid
       * @description Classification identifier.
       */
      id: string;
      /**
       * Name
       * @description "Category - Subcategory".
       */
      name: string;
    };
    /**
     * ContactAddress
     * @description A business or merchant's postal address.
     */
    ContactAddress: {
      /**
       * Id
       * Format: uuid
       * @description Address identifier.
       */
      id: string;
      /**
       * Street1
       * @description First line of the street address.
       */
      street1: string;
      /**
       * Street2
       * @description Second line: suite, etc.
       */
      street2: string | null;
      /**
       * City
       * @description City.
       */
      city: string;
      /** @description Two-letter state code. */
      state: components['schemas']['USState'];
      /**
       * Zip
       * @description ZIP code.
       */
      zip: string;
    };
    /**
     * ContactEmail
     * @description A business or merchant's email address.
     */
    ContactEmail: {
      /**
       * Email
       * @description The email address.
       */
      email: string;
      /**
       * Verified
       * @description Whether it has been confirmed.
       */
      verified: boolean;
    };
    /**
     * ContactPhone
     * @description A business or merchant's phone number.
     */
    ContactPhone: {
      /**
       * Id
       * Format: uuid
       * @description Phone number identifier.
       */
      id: string;
      /**
       * Number
       * @description The number in E.164 format.
       */
      number: string;
      /** @description The kind of line. */
      type: components['schemas']['PhoneNumberType'] | null;
    };
    /**
     * BusinessUser
     * @description A member of a business.
     */
    BusinessUser: {
      /** @description The member. */
      user: components['schemas']['UserSummary'];
      /**
       * Is Admin
       * @description Whether they administer the business.
       */
      is_admin: boolean;
      /**
       * Is Owner
       * @description Whether they own the business account.
       */
      is_owner: boolean;
    };
    /**
     * BusinessUserPage
     * @description A page of BusinessUser results.
     */
    BusinessUserPage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['BusinessUser'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * LoanPurpose
     * @description What financing is for.
     *
     *     - `auto`: Auto
     *     - `baby`: Baby
     *     - `boat`: Boat
     *     - `business`: Business
     *     - `debt_consolidation`: Debt Consolidation
     *     - `green`: Green Loan
     *     - `home_improvement`: Home Improvement
     *     - `household_expenses`: Household Expenses
     *     - `large_purchases`: Large Purchase
     *     - `medical_dental`: Medical / Dental
     *     - `moving_relocation`: Moving / Relocation
     *     - `student_loan`: Student Loan
     *     - `taxes`: Taxes
     *     - `vacation`: Vacation
     *     - `wedding`: Wedding/ Special Occasion
     *     - `other`: Other
     * @enum {string}
     */
    LoanPurpose:
      | 'auto'
      | 'baby'
      | 'boat'
      | 'business'
      | 'debt_consolidation'
      | 'green'
      | 'home_improvement'
      | 'household_expenses'
      | 'large_purchases'
      | 'medical_dental'
      | 'moving_relocation'
      | 'student_loan'
      | 'taxes'
      | 'vacation'
      | 'wedding'
      | 'other';
    /**
     * Merchant
     * @description A merchant: a storefront of a business, where customers apply.
     */
    Merchant: {
      /**
       * Id
       * Format: uuid
       * @description Merchant identifier.
       */
      id: string;
      /**
       * Business Id
       * Format: uuid
       * @description The business the merchant belongs to.
       */
      business_id: string;
      /**
       * Name
       * @description Name.
       */
      name: string;
      /**
       * Code
       * @description Public code used in application links and widgets.
       */
      code: string;
      /** @description Industry classification. */
      classification: components['schemas']['ClassificationRef'] | null;
      /** @description Postal address. */
      address: components['schemas']['ContactAddress'] | null;
      /** @description Phone number. */
      phone: components['schemas']['ContactPhone'] | null;
      /** @description Email address. */
      email: components['schemas']['ContactEmail'] | null;
      /** @description Default purpose of financing. */
      loan_type: components['schemas']['LoanPurpose'];
      /**
       * Selectable Loan Type
       * @description Whether applicants may choose the financing purpose.
       */
      selectable_loan_type: boolean;
      /**
       * Selectable Product
       * @description Whether applicants may choose a product.
       */
      selectable_product: boolean;
      /**
       * Date Created
       * Format: date-time
       * @description When the merchant was created.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When the merchant last changed.
       */
      date_updated: string;
    };
    /**
     * MerchantPage
     * @description A page of Merchant results.
     */
    MerchantPage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['Merchant'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * BusinessRef
     * @description A business, by name.
     */
    BusinessRef: {
      /**
       * Id
       * Format: uuid
       * @description Business identifier.
       */
      id: string;
      /**
       * Name
       * @description Legal name.
       */
      name: string;
    };
    /**
     * MerchantSearchResult
     * @description A merchant's public profile and application requirements.
     */
    MerchantSearchResult: {
      /**
       * Id
       * Format: uuid
       * @description Merchant identifier.
       */
      id: string;
      /** @description The merchant's business. */
      business: components['schemas']['BusinessRef'];
      /**
       * Name
       * @description Name.
       */
      name: string;
      /**
       * Code
       * @description Public code.
       */
      code: string;
      /** @description Postal address. */
      address: components['schemas']['ContactAddress'] | null;
      /** @description Phone number. */
      phone: components['schemas']['ContactPhone'] | null;
      /** @description Email address. */
      email: components['schemas']['ContactEmail'] | null;
      /** @description Default purpose of financing. */
      loan_type: components['schemas']['LoanPurpose'];
      /**
       * Selectable Loan Type
       * @description Whether applicants may choose the financing purpose.
       */
      selectable_loan_type: boolean;
      /**
       * Selectable Product
       * @description Whether applicants may choose a product.
       */
      selectable_product: boolean;
      /**
       * Ping Fields
       * @description The application fields the merchant's lenders need to pre-qualify an applicant: field name → `true` if required, or a nested object for grouped fields (e.g. `personal`). Empty if the merchant has no active lending programs.
       */
      ping_fields: Record<string, unknown>;
      /**
       * Apply Fields
       * @description The fields needed to apply for an offer, in the same form as `ping_fields`.
       */
      apply_fields: Record<string, unknown>;
    };
    /**
     * AsLowAsOutput
     * @description A payment estimate.
     */
    AsLowAsOutput: {
      /**
       * Html
       * @description HTML snippet showing the lowest estimated monthly payment.
       */
      html: string;
    };
    /**
     * AsLowAsInput
     * @description An amount to estimate payments for.
     */
    AsLowAsInput: {
      /**
       * Amount
       * @description Purchase amount.
       */
      amount:
        | {
            amount: string | number;
            /** @enum {string} */
            currency?: 'USD';
          }
        | number
        | string;
      /**
       * Financing Url
       * @description Where the estimate's "apply" link should point, if not the default.
       * @example https://shop.example.com/financing
       */
      financing_url?: string | null;
    };
    /**
     * Classification
     * @description An industry classification, for business verification.
     */
    Classification: {
      /**
       * Id
       * Format: uuid
       * @description Classification identifier.
       */
      id: string;
      /**
       * Name
       * @description "Category - Subcategory".
       */
      name: string;
      /**
       * Parent Id
       * Format: uuid
       * @description The category's identifier.
       */
      parent_id: string;
    };
    /**
     * ClassificationPage
     * @description A page of Classification results.
     */
    ClassificationPage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['Classification'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * FundingSourceBankAccountType
     * @description The kind of bank account.
     *
     *     - `checking`: Checking
     *     - `savings`: Savings
     * @enum {string}
     */
    FundingSourceBankAccountType: 'checking' | 'savings';
    /**
     * FundingSourceStatus
     * @description Whether the bank account has been verified.
     *
     *     - `unverified`: Not yet verified; can't send funds.
     *     - `verified`: Verified.
     * @enum {string}
     */
    FundingSourceStatus: 'unverified' | 'verified';
    /**
     * FundingSourceType
     * @description The kind of funding source.
     *
     *     - `bank`: Bank Account
     *     - `balance`: PayPossible Balance
     *     - `virtual`: Virtual Account
     * @enum {string}
     */
    FundingSourceType: 'bank' | 'balance' | 'virtual';
    /**
     * Source
     * @description A bank account funds are paid into or out of. Account and routing
     *     numbers are never returned.
     */
    Source: {
      /**
       * Id
       * Format: uuid
       * @description Funding source identifier.
       */
      id: string;
      /** @description Verification status. */
      status: components['schemas']['FundingSourceStatus'];
      /** @description The kind of funding source. */
      type: components['schemas']['FundingSourceType'];
      /** @description Checking or savings. */
      bank_account_type: components['schemas']['FundingSourceBankAccountType'] | null;
      /**
       * Name
       * @description Account nickname.
       */
      name: string;
      /**
       * Bank Name
       * @description The bank's name.
       */
      bank_name: string;
      /**
       * Date Created
       * Format: date-time
       * @description When the source was added.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When the source last changed.
       */
      date_updated: string;
    };
    /**
     * SourcePage
     * @description A page of Source results.
     */
    SourcePage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['Source'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * TransferStatus
     * @description Where the transfer is.
     *
     *     - `cancelled`: Cancelled before it completed.
     *     - `failed`: Failed; the funds didn't move.
     *     - `pending`: Submitted and in progress.
     *     - `processed`: Completed.
     *     - `reclaimed`: Returned after completing.
     * @enum {string}
     */
    TransferStatus: 'cancelled' | 'failed' | 'pending' | 'processed' | 'reclaimed';
    /**
     * Money
     * @description An amount of money.
     * @example {
     *       "amount": "125.50",
     *       "currency": "USD"
     *     }
     */
    Money: {
      /**
       * Amount
       * @description Decimal string with 2 places.
       * @example 125.50
       */
      amount: string;
      /**
       * Currency
       * @description ISO 4217 currency code; always USD.
       * @constant
       */
      currency: 'USD';
    };
    /**
     * Transfer
     * @description A movement of funds between PayPossible, businesses and customers.
     */
    Transfer: {
      /**
       * Id
       * Format: uuid
       * @description Transfer identifier.
       */
      id: string;
      /** @description Where the transfer is. */
      status: components['schemas']['TransferStatus'];
      /**
       * Amount
       * @description Amount transferred.
       */
      amount: components['schemas']['Money'];
      /**
       * Source
       * @description Where the funds come from, for display.
       */
      source: string | null;
      /**
       * Destination
       * @description Where the funds go, for display.
       */
      destination: string | null;
      /**
       * Source Id
       * @description The funding source the funds come from, if a bank account.
       */
      source_id: string | null;
      /**
       * Destination Id
       * @description The funding source the funds go to, if a bank account.
       */
      destination_id: string | null;
      /**
       * Parent Id
       * @description The transfer this one is part of (e.g. a fee), if any.
       */
      parent_id: string | null;
      /**
       * Order Id
       * @description The order the transfer pays, if any.
       */
      order_id: string | null;
      /**
       * Date Created
       * Format: date-time
       * @description When the transfer was created.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When the transfer last changed.
       */
      date_updated: string;
    };
    /**
     * TransferPage
     * @description A page of Transfer results.
     */
    TransferPage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['Transfer'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * Product
     * @description A product or service customers can finance.
     */
    Product: {
      /**
       * Id
       * Format: uuid
       * @description Product identifier.
       */
      id: string;
      /**
       * Business Id
       * Format: uuid
       * @description The business selling it.
       */
      business_id: string;
      /**
       * Merchant Id
       * @description The merchant selling it, if only one does.
       */
      merchant_id: string | null;
      /**
       * Category Id
       * @description Its category, if any.
       */
      category_id: string | null;
      /**
       * Code
       * @description Code, unique within the business.
       */
      code: string | null;
      /**
       * Description
       * @description What it is.
       */
      description: string;
      /** @description Purpose of financing it. */
      purpose: components['schemas']['LoanPurpose'];
      /**
       * Quantity
       * @description Units included.
       */
      quantity: number;
      /**
       * Price
       * @description Price per unit.
       */
      price: components['schemas']['Money'];
      /**
       * Amount
       * @description `price` × `quantity`.
       */
      amount: components['schemas']['Money'];
      /**
       * Brand
       * @description Brand.
       */
      brand: string | null;
      /**
       * Sku
       * @description Stock keeping unit.
       */
      sku: string | null;
      /**
       * Upc
       * @description Universal product code.
       */
      upc: string | null;
      /**
       * Sort Order
       * @description Position in the business's catalog.
       */
      sort_order: number;
      /**
       * Date Created
       * Format: date-time
       * @description When the product was added.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When the product last changed.
       */
      date_updated: string;
    };
    /**
     * ProductPage
     * @description A page of Product results.
     */
    ProductPage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['Product'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * Category
     * @description A group of products in a business's catalog.
     */
    Category: {
      /**
       * Id
       * Format: uuid
       * @description Category identifier.
       */
      id: string;
      /**
       * Business Id
       * Format: uuid
       * @description The business the category belongs to.
       */
      business_id: string;
      /**
       * Name
       * @description Name.
       */
      name: string;
      /**
       * Product Count
       * @description Number of active products in it.
       */
      product_count: number;
      /**
       * Sort Order
       * @description Position in the business's catalog.
       */
      sort_order: number;
      /**
       * Date Created
       * Format: date-time
       * @description When the category was added.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When the category last changed.
       */
      date_updated: string;
    };
    /**
     * CategoryPage
     * @description A page of Category results.
     */
    CategoryPage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['Category'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * Cart
     * @description Goods to be financed.
     */
    Cart: {
      /**
       * Id
       * Format: uuid
       * @description Cart identifier. Anyone holding it can use the cart until a lead does.
       */
      id: string;
      /**
       * Purchase Order
       * @description The store's purchase order number.
       */
      purchase_order: string | null;
      /**
       * Reference Id
       * @description The store's reference.
       */
      reference_id: string | null;
      /**
       * Tax
       * @description Tax.
       */
      tax: components['schemas']['Money'];
      /**
       * Shipping
       * @description Shipping.
       */
      shipping: components['schemas']['Money'];
      /**
       * Discount
       * @description Discount.
       */
      discount: components['schemas']['Money'];
      /**
       * Subtotal
       * @description Sum of the items' amounts.
       */
      subtotal: components['schemas']['Money'];
      /**
       * Total
       * @description `subtotal` + `tax` + `shipping` − `discount`.
       */
      total: components['schemas']['Money'];
      /**
       * Items
       * @description The items.
       */
      items: components['schemas']['CartItem'][];
      /**
       * Date Created
       * Format: date-time
       * @description When the cart was created.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
    };
    /**
     * CartItem
     * @description A line in a cart.
     */
    CartItem: {
      /**
       * Id
       * Format: uuid
       * @description Item identifier.
       */
      id: string;
      /**
       * Reference Id
       * @description The store's reference.
       */
      reference_id: string | null;
      /**
       * Description
       * @description What it is.
       */
      description: string;
      /**
       * Quantity
       * @description How many.
       */
      quantity: number;
      /**
       * Price
       * @description Price per unit.
       */
      price: components['schemas']['Money'];
      /**
       * Amount
       * @description `price` × `quantity`.
       */
      amount: components['schemas']['Money'];
      /**
       * Brand
       * @description Brand.
       */
      brand: string | null;
      /** @description New, refurbished or used. */
      condition: components['schemas']['CartItemCondition'];
      /**
       * Sku
       * @description Stock keeping unit.
       */
      sku: string | null;
      /**
       * Date Created
       * Format: date-time
       * @description When the item was added.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
    };
    /**
     * CartItemCondition
     * @description Condition of a cart item.
     *
     *     - `new`: New
     *     - `refurbished`: Refurbished
     *     - `used`: Used
     * @enum {string}
     */
    CartItemCondition: 'new' | 'refurbished' | 'used';
    /**
     * CartCreate
     * @description A new cart. Amounts default to 0.00.
     */
    CartCreate: {
      /**
       * Purchase Order
       * @description The store's purchase order number.
       */
      purchase_order?: string | null;
      /**
       * Reference Id
       * @description The store's reference.
       */
      reference_id?: string | null;
      /**
       * Tax
       * @description Tax; not negative.
       */
      tax?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Shipping
       * @description Shipping; not negative.
       */
      shipping?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Discount
       * @description Discount; not negative.
       */
      discount?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Items
       * @description The items; at least one.
       */
      items: components['schemas']['CartItemInput'][];
    };
    /**
     * CartItemInput
     * @description A cart line. With `id`, the existing item is updated; without, one is added.
     */
    CartItemInput: {
      /**
       * Id
       * @description When updating: an existing item's `id`, to change that item; omit it for a new item. Ignored when creating. New items get their `id` in the response.
       */
      id?: string | null;
      /**
       * Reference Id
       * @description Your reference for the item.
       */
      reference_id?: string | null;
      /**
       * Description
       * @description What it is.
       * @example Sofa
       */
      description: string;
      /**
       * Quantity
       * @description How many; at least 1.
       * @example 1
       */
      quantity: number;
      /**
       * Price
       * @description Price per unit; more than 0.00.
       */
      price:
        | {
            amount: string | number;
            /** @enum {string} */
            currency?: 'USD';
          }
        | number
        | string;
      /**
       * Brand
       * @description Brand.
       */
      brand?: string | null;
      /**
       * Sku
       * @description Stock keeping unit.
       */
      sku?: string | null;
      /**
       * @description New (default), refurbished or used.
       * @default new
       */
      condition?: components['schemas']['CartItemCondition'];
    };
    /**
     * CartReplace
     * @description A cart's new contents. Omitted amounts are reset to 0.00 and omitted
     *     references cleared.
     */
    CartReplace: {
      /**
       * Purchase Order
       * @description The store's purchase order number.
       */
      purchase_order?: string | null;
      /**
       * Reference Id
       * @description The store's reference.
       */
      reference_id?: string | null;
      /**
       * Tax
       * @description Tax; not negative.
       */
      tax?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Shipping
       * @description Shipping; not negative.
       */
      shipping?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Discount
       * @description Discount; not negative.
       */
      discount?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Items
       * @description The items; at least one.
       */
      items: components['schemas']['CartItemInput'][];
    };
    /**
     * CartUpdate
     * @description Changes to a cart. Omitted fields are left unchanged.
     */
    CartUpdate: {
      /**
       * Purchase Order
       * @description The store's purchase order number.
       */
      purchase_order?: string | null;
      /**
       * Reference Id
       * @description The store's reference.
       */
      reference_id?: string | null;
      /**
       * Tax
       * @description Tax; not negative.
       */
      tax?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Shipping
       * @description Shipping; not negative.
       */
      shipping?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Discount
       * @description Discount; not negative.
       */
      discount?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Items
       * @description The cart's complete list of items: items with an `id` are updated, items without are added and items left out are removed. Omit it to keep the items as they are.
       */
      items?: components['schemas']['CartItemInput'][] | null;
    };
    /**
     * BankAccount
     * @description The applicant's bank account. Some callers only get the last 4
     *     digits of the account number.
     */
    BankAccount: {
      /**
       * Routing Number
       * @description ABA routing number.
       */
      routing_number: string | null;
      /**
       * Account Number
       * @description The account number: in full for the applicant, staff, superusers and admins of the merchant's business (and an anonymous caller in the createLead response); masked to its last 4 digits for other callers, e.g. "****6789".
       */
      account_number: string | null;
      /** @description Checking or savings. */
      account_type: components['schemas']['BankAccountType'] | null;
      /**
       * Bank Name
       * @description The bank's name.
       */
      bank_name: string | null;
      /**
       * Account Length
       * @description Months the account has been open.
       */
      account_length: number | null;
      /** @description How they'd repay. */
      payment_method: components['schemas']['PaymentMethod'] | null;
      /**
       * Debit Bin
       * @description First digits of the debit card.
       */
      debit_bin: string | null;
    };
    /**
     * BankAccountType
     * @description Kind of bank account.
     *
     *     - `checking`: Checking
     *     - `savings`: Savings
     * @enum {string}
     */
    BankAccountType: 'checking' | 'savings';
    /**
     * CreditScore
     * @description The applicant's self-reported credit score band.
     *
     *     - `excellent`: Excellent (720+)
     *     - `good`: Good (660-719)
     *     - `fair`: Fair (600-659)
     *     - `poor`: Poor (<600)
     * @enum {string}
     */
    CreditScore: 'excellent' | 'good' | 'fair' | 'poor';
    /**
     * EducationLevel
     * @description Highest education completed.
     *
     *     - `high_school`: High School Diploma
     *     - `associate`: Associate's Degree
     *     - `bachelors`: Bachelor's Degree
     *     - `masters`: Master's Degree
     *     - `other_grad_degree`: Other Grad Degree
     *     - `other`: Other
     * @enum {string}
     */
    EducationLevel:
      | 'high_school'
      | 'associate'
      | 'bachelors'
      | 'masters'
      | 'other_grad_degree'
      | 'other';
    /**
     * Employment
     * @description The applicant's employment.
     */
    Employment: {
      /** @description Employment status. */
      status: components['schemas']['EmploymentStatus'] | null;
      /**
       * Job Title
       * @description Job title.
       */
      job_title: string | null;
      /**
       * Hire Date
       * @description When they started.
       */
      hire_date: string | null;
      /**
       * Employer Name
       * @description Employer.
       */
      employer_name: string | null;
      /**
       * Employer Street
       * @description Employer's street address.
       */
      employer_street: string | null;
      /**
       * Employer City
       * @description Employer's city.
       */
      employer_city: string | null;
      /**
       * Employer State
       * @description Employer's state.
       */
      employer_state: string | null;
      /**
       * Employer Zip
       * @description Employer's ZIP code.
       */
      employer_zip: string | null;
      /**
       * Employer Phone
       * @description Employer's phone, E.164.
       */
      employer_phone: string | null;
    };
    /**
     * EmploymentStatus
     * @description Employment status.
     *
     *     - `employed`: Employed
     *     - `military`: Military
     *     - `not_employed`: Not Employed
     *     - `retired`: Retired
     *     - `self_employed`: Self-Employed
     *     - `other`: Other
     * @enum {string}
     */
    EmploymentStatus:
      | 'employed'
      | 'military'
      | 'not_employed'
      | 'retired'
      | 'self_employed'
      | 'other';
    /**
     * Income
     * @description The applicant's income, in whole US dollars.
     */
    Income: {
      /**
       * Annual Income
       * @description Gross annual income.
       */
      annual_income: components['schemas']['Money'] | null;
      /**
       * Net Monthly Income
       * @description Net monthly income.
       */
      net_monthly_income: components['schemas']['Money'] | null;
      /** @description Main source of income. */
      income_type: components['schemas']['IncomeType'] | null;
      /** @description Pay frequency. */
      payroll_frequency: components['schemas']['PayrollFrequency'] | null;
      /** @description How they are paid. */
      payroll_type: components['schemas']['PayrollType'] | null;
      /**
       * Last Pay Date
       * @description Most recent payday.
       */
      last_pay_date: string | null;
      /**
       * Next Pay Date
       * @description Next payday.
       */
      next_pay_date: string | null;
      /**
       * Monthly Household Expense
       * @description Monthly household expenses.
       */
      monthly_household_expense: number | null;
    };
    /**
     * IncomeType
     * @description Main source of income.
     *
     *     - `Employment`: Employment
     *     - `SelfEmployed`: Self-Employed
     *     - `OtherNonTaxableIncome`: Other Non-Taxable Income
     * @enum {string}
     */
    IncomeType: 'Employment' | 'SelfEmployed' | 'OtherNonTaxableIncome';
    /**
     * LeadActions
     * @description What the caller may do with the lead now.
     */
    LeadActions: {
      /**
       * Copy
       * @description Start a new application from this one.
       */
      copy: boolean;
      /**
       * Ping
       * @description Ask lenders for offers.
       */
      ping: boolean;
      /**
       * Reapply
       * @description Apply again with updated details.
       */
      reapply: boolean;
      /**
       * Update
       * @description Change the application.
       */
      update: boolean;
      /**
       * Validate
       * @description Check the application is complete enough to ping.
       */
      validate: boolean;
    };
    /**
     * LeadAddress
     * @description The applicant's home address.
     */
    LeadAddress: {
      /**
       * Street1
       * @description First line of the street address.
       */
      street1: string | null;
      /**
       * Street2
       * @description Second line.
       */
      street2: string | null;
      /**
       * City
       * @description City.
       */
      city: string | null;
      /**
       * State
       * @description Two-letter state code.
       */
      state: string | null;
      /**
       * Zip
       * @description ZIP code.
       */
      zip: string | null;
      /**
       * Address Length
       * @description Months at this address.
       */
      address_length: number | null;
      /** @description Kind of residence. */
      type: components['schemas']['ResidenceType'] | null;
      /** @description Owned or rented. */
      status: components['schemas']['ResidenceStatus'] | null;
    };
    /**
     * LeadChannel
     * @description E-commerce platform the application came from.
     *
     *     - `bigcommerce`: BigCommerce
     *     - `magento2`: Magento 2
     *     - `shopify`: Shopify
     *     - `snipcart`: SnipCart
     *     - `woocommerce`: WooCommerce
     * @enum {string}
     */
    LeadChannel: 'bigcommerce' | 'magento2' | 'shopify' | 'snipcart' | 'woocommerce';
    /**
     * LeadDetail
     * @description An application for financing, with the applicant's details.
     */
    LeadDetail: {
      /**
       * Id
       * Format: uuid
       * @description Lead identifier.
       */
      id: string;
      /**
       * Code
       * @description Short reference code.
       */
      code: string | null;
      /** @description Where the application is. */
      status: components['schemas']['LeadStatus'];
      /**
       * Amount
       * @description Amount requested (whole dollars).
       */
      amount: components['schemas']['Money'] | null;
      /** @description What the financing is for. */
      purpose: components['schemas']['LoanPurpose'] | null;
      /** @description Self-reported credit band. */
      credit_score: components['schemas']['CreditScore'] | null;
      /** @description E-commerce platform, if any. */
      channel: components['schemas']['LeadChannel'] | null;
      /**
       * Is Shopify
       * @description Whether it came from Shopify checkout.
       */
      is_shopify: boolean;
      /**
       * Merchant Id
       * @description The merchant applied at.
       */
      merchant_id: string | null;
      /**
       * Cart Id
       * @description The cart being financed, if any.
       */
      cart_id: string | null;
      /**
       * Product Id
       * @description The product being financed, if any.
       */
      product_id: string | null;
      /** @description The applicant's account. */
      customer: components['schemas']['UserSummary'] | null;
      /**
       * Max Offer Amount
       * @description Largest amount offered so far (whole dollars).
       */
      max_offer_amount: components['schemas']['Money'] | null;
      /**
       * Date Created
       * Format: date-time
       * @description When the application was created.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
      /**
       * Date Pinged
       * @description When lenders were last asked.
       */
      date_pinged: string | null;
      /** @description The applicant. */
      personal: components['schemas']['Personal'] | null;
      /** @description Home address. */
      address: components['schemas']['LeadAddress'] | null;
      /** @description Employment. */
      employment: components['schemas']['Employment'] | null;
      /** @description Income. */
      income: components['schemas']['Income'] | null;
      /** @description Mortgage. */
      mortgage: components['schemas']['Mortgage'] | null;
      /** @description Bank account. */
      bank_account: components['schemas']['BankAccount'] | null;
      /**
       * Agree
       * @description Whether the applicant agreed to PayPossible's terms.
       */
      agree: boolean | null;
      /**
       * Entry Point
       * @description Where the application started.
       */
      entry_point: string | null;
      /**
       * Callback Url
       * @description URL that receives the `statusChanged` webhook when the lead, or one of its loans or orders, changes status.
       */
      callback_url: string | null;
      /**
       * Cancel Url
       * @description Where to send an applicant who cancels.
       */
      cancel_url: string | null;
      /**
       * Redirect Url
       * @description Where to send the applicant when done.
       */
      redirect_url: string | null;
      /** @description What the caller may do now. */
      actions: components['schemas']['LeadActions'];
      /**
       * Token
       * @description A login token (JWT) for the applicant, while the lead is pending and the applicant is a consumer: given to staff and admins of the merchant's business, so they can send the applicant a pre-authenticated link, and to an anonymous caller in the createLead response. Null otherwise.
       */
      token: string | null;
      /**
       * App Url
       * @description Link to the application, including `token` when one is given.
       */
      app_url: string | null;
    };
    /**
     * LeadStatus
     * @description Where the application is.
     *
     *     - `initial`: Initial
     *     - `pending`: Pending
     *     - `processing`: Processing
     *     - `approved`: Offers
     *     - `declined`: No Offers
     *     - `selected_offer`: Selected Offer
     *     - `started_application`: Started Application
     *     - `expired`: Expired
     *     Transitions (action: from → to):
     *
     *     - `copy`: `*` → `pending`
     *     - `override_decline`: `declined` → `approved`
     *     - `ping`: `pending` → `processing`
     *     - `reapply`: `*` → `pending`
     * @enum {string}
     */
    LeadStatus:
      | 'initial'
      | 'pending'
      | 'processing'
      | 'approved'
      | 'declined'
      | 'selected_offer'
      | 'started_application'
      | 'expired';
    /**
     * Mortgage
     * @description The applicant's mortgage, if any.
     */
    Mortgage: {
      /**
       * Lender Name
       * @description Mortgage lender.
       */
      lender_name: string | null;
      /**
       * Mortgage Payment
       * @description Monthly rent or mortgage payment.
       */
      mortgage_payment: components['schemas']['Money'] | null;
      /**
       * Has Fha Loan
       * @description Whether it is an FHA loan.
       */
      has_fha_loan: boolean | null;
      /**
       * Current With Loan
       * @description Whether payments are current.
       */
      current_with_loan: boolean | null;
    };
    /**
     * PaymentMethod
     * @description How the applicant would repay.
     *
     *     - `ach`: ACH
     *     - `check`: Certified Check
     * @enum {string}
     */
    PaymentMethod: 'ach' | 'check';
    /**
     * PayrollFrequency
     * @description How often the applicant is paid.
     *
     *     - `weekly`: Weekly
     *     - `biweekly`: Bi-Weekly
     *     - `twice_monthly`: Twice Monthly
     *     - `monthly`: Monthly
     *     - `other`: Other
     * @enum {string}
     */
    PayrollFrequency: 'weekly' | 'biweekly' | 'twice_monthly' | 'monthly' | 'other';
    /**
     * PayrollType
     * @description How the applicant is paid.
     *
     *     - `direct_deposit`: Direct Deposit
     *     - `check`: Paper Check
     *     - `cash`: Cash
     * @enum {string}
     */
    PayrollType: 'direct_deposit' | 'check' | 'cash';
    /**
     * Personal
     * @description The applicant. `ssn` is only given to some callers; `has_ssn` says
     *     whether one was given.
     */
    Personal: {
      /**
       * First Name
       * @description Given name.
       */
      first_name: string | null;
      /**
       * Last Name
       * @description Family name.
       */
      last_name: string | null;
      /**
       * Email
       * @description Email address.
       */
      email: string | null;
      /**
       * Phone
       * @description Phone number, E.164.
       */
      phone: string | null;
      /**
       * Dob
       * @description Date of birth.
       */
      dob: string | null;
      /**
       * Ssn
       * @description Social Security number, 9 digits. Only for the applicant, staff, superusers and admins of the merchant's business (and an anonymous caller in the createLead response); null for other callers, who can use `has_ssn`.
       */
      ssn: string | null;
      /**
       * Has Ssn
       * @description Whether a Social Security number was given.
       */
      has_ssn: boolean;
      /**
       * Driver License
       * @description Driver's license number.
       */
      driver_license: string | null;
      /**
       * License State
       * @description State that issued the license.
       */
      license_state: string | null;
      /**
       * Active Military
       * @description Serving in the military.
       */
      active_military: boolean | null;
      /**
       * Military Veteran
       * @description A military veteran.
       */
      military_veteran: boolean | null;
      /** @description Highest education. */
      education_level: components['schemas']['EducationLevel'] | null;
    };
    /**
     * ResidenceStatus
     * @description Whether the applicant owns or rents.
     *
     *     - `own_outright`: Own Outright
     *     - `own_with_mortgage`: Own with Mortgage
     *     - `rent`: Rent
     * @enum {string}
     */
    ResidenceStatus: 'own_outright' | 'own_with_mortgage' | 'rent';
    /**
     * ResidenceType
     * @description Kind of residence.
     *
     *     - `rent`: Rent
     *     - `condo`: Condo
     *     - `multi_unit`: Multi Unit
     *     - `single_family`: Single Family
     *     - `townhouse`: Townhouse
     * @enum {string}
     */
    ResidenceType: 'rent' | 'condo' | 'multi_unit' | 'single_family' | 'townhouse';
    /**
     * AddressInput
     * @description The applicant's home address. It is normalised before it is saved.
     */
    AddressInput: {
      /**
       * Street1
       * @description First line of the street address. Not a P.O. box.
       * @example 123 Main St
       */
      street1?: string | null;
      /**
       * Street2
       * @description Second line: suite, apartment, etc.
       */
      street2?: string | null;
      /**
       * City
       * @description City.
       * @example Austin
       */
      city?: string | null;
      /** @description Two-letter state code. */
      state?: components['schemas']['USState'] | null;
      /**
       * Zip
       * @description ZIP code: ##### or #####-####.
       * @example 78701
       */
      zip?: string | null;
      /**
       * Address Length
       * @description Months at this address.
       */
      address_length?: number | null;
      /** @description Kind of residence. */
      type?: components['schemas']['ResidenceType'] | null;
      /** @description Owned or rented. */
      status?: components['schemas']['ResidenceStatus'] | null;
    };
    /**
     * BankAccountInput
     * @description The applicant's bank account.
     */
    BankAccountInput: {
      /**
       * Routing Number
       * @description ABA routing number: 9 digits with a valid checksum.
       * @example 111000025
       */
      routing_number?: string | null;
      /**
       * Account Number
       * @description Account number, 4-17 digits. Returned in full only to the applicant, staff and admins of the merchant's business; masked to its last 4 digits for other callers.
       */
      account_number?: string | null;
      /** @description Checking or savings. */
      account_type?: components['schemas']['BankAccountType'] | null;
      /**
       * Bank Name
       * @description The bank.
       */
      bank_name?: string | null;
      /**
       * Account Length
       * @description Months the account has been open.
       */
      account_length?: number | null;
      /** @description How they'd prefer to repay. */
      payment_method?: components['schemas']['PaymentMethod'] | null;
      /**
       * Debit Bin
       * @description First 6 or 8 digits of the debit card, starting with 3-6.
       */
      debit_bin?: string | null;
    };
    /**
     * DeviceProfileInput
     * @description A device fingerprinting session, for the lenders' fraud checks.
     */
    DeviceProfileInput: {
      /** @description The fingerprinting service. */
      provider: components['schemas']['FraudCheckProvider'];
      /**
       * Session Id
       * @description The service's session identifier.
       */
      session_id: string;
    };
    /**
     * EmploymentInput
     * @description The applicant's employment.
     */
    EmploymentInput: {
      /** @description Employment status. */
      status?: components['schemas']['EmploymentStatus'] | null;
      /**
       * Job Title
       * @description Job title.
       */
      job_title?: string | null;
      /**
       * Hire Date
       * @description When they started; not in the future.
       */
      hire_date?: string | null;
      /**
       * Employer Name
       * @description Employer.
       */
      employer_name?: string | null;
      /**
       * Employer Street
       * @description Employer's street address.
       */
      employer_street?: string | null;
      /**
       * Employer City
       * @description Employer's city.
       */
      employer_city?: string | null;
      /** @description Employer's state. */
      employer_state?: components['schemas']['USState'] | null;
      /**
       * Employer Zip
       * @description Employer's ZIP code: ##### or #####-####.
       */
      employer_zip?: string | null;
      /**
       * Employer Phone
       * @description Employer's phone number. Stored as E.164.
       */
      employer_phone?: string | null;
    };
    /**
     * FraudCheckProvider
     * @description Device fingerprinting service.
     *
     *     - `sentilink`: Sentilink Synthetic
     *     - `sentilink_id_theft`: Sentilink ID Theft
     *     - `seon`: SEON
     * @enum {string}
     */
    FraudCheckProvider: 'sentilink' | 'sentilink_id_theft' | 'seon';
    /**
     * IncomeInput
     * @description The applicant's income, in whole US dollars.
     */
    IncomeInput: {
      /**
       * Annual Income
       * @description Gross annual income.
       */
      annual_income?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Net Monthly Income
       * @description Net monthly income.
       */
      net_monthly_income?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /** @description Main source of income. */
      income_type?: components['schemas']['IncomeType'] | null;
      /** @description How often they are paid. */
      payroll_frequency?: components['schemas']['PayrollFrequency'] | null;
      /** @description How they are paid. */
      payroll_type?: components['schemas']['PayrollType'] | null;
      /**
       * Last Pay Date
       * @description Most recent payday; not in the future.
       */
      last_pay_date?: string | null;
      /**
       * Next Pay Date
       * @description Next payday: not in the past and after `last_pay_date`. At most 7 days ahead for weekly pay, 14 for biweekly and 31 for monthly. For twice-monthly pay, at most 28 days ahead and 10 to 16 days after `last_pay_date`.
       */
      next_pay_date?: string | null;
      /**
       * Monthly Household Expense
       * @description Monthly household expenses.
       */
      monthly_household_expense?: number | null;
    };
    /**
     * LeadCreate
     * @description A new application. Give the merchant by `merchant_id` or `merchant_code`.
     */
    LeadCreate: {
      /**
       * Merchant Id
       * @description The merchant (its `id`). Business and ISO accounts may only use their own businesses' merchants.
       */
      merchant_id?: string | null;
      /**
       * Merchant Code
       * @description Or the merchant's public `code`, instead of `merchant_id`.
       */
      merchant_code?: string | null;
      /**
       * Cart Id
       * @description The cart being financed. Sets `amount` to its total, rounded up. A cart already used by a lead the caller can't see is invalid.
       */
      cart_id?: string | null;
      /**
       * Product Id
       * @description A product of the merchant's business being financed. Sets `amount` (price × quantity, rounded up) and `purpose`. Ignored when `cart_id` is given.
       */
      product_id?: string | null;
      /**
       * Amount
       * @description Amount requested, in whole dollars from 0 to 100,000. Ignored when the lead has a cart or product, which determine it.
       */
      amount?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /** @description What the financing is for. Ignored when the lead has a product. */
      purpose?: components['schemas']['LoanPurpose'] | null;
      /** @description Self-reported credit band. */
      credit_score?: components['schemas']['CreditScore'] | null;
      /**
       * Agree
       * @description The applicant agrees to PayPossible's terms.
       * @default false
       */
      agree?: boolean;
      /** @description E-commerce platform the application came from. */
      channel?: components['schemas']['LeadChannel'] | null;
      /**
       * Ip Address
       * @description The applicant's IP address, for integrations that submit on their behalf. Ignored for anonymous callers, whose request address is used.
       */
      ip_address?: string | null;
      /**
       * Callback Url
       * @description URL that receives the `statusChanged` webhook when the lead, or one of its loans or orders, changes status.
       */
      callback_url?: string | null;
      /**
       * Cancel Url
       * @description Where to send an applicant who cancels.
       */
      cancel_url?: string | null;
      /**
       * Redirect Url
       * @description Where to send the applicant when they are done.
       */
      redirect_url?: string | null;
      /**
       * Entry Point
       * @description Where the application started.
       */
      entry_point?: string | null;
      /** @description The applicant: names and email are required. */
      personal: components['schemas']['NewPersonalInput'];
      /** @description Home address. */
      address?: components['schemas']['AddressInput'] | null;
      /** @description Employment. */
      employment?: components['schemas']['EmploymentInput'] | null;
      /** @description Income. */
      income?: components['schemas']['IncomeInput'] | null;
      /** @description Mortgage. */
      mortgage?: components['schemas']['MortgageInput'] | null;
      /** @description Bank account. */
      bank_account?: components['schemas']['BankAccountInput'] | null;
      /**
       * Device Profiles
       * @description Device fingerprinting sessions, at most one per provider; a provider's earlier session is replaced.
       */
      device_profiles?: components['schemas']['DeviceProfileInput'][] | null;
      /**
       * Verify Email
       * @description Send the new applicant account an email address confirmation (never for merchants set not to contact customers).
       * @default false
       */
      verify_email?: boolean;
    };
    /**
     * MortgageInput
     * @description The applicant's mortgage, if any.
     */
    MortgageInput: {
      /**
       * Lender Name
       * @description Mortgage lender.
       */
      lender_name?: string | null;
      /**
       * Mortgage Payment
       * @description Monthly rent or mortgage payment.
       */
      mortgage_payment?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Has Fha Loan
       * @description Whether it's an FHA loan.
       */
      has_fha_loan?: boolean | null;
      /**
       * Current With Loan
       * @description Whether payments are current.
       */
      current_with_loan?: boolean | null;
    };
    /**
     * NewPersonalInput
     * @description The applicant of a new lead: names and email are required.
     */
    NewPersonalInput: {
      /**
       * First Name
       * @description Given name. Not blank.
       * @example Ann
       */
      first_name: string;
      /**
       * Last Name
       * @description Family name. Not blank.
       * @example Smith
       */
      last_name: string;
      /**
       * Email
       * @description Email address. Not blank. Anonymous callers may not use one registered to an account; consumers may not use another account's.
       * @example ann@example.com
       */
      email: string;
      /**
       * Phone
       * @description Phone number; US national format is accepted. Stored as E.164.
       * @example +15125550123
       */
      phone?: string | null;
      /**
       * Dob
       * @description Date of birth; at least 18 years ago.
       */
      dob?: string | null;
      /**
       * Ssn
       * @description Social Security number, 9 digits. Returned only to the applicant, staff and admins of the merchant's business.
       * @example 123456789
       */
      ssn?: string | null;
      /**
       * Driver License
       * @description Driver's license number.
       */
      driver_license?: string | null;
      /** @description State that issued the license. */
      license_state?: components['schemas']['USState'] | null;
      /**
       * Active Military
       * @description Serving in the US military.
       */
      active_military?: boolean | null;
      /**
       * Military Veteran
       * @description A US military veteran.
       */
      military_veteran?: boolean | null;
      /** @description Highest education completed. */
      education_level?: components['schemas']['EducationLevel'] | null;
      /**
       * Password
       * @description Only for createLead: the password for the applicant's new account, when one is created. Ignored everywhere else. Never returned.
       */
      password?: string | null;
    };
    /**
     * Lead
     * @description An application for financing at a merchant.
     */
    Lead: {
      /**
       * Id
       * Format: uuid
       * @description Lead identifier.
       */
      id: string;
      /**
       * Code
       * @description Short reference code.
       */
      code: string | null;
      /** @description Where the application is. */
      status: components['schemas']['LeadStatus'];
      /**
       * Amount
       * @description Amount requested (whole dollars).
       */
      amount: components['schemas']['Money'] | null;
      /** @description What the financing is for. */
      purpose: components['schemas']['LoanPurpose'] | null;
      /** @description Self-reported credit band. */
      credit_score: components['schemas']['CreditScore'] | null;
      /** @description E-commerce platform, if any. */
      channel: components['schemas']['LeadChannel'] | null;
      /**
       * Is Shopify
       * @description Whether it came from Shopify checkout.
       */
      is_shopify: boolean;
      /**
       * Merchant Id
       * @description The merchant applied at.
       */
      merchant_id: string | null;
      /**
       * Cart Id
       * @description The cart being financed, if any.
       */
      cart_id: string | null;
      /**
       * Product Id
       * @description The product being financed, if any.
       */
      product_id: string | null;
      /** @description The applicant's account. */
      customer: components['schemas']['UserSummary'] | null;
      /**
       * Max Offer Amount
       * @description Largest amount offered so far (whole dollars).
       */
      max_offer_amount: components['schemas']['Money'] | null;
      /**
       * Date Created
       * Format: date-time
       * @description When the application was created.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
      /**
       * Date Pinged
       * @description When lenders were last asked.
       */
      date_pinged: string | null;
    };
    /**
     * LeadPage
     * @description A page of Lead results.
     */
    LeadPage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['Lead'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * LeadReplace
     * @description A lead's details, as in updateLead, except that an omitted `agree` is
     *     reset to false and a `personal` section must include the applicant's
     *     names and email.
     */
    LeadReplace: {
      /**
       * Merchant Id
       * @description The merchant (its `id`). Business and ISO accounts may only use their own businesses' merchants.
       */
      merchant_id?: string | null;
      /**
       * Merchant Code
       * @description Or the merchant's public `code`, instead of `merchant_id`.
       */
      merchant_code?: string | null;
      /**
       * Cart Id
       * @description The cart being financed. Sets `amount` to its total, rounded up. A cart already used by a lead the caller can't see is invalid.
       */
      cart_id?: string | null;
      /**
       * Product Id
       * @description A product of the merchant's business being financed. Sets `amount` (price × quantity, rounded up) and `purpose`. Ignored when `cart_id` is given.
       */
      product_id?: string | null;
      /**
       * Amount
       * @description Amount requested, in whole dollars from 0 to 100,000. Ignored when the lead has a cart or product, which determine it.
       */
      amount?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /** @description What the financing is for. Ignored when the lead has a product. */
      purpose?: components['schemas']['LoanPurpose'] | null;
      /** @description Self-reported credit band. */
      credit_score?: components['schemas']['CreditScore'] | null;
      /**
       * Agree
       * @description The applicant agrees to PayPossible's terms (false if omitted). Must be true before lenders are asked for offers.
       * @default false
       */
      agree?: boolean;
      /** @description E-commerce platform the application came from. */
      channel?: components['schemas']['LeadChannel'] | null;
      /**
       * Ip Address
       * @description The applicant's IP address, for integrations that submit on their behalf. Ignored for anonymous callers, whose request address is used.
       */
      ip_address?: string | null;
      /**
       * Callback Url
       * @description URL that receives the `statusChanged` webhook when the lead, or one of its loans or orders, changes status.
       */
      callback_url?: string | null;
      /**
       * Cancel Url
       * @description Where to send an applicant who cancels.
       */
      cancel_url?: string | null;
      /**
       * Redirect Url
       * @description Where to send the applicant when they are done.
       */
      redirect_url?: string | null;
      /**
       * Entry Point
       * @description Where the application started.
       */
      entry_point?: string | null;
      /** @description The applicant. */
      personal?: components['schemas']['NewPersonalInput'] | null;
      /** @description Home address. */
      address?: components['schemas']['AddressInput'] | null;
      /** @description Employment. */
      employment?: components['schemas']['EmploymentInput'] | null;
      /** @description Income. */
      income?: components['schemas']['IncomeInput'] | null;
      /** @description Mortgage. */
      mortgage?: components['schemas']['MortgageInput'] | null;
      /** @description Bank account. */
      bank_account?: components['schemas']['BankAccountInput'] | null;
      /**
       * Device Profiles
       * @description Device fingerprinting sessions, at most one per provider; a provider's earlier session is replaced.
       */
      device_profiles?: components['schemas']['DeviceProfileInput'][] | null;
    };
    /**
     * LeadUpdate
     * @description Changes to a lead. Omitted fields are left unchanged; `null` clears a
     *     field. Sections are merged field by field.
     */
    LeadUpdate: {
      /**
       * Merchant Id
       * @description The merchant (its `id`). Business and ISO accounts may only use their own businesses' merchants.
       */
      merchant_id?: string | null;
      /**
       * Merchant Code
       * @description Or the merchant's public `code`, instead of `merchant_id`.
       */
      merchant_code?: string | null;
      /**
       * Cart Id
       * @description The cart being financed. Sets `amount` to its total, rounded up. A cart already used by a lead the caller can't see is invalid.
       */
      cart_id?: string | null;
      /**
       * Product Id
       * @description A product of the merchant's business being financed. Sets `amount` (price × quantity, rounded up) and `purpose`. Ignored when `cart_id` is given.
       */
      product_id?: string | null;
      /**
       * Amount
       * @description Amount requested, in whole dollars from 0 to 100,000. Ignored when the lead has a cart or product, which determine it.
       */
      amount?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /** @description What the financing is for. Ignored when the lead has a product. */
      purpose?: components['schemas']['LoanPurpose'] | null;
      /** @description Self-reported credit band. */
      credit_score?: components['schemas']['CreditScore'] | null;
      /**
       * Agree
       * @description The applicant agrees to PayPossible's terms. Must be true before lenders are asked for offers.
       */
      agree?: boolean | null;
      /** @description E-commerce platform the application came from. */
      channel?: components['schemas']['LeadChannel'] | null;
      /**
       * Ip Address
       * @description The applicant's IP address, for integrations that submit on their behalf. Ignored for anonymous callers, whose request address is used.
       */
      ip_address?: string | null;
      /**
       * Callback Url
       * @description URL that receives the `statusChanged` webhook when the lead, or one of its loans or orders, changes status.
       */
      callback_url?: string | null;
      /**
       * Cancel Url
       * @description Where to send an applicant who cancels.
       */
      cancel_url?: string | null;
      /**
       * Redirect Url
       * @description Where to send the applicant when they are done.
       */
      redirect_url?: string | null;
      /**
       * Entry Point
       * @description Where the application started.
       */
      entry_point?: string | null;
      /** @description The applicant. */
      personal?: components['schemas']['PersonalInput'] | null;
      /** @description Home address. */
      address?: components['schemas']['AddressInput'] | null;
      /** @description Employment. */
      employment?: components['schemas']['EmploymentInput'] | null;
      /** @description Income. */
      income?: components['schemas']['IncomeInput'] | null;
      /** @description Mortgage. */
      mortgage?: components['schemas']['MortgageInput'] | null;
      /** @description Bank account. */
      bank_account?: components['schemas']['BankAccountInput'] | null;
      /**
       * Device Profiles
       * @description Device fingerprinting sessions, at most one per provider; a provider's earlier session is replaced.
       */
      device_profiles?: components['schemas']['DeviceProfileInput'][] | null;
    };
    /**
     * PersonalInput
     * @description The applicant.
     */
    PersonalInput: {
      /**
       * First Name
       * @description Given name. Not blank.
       * @example Ann
       */
      first_name?: string | null;
      /**
       * Last Name
       * @description Family name. Not blank.
       * @example Smith
       */
      last_name?: string | null;
      /**
       * Email
       * @description Email address. Not blank. Anonymous callers may not use one registered to an account; consumers may not use another account's.
       * @example ann@example.com
       */
      email?: string | null;
      /**
       * Phone
       * @description Phone number; US national format is accepted. Stored as E.164.
       * @example +15125550123
       */
      phone?: string | null;
      /**
       * Dob
       * @description Date of birth; at least 18 years ago.
       */
      dob?: string | null;
      /**
       * Ssn
       * @description Social Security number, 9 digits. Returned only to the applicant, staff and admins of the merchant's business.
       * @example 123456789
       */
      ssn?: string | null;
      /**
       * Driver License
       * @description Driver's license number.
       */
      driver_license?: string | null;
      /** @description State that issued the license. */
      license_state?: components['schemas']['USState'] | null;
      /**
       * Active Military
       * @description Serving in the US military.
       */
      active_military?: boolean | null;
      /**
       * Military Veteran
       * @description A US military veteran.
       */
      military_veteran?: boolean | null;
      /** @description Highest education completed. */
      education_level?: components['schemas']['EducationLevel'] | null;
      /**
       * Password
       * @description Only for createLead: the password for the applicant's new account, when one is created. Ignored everywhere else. Never returned.
       */
      password?: string | null;
    };
    /**
     * LeadDetailWithTask
     * @description An application for financing, with the applicant's details. With the background task this action queued.
     */
    LeadDetailWithTask: {
      /**
       * Id
       * Format: uuid
       * @description Lead identifier.
       */
      id: string;
      /**
       * Code
       * @description Short reference code.
       */
      code: string | null;
      /** @description Where the application is. */
      status: components['schemas']['LeadStatus'];
      /**
       * Amount
       * @description Amount requested (whole dollars).
       */
      amount: components['schemas']['Money'] | null;
      /** @description What the financing is for. */
      purpose: components['schemas']['LoanPurpose'] | null;
      /** @description Self-reported credit band. */
      credit_score: components['schemas']['CreditScore'] | null;
      /** @description E-commerce platform, if any. */
      channel: components['schemas']['LeadChannel'] | null;
      /**
       * Is Shopify
       * @description Whether it came from Shopify checkout.
       */
      is_shopify: boolean;
      /**
       * Merchant Id
       * @description The merchant applied at.
       */
      merchant_id: string | null;
      /**
       * Cart Id
       * @description The cart being financed, if any.
       */
      cart_id: string | null;
      /**
       * Product Id
       * @description The product being financed, if any.
       */
      product_id: string | null;
      /** @description The applicant's account. */
      customer: components['schemas']['UserSummary'] | null;
      /**
       * Max Offer Amount
       * @description Largest amount offered so far (whole dollars).
       */
      max_offer_amount: components['schemas']['Money'] | null;
      /**
       * Date Created
       * Format: date-time
       * @description When the application was created.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
      /**
       * Date Pinged
       * @description When lenders were last asked.
       */
      date_pinged: string | null;
      /** @description The applicant. */
      personal: components['schemas']['Personal'] | null;
      /** @description Home address. */
      address: components['schemas']['LeadAddress'] | null;
      /** @description Employment. */
      employment: components['schemas']['Employment'] | null;
      /** @description Income. */
      income: components['schemas']['Income'] | null;
      /** @description Mortgage. */
      mortgage: components['schemas']['Mortgage'] | null;
      /** @description Bank account. */
      bank_account: components['schemas']['BankAccount'] | null;
      /**
       * Agree
       * @description Whether the applicant agreed to PayPossible's terms.
       */
      agree: boolean | null;
      /**
       * Entry Point
       * @description Where the application started.
       */
      entry_point: string | null;
      /**
       * Callback Url
       * @description URL that receives the `statusChanged` webhook when the lead, or one of its loans or orders, changes status.
       */
      callback_url: string | null;
      /**
       * Cancel Url
       * @description Where to send an applicant who cancels.
       */
      cancel_url: string | null;
      /**
       * Redirect Url
       * @description Where to send the applicant when done.
       */
      redirect_url: string | null;
      /** @description What the caller may do now. */
      actions: components['schemas']['LeadActions'];
      /**
       * Token
       * @description A login token (JWT) for the applicant, while the lead is pending and the applicant is a consumer: given to staff and admins of the merchant's business, so they can send the applicant a pre-authenticated link, and to an anonymous caller in the createLead response. Null otherwise.
       */
      token: string | null;
      /**
       * App Url
       * @description Link to the application, including `token` when one is given.
       */
      app_url: string | null;
      /**
       * Task Id
       * @description The background task this request queued, to follow with `getTask`; null when nothing was queued. When it has finished, read the resource for the outcome.
       */
      task_id: string | null;
    };
    /**
     * LoanType
     * @description The kind of financing.
     *
     *     - `credit_line`: Credit Line
     *     - `installment_loan`: Installment Loan
     *     - `lease_to_own`: Lease-to-Own
     *     - `personal_loan`: Personal Loan
     *     - `retail_installment`: Retail Installment Contract
     * @enum {string}
     */
    LoanType:
      | 'credit_line'
      | 'installment_loan'
      | 'lease_to_own'
      | 'personal_loan'
      | 'retail_installment';
    /**
     * OfferStatus
     * @description Where the offer is.
     *
     *     - `offered`: Offered
     *     - `otp_sent`: OTP Sent
     *     - `otp_valid`: OTP Valid
     *     - `applying`: Applying
     *     - `applied`: Applied
     *     - `error`: Error
     *     - `existing`: Existing
     *     Transitions (action: from → to):
     *
     *     - `apply`: `offered`, `otp_valid` → `applying`
     *     - `sdk_auth`: `existing` → `offered`
     *     - `sdk_callback`: `offered` → `applied`
     *     - `sdk_params`: `existing`, `offered` → `offered`
     *     - `securepayment_debit_card`: `offered` → `offered`
     *     - `send_otp`: `offered`, `otp_sent` → `otp_sent`
     *     - `validate_otp`: `otp_sent` → `otp_valid`
     * @enum {string}
     */
    OfferStatus:
      | 'offered'
      | 'otp_sent'
      | 'otp_valid'
      | 'applying'
      | 'applied'
      | 'error'
      | 'existing';
    /**
     * Offer
     * @description A lender's offer of financing.
     */
    Offer: {
      /**
       * Id
       * Format: uuid
       * @description Offer identifier.
       */
      id: string;
      /**
       * Lead Id
       * @description The lead it was made for, if any.
       */
      lead_id: string | null;
      /**
       * Loan Id
       * @description The loan it became, if any.
       */
      loan_id: string | null;
      /**
       * Order Id
       * @description The order it was made for, if any.
       */
      order_id: string | null;
      /** @description The lender. */
      originator: components['schemas']['Originator'];
      /** @description Where the offer is. */
      status: components['schemas']['OfferStatus'];
      /** @description The kind of financing. */
      loan_type: components['schemas']['LoanType'];
      /**
       * Min Amount
       * @description Smallest amount offered (whole dollars).
       */
      min_amount: components['schemas']['Money'] | null;
      /**
       * Max Amount
       * @description This offer's largest amount (whole dollars).
       */
      max_amount: components['schemas']['Money'] | null;
      /**
       * Min Apr
       * @description Lowest APR, percent.
       */
      min_apr: string | null;
      /**
       * Max Apr
       * @description Highest APR, percent.
       */
      max_apr: string | null;
      /**
       * Min Fee Rate
       * @description Lowest origination fee rate, percent.
       */
      min_fee_rate: string | null;
      /**
       * Max Fee Rate
       * @description Highest origination fee rate, percent.
       */
      max_fee_rate: string | null;
      /**
       * Min Fee Fixed
       * @description Lowest fixed origination fee.
       */
      min_fee_fixed: components['schemas']['Money'] | null;
      /**
       * Max Fee Fixed
       * @description Highest fixed origination fee.
       */
      max_fee_fixed: components['schemas']['Money'] | null;
      /**
       * Min Monthly Payment
       * @description Lowest monthly payment.
       */
      min_monthly_payment: components['schemas']['Money'] | null;
      /**
       * Max Monthly Payment
       * @description Highest monthly payment.
       */
      max_monthly_payment: components['schemas']['Money'] | null;
      /**
       * Min Total Payment
       * @description Lowest total repaid.
       */
      min_total_payment: components['schemas']['Money'] | null;
      /**
       * Max Total Payment
       * @description Highest total repaid.
       */
      max_total_payment: components['schemas']['Money'] | null;
      /**
       * Payment
       * @description Payment, if not monthly.
       */
      payment: components['schemas']['Money'] | null;
      /** @description How often `payment` is due. */
      payment_frequency: components['schemas']['TermUnit'] | null;
      /**
       * Weekly Payment
       * @description Weekly payment.
       */
      weekly_payment: components['schemas']['Money'] | null;
      /**
       * Downpayment
       * @description Down payment due at signing.
       */
      downpayment: components['schemas']['Money'] | null;
      /**
       * Annual Fee
       * @description Annual fee.
       */
      annual_fee: components['schemas']['Money'] | null;
      /**
       * Prepayment Fee
       * @description Fee for repaying early.
       */
      prepayment_fee: components['schemas']['Money'] | null;
      /**
       * Max Amount Offered
       * @description The lender's approval or spending limit, when it reports one separately from this offer's amount (`max_amount`); it can be higher. Null otherwise.
       */
      max_amount_offered: components['schemas']['Money'] | null;
      /**
       * Term Length
       * @description Term, in `term_unit`s.
       */
      term_length: number | null;
      /** @description Unit of `term_length`. */
      term_unit: components['schemas']['TermUnit'] | null;
      /**
       * Intro Apr
       * @description Introductory APR, percent.
       */
      intro_apr: string | null;
      /**
       * Intro Term Length
       * @description Introductory term length.
       */
      intro_term_length: number | null;
      /** @description Unit of the introductory term. */
      intro_term_unit: components['schemas']['TermUnit'] | null;
      /**
       * Intro Monthly Payment
       * @description Introductory monthly payment.
       */
      intro_monthly_payment: components['schemas']['Money'] | null;
      /**
       * Allow Prepayment
       * @description Whether early repayment is allowed.
       */
      allow_prepayment: boolean | null;
      /**
       * Same As Cash
       * @description Whether it is same-as-cash.
       */
      same_as_cash: boolean | null;
      /**
       * Pre Approved
       * @description Whether the applicant is pre-approved.
       */
      pre_approved: boolean | null;
      /**
       * Pre Qualified
       * @description Whether the applicant is pre-qualified.
       */
      pre_qualified: boolean | null;
      /**
       * Sponsored
       * @description Whether the offer is sponsored.
       */
      sponsored: boolean | null;
      /**
       * Bank Name
       * @description The lending bank's name.
       */
      bank_name: string | null;
      /** @description v1's formatted strings. */
      display: components['schemas']['OfferDisplay'];
      /**
       * Date Created
       * Format: date-time
       * @description When the offer was made.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
      /**
       * Date Expires
       * @description When it expires.
       */
      date_expires: string | null;
    };
    /**
     * OfferDisplay
     * @description v1's formatted strings, for clients that show them as they are.
     */
    OfferDisplay: {
      /**
       * Amount
       * @description Amount or range, e.g. "$500–1,000".
       */
      amount: string | null;
      /**
       * Apr
       * @description APR or range, e.g. "9.99–29.99%".
       */
      apr: string | null;
      /**
       * Term
       * @description Term, e.g. "12 Months".
       */
      term: string | null;
      /**
       * Payment
       * @description Payment and frequency, e.g. "$42.00 / Month".
       */
      payment: string | null;
      /**
       * Monthly Payment
       * @description Monthly payment or range.
       */
      monthly_payment: string | null;
      /**
       * Fee Rate
       * @description Origination fee rate or range.
       */
      fee_rate: string | null;
      /**
       * Fee Fixed
       * @description Fixed origination fee or range.
       */
      fee_fixed: string | null;
      /**
       * Intro Apr
       * @description Introductory APR, e.g. "0%".
       */
      intro_apr: string | null;
      /**
       * Intro Term
       * @description Introductory term, e.g. "6 Months @ 0% APR".
       */
      intro_term: string | null;
      /**
       * Intro Monthly Payment
       * @description Introductory monthly payment.
       */
      intro_monthly_payment: string | null;
      /**
       * Annual Fee
       * @description Annual fee.
       */
      annual_fee: string | null;
      /**
       * Downpayment
       * @description Down payment due at signing.
       */
      downpayment: string | null;
      /**
       * Max Amount Offered
       * @description The lender's approval or spending limit, as text.
       */
      max_amount_offered: string | null;
      /**
       * Weekly Payment
       * @description Weekly payment.
       */
      weekly_payment: string | null;
    };
    /**
     * OfferPage
     * @description A page of Offer results.
     */
    OfferPage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['Offer'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * Originator
     * @description A lender.
     */
    Originator: {
      /**
       * Key
       * @description Stable identifier, e.g. `acme`.
       */
      key: string;
      /**
       * Name
       * @description Display name.
       */
      name: string;
      /**
       * Description
       * @description About the lender.
       */
      description: string | null;
      /**
       * Disclaimer
       * @description Legal disclaimer to show with offers.
       */
      disclaimer: string | null;
      /**
       * Image
       * @description Logo URL.
       */
      image: string | null;
      /**
       * Email
       * @description Contact email address.
       */
      email: string | null;
      /**
       * Phone
       * @description Contact phone number, E.164.
       */
      phone: string | null;
      /**
       * Website
       * @description Website.
       */
      website: string | null;
    };
    /**
     * TermUnit
     * @description A unit of time for terms and payment frequencies.
     *
     *     - `day`: Day
     *     - `week`: Week
     *     - `bi-week`: Bi-Week
     *     - `semi-month`: Semi-Month
     *     - `month`: Month
     *     - `year`: Year
     * @enum {string}
     */
    TermUnit: 'day' | 'week' | 'bi-week' | 'semi-month' | 'month' | 'year';
    /**
     * OfferActions
     * @description What the caller may do with the offer now.
     */
    OfferActions: {
      /**
       * Apply
       * @description Apply for the offer.
       */
      apply: boolean;
      /**
       * Sdk Auth
       * @description Authorise through the lender's SDK.
       */
      sdk_auth: boolean;
      /**
       * Sdk Callback
       * @description Report the lender SDK's result.
       */
      sdk_callback: boolean;
      /**
       * Sdk Params
       * @description Get parameters for the lender's SDK.
       */
      sdk_params: boolean;
      /**
       * Send Otp
       * @description Send the applicant a lender passcode.
       */
      send_otp: boolean;
      /**
       * Validate Otp
       * @description Check the lender passcode.
       */
      validate_otp: boolean;
    };
    /**
     * OfferDetail
     * @description A lender's offer of financing, with how to take it up.
     */
    OfferDetail: {
      /**
       * Id
       * Format: uuid
       * @description Offer identifier.
       */
      id: string;
      /**
       * Lead Id
       * @description The lead it was made for, if any.
       */
      lead_id: string | null;
      /**
       * Loan Id
       * @description The loan it became, if any.
       */
      loan_id: string | null;
      /**
       * Order Id
       * @description The order it was made for, if any.
       */
      order_id: string | null;
      /** @description The lender. */
      originator: components['schemas']['Originator'];
      /** @description Where the offer is. */
      status: components['schemas']['OfferStatus'];
      /** @description The kind of financing. */
      loan_type: components['schemas']['LoanType'];
      /**
       * Min Amount
       * @description Smallest amount offered (whole dollars).
       */
      min_amount: components['schemas']['Money'] | null;
      /**
       * Max Amount
       * @description This offer's largest amount (whole dollars).
       */
      max_amount: components['schemas']['Money'] | null;
      /**
       * Min Apr
       * @description Lowest APR, percent.
       */
      min_apr: string | null;
      /**
       * Max Apr
       * @description Highest APR, percent.
       */
      max_apr: string | null;
      /**
       * Min Fee Rate
       * @description Lowest origination fee rate, percent.
       */
      min_fee_rate: string | null;
      /**
       * Max Fee Rate
       * @description Highest origination fee rate, percent.
       */
      max_fee_rate: string | null;
      /**
       * Min Fee Fixed
       * @description Lowest fixed origination fee.
       */
      min_fee_fixed: components['schemas']['Money'] | null;
      /**
       * Max Fee Fixed
       * @description Highest fixed origination fee.
       */
      max_fee_fixed: components['schemas']['Money'] | null;
      /**
       * Min Monthly Payment
       * @description Lowest monthly payment.
       */
      min_monthly_payment: components['schemas']['Money'] | null;
      /**
       * Max Monthly Payment
       * @description Highest monthly payment.
       */
      max_monthly_payment: components['schemas']['Money'] | null;
      /**
       * Min Total Payment
       * @description Lowest total repaid.
       */
      min_total_payment: components['schemas']['Money'] | null;
      /**
       * Max Total Payment
       * @description Highest total repaid.
       */
      max_total_payment: components['schemas']['Money'] | null;
      /**
       * Payment
       * @description Payment, if not monthly.
       */
      payment: components['schemas']['Money'] | null;
      /** @description How often `payment` is due. */
      payment_frequency: components['schemas']['TermUnit'] | null;
      /**
       * Weekly Payment
       * @description Weekly payment.
       */
      weekly_payment: components['schemas']['Money'] | null;
      /**
       * Downpayment
       * @description Down payment due at signing.
       */
      downpayment: components['schemas']['Money'] | null;
      /**
       * Annual Fee
       * @description Annual fee.
       */
      annual_fee: components['schemas']['Money'] | null;
      /**
       * Prepayment Fee
       * @description Fee for repaying early.
       */
      prepayment_fee: components['schemas']['Money'] | null;
      /**
       * Max Amount Offered
       * @description The lender's approval or spending limit, when it reports one separately from this offer's amount (`max_amount`); it can be higher. Null otherwise.
       */
      max_amount_offered: components['schemas']['Money'] | null;
      /**
       * Term Length
       * @description Term, in `term_unit`s.
       */
      term_length: number | null;
      /** @description Unit of `term_length`. */
      term_unit: components['schemas']['TermUnit'] | null;
      /**
       * Intro Apr
       * @description Introductory APR, percent.
       */
      intro_apr: string | null;
      /**
       * Intro Term Length
       * @description Introductory term length.
       */
      intro_term_length: number | null;
      /** @description Unit of the introductory term. */
      intro_term_unit: components['schemas']['TermUnit'] | null;
      /**
       * Intro Monthly Payment
       * @description Introductory monthly payment.
       */
      intro_monthly_payment: components['schemas']['Money'] | null;
      /**
       * Allow Prepayment
       * @description Whether early repayment is allowed.
       */
      allow_prepayment: boolean | null;
      /**
       * Same As Cash
       * @description Whether it is same-as-cash.
       */
      same_as_cash: boolean | null;
      /**
       * Pre Approved
       * @description Whether the applicant is pre-approved.
       */
      pre_approved: boolean | null;
      /**
       * Pre Qualified
       * @description Whether the applicant is pre-qualified.
       */
      pre_qualified: boolean | null;
      /**
       * Sponsored
       * @description Whether the offer is sponsored.
       */
      sponsored: boolean | null;
      /**
       * Bank Name
       * @description The lending bank's name.
       */
      bank_name: string | null;
      /** @description v1's formatted strings. */
      display: components['schemas']['OfferDisplay'];
      /**
       * Date Created
       * Format: date-time
       * @description When the offer was made.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
      /**
       * Date Expires
       * @description When it expires.
       */
      date_expires: string | null;
      /**
       * Terms
       * @description The offer's terms, as text.
       */
      terms: string | null;
      /**
       * Errors
       * @description Problems the lender reported, if any.
       */
      errors: unknown | null;
      /**
       * Documents
       * @description Disclosures and agreements.
       */
      documents: components['schemas']['OfferDocument'][];
      /**
       * Apply Url
       * @description Where the applicant applies. While the offer is `offered`, includes the applicant's login token when the caller is the applicant, staff or an admin of the merchant's business.
       */
      apply_url: string | null;
      /**
       * Apply Fields
       * @description Fields needed to apply, as in `searchMerchant`'s `apply_fields`.
       */
      apply_fields: Record<string, unknown>;
      /** @description What the caller may do now. */
      actions: components['schemas']['OfferActions'];
    };
    /**
     * OfferDocument
     * @description A disclosure or agreement for the offer.
     */
    OfferDocument: {
      /** @description Kind of document. */
      type: components['schemas']['OfferDocumentType'];
      /**
       * Title
       * @description Display title.
       */
      title: string;
      /**
       * Text
       * @description The document's text, if inline.
       */
      text: string | null;
      /**
       * Link
       * @description Link to the document, if hosted.
       */
      link: string | null;
    };
    /**
     * OfferDocumentType
     * @description Kind of offer document.
     *
     *     - `application_disclosure`: Application Disclosure
     *     - `arbitration`: Arbitration Provision
     *     - `cardholder_agreement`: Cardholder Agreement
     *     - `electronic_disclosure`: Consent to Electronic Disclosure
     *     - `footer_text`: Footer Text
     *     - `identity_verification`: Verification of Identity Disclosure
     *     - `payment_authorization`: Payment Authorization
     *     - `prequal_consent`: Pre-Qualification Consent
     *     - `privacy_policy`: Privacy Policy
     *     - `service_agreement`: Service Agreement
     *     - `tcpa`: TCPA Consent
     *     - `terms_and_conditions`: Terms & Conditions
     * @enum {string}
     */
    OfferDocumentType:
      | 'application_disclosure'
      | 'arbitration'
      | 'cardholder_agreement'
      | 'electronic_disclosure'
      | 'footer_text'
      | 'identity_verification'
      | 'payment_authorization'
      | 'prequal_consent'
      | 'privacy_policy'
      | 'service_agreement'
      | 'tcpa'
      | 'terms_and_conditions';
    /**
     * OfferDetailWithTask
     * @description A lender's offer of financing, with how to take it up. With the background task this action queued.
     */
    OfferDetailWithTask: {
      /**
       * Id
       * Format: uuid
       * @description Offer identifier.
       */
      id: string;
      /**
       * Lead Id
       * @description The lead it was made for, if any.
       */
      lead_id: string | null;
      /**
       * Loan Id
       * @description The loan it became, if any.
       */
      loan_id: string | null;
      /**
       * Order Id
       * @description The order it was made for, if any.
       */
      order_id: string | null;
      /** @description The lender. */
      originator: components['schemas']['Originator'];
      /** @description Where the offer is. */
      status: components['schemas']['OfferStatus'];
      /** @description The kind of financing. */
      loan_type: components['schemas']['LoanType'];
      /**
       * Min Amount
       * @description Smallest amount offered (whole dollars).
       */
      min_amount: components['schemas']['Money'] | null;
      /**
       * Max Amount
       * @description This offer's largest amount (whole dollars).
       */
      max_amount: components['schemas']['Money'] | null;
      /**
       * Min Apr
       * @description Lowest APR, percent.
       */
      min_apr: string | null;
      /**
       * Max Apr
       * @description Highest APR, percent.
       */
      max_apr: string | null;
      /**
       * Min Fee Rate
       * @description Lowest origination fee rate, percent.
       */
      min_fee_rate: string | null;
      /**
       * Max Fee Rate
       * @description Highest origination fee rate, percent.
       */
      max_fee_rate: string | null;
      /**
       * Min Fee Fixed
       * @description Lowest fixed origination fee.
       */
      min_fee_fixed: components['schemas']['Money'] | null;
      /**
       * Max Fee Fixed
       * @description Highest fixed origination fee.
       */
      max_fee_fixed: components['schemas']['Money'] | null;
      /**
       * Min Monthly Payment
       * @description Lowest monthly payment.
       */
      min_monthly_payment: components['schemas']['Money'] | null;
      /**
       * Max Monthly Payment
       * @description Highest monthly payment.
       */
      max_monthly_payment: components['schemas']['Money'] | null;
      /**
       * Min Total Payment
       * @description Lowest total repaid.
       */
      min_total_payment: components['schemas']['Money'] | null;
      /**
       * Max Total Payment
       * @description Highest total repaid.
       */
      max_total_payment: components['schemas']['Money'] | null;
      /**
       * Payment
       * @description Payment, if not monthly.
       */
      payment: components['schemas']['Money'] | null;
      /** @description How often `payment` is due. */
      payment_frequency: components['schemas']['TermUnit'] | null;
      /**
       * Weekly Payment
       * @description Weekly payment.
       */
      weekly_payment: components['schemas']['Money'] | null;
      /**
       * Downpayment
       * @description Down payment due at signing.
       */
      downpayment: components['schemas']['Money'] | null;
      /**
       * Annual Fee
       * @description Annual fee.
       */
      annual_fee: components['schemas']['Money'] | null;
      /**
       * Prepayment Fee
       * @description Fee for repaying early.
       */
      prepayment_fee: components['schemas']['Money'] | null;
      /**
       * Max Amount Offered
       * @description The lender's approval or spending limit, when it reports one separately from this offer's amount (`max_amount`); it can be higher. Null otherwise.
       */
      max_amount_offered: components['schemas']['Money'] | null;
      /**
       * Term Length
       * @description Term, in `term_unit`s.
       */
      term_length: number | null;
      /** @description Unit of `term_length`. */
      term_unit: components['schemas']['TermUnit'] | null;
      /**
       * Intro Apr
       * @description Introductory APR, percent.
       */
      intro_apr: string | null;
      /**
       * Intro Term Length
       * @description Introductory term length.
       */
      intro_term_length: number | null;
      /** @description Unit of the introductory term. */
      intro_term_unit: components['schemas']['TermUnit'] | null;
      /**
       * Intro Monthly Payment
       * @description Introductory monthly payment.
       */
      intro_monthly_payment: components['schemas']['Money'] | null;
      /**
       * Allow Prepayment
       * @description Whether early repayment is allowed.
       */
      allow_prepayment: boolean | null;
      /**
       * Same As Cash
       * @description Whether it is same-as-cash.
       */
      same_as_cash: boolean | null;
      /**
       * Pre Approved
       * @description Whether the applicant is pre-approved.
       */
      pre_approved: boolean | null;
      /**
       * Pre Qualified
       * @description Whether the applicant is pre-qualified.
       */
      pre_qualified: boolean | null;
      /**
       * Sponsored
       * @description Whether the offer is sponsored.
       */
      sponsored: boolean | null;
      /**
       * Bank Name
       * @description The lending bank's name.
       */
      bank_name: string | null;
      /** @description v1's formatted strings. */
      display: components['schemas']['OfferDisplay'];
      /**
       * Date Created
       * Format: date-time
       * @description When the offer was made.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
      /**
       * Date Expires
       * @description When it expires.
       */
      date_expires: string | null;
      /**
       * Terms
       * @description The offer's terms, as text.
       */
      terms: string | null;
      /**
       * Errors
       * @description Problems the lender reported, if any.
       */
      errors: unknown | null;
      /**
       * Documents
       * @description Disclosures and agreements.
       */
      documents: components['schemas']['OfferDocument'][];
      /**
       * Apply Url
       * @description Where the applicant applies. While the offer is `offered`, includes the applicant's login token when the caller is the applicant, staff or an admin of the merchant's business.
       */
      apply_url: string | null;
      /**
       * Apply Fields
       * @description Fields needed to apply, as in `searchMerchant`'s `apply_fields`.
       */
      apply_fields: Record<string, unknown>;
      /** @description What the caller may do now. */
      actions: components['schemas']['OfferActions'];
      /**
       * Task Id
       * @description The background task this request queued, to follow with `getTask`; null when nothing was queued. When it has finished, read the resource for the outcome.
       */
      task_id: string | null;
    };
    /**
     * DebitCardInput
     * @description The card the lender should take payments from. Not stored: it is
     *     passed to the lender with the application.
     */
    DebitCardInput: {
      /**
       * Number
       * @description Card number; spaces are ignored. Must be a valid debit or credit card number, and not prepaid.
       * @example 4111111111111111
       */
      number?: string | null;
      /**
       * Expiry Month
       * @description Expiry month, 1-12.
       */
      expiry_month?: number | null;
      /**
       * Expiry Year
       * @description Expiry year: this year or one of the next 14.
       */
      expiry_year?: number | null;
      /**
       * Cvv
       * @description The 3 or 4 digit security code.
       */
      cvv?: string | null;
      /**
       * Zip
       * @description The 5 digit billing ZIP code.
       */
      zip?: string | null;
      /**
       * Token
       * @description A token for the card from an external tokenizer.
       */
      token?: string | null;
    };
    /**
     * OfferApply
     * @description Details for the application. Sections update the lead's, field by
     *     field; which fields are required depends on the lender (`apply_fields`
     *     in getOffer).
     */
    OfferApply: {
      /** @description The applicant. */
      personal?: components['schemas']['PersonalInput'] | null;
      /** @description Home address. */
      address?: components['schemas']['AddressInput'] | null;
      /** @description Employment. */
      employment?: components['schemas']['EmploymentInput'] | null;
      /** @description Income. */
      income?: components['schemas']['IncomeInput'] | null;
      /** @description Mortgage. */
      mortgage?: components['schemas']['MortgageInput'] | null;
      /** @description Bank account. */
      bank_account?: components['schemas']['BankAccountInput'] | null;
      /** @description Card for repayments, when the lender asks for one. */
      debit_card?: components['schemas']['DebitCardInput'] | null;
    };
    /**
     * SDKAuthInput
     * @description What the lender's SDK reported on authentication.
     */
    SDKAuthInput: {
      /**
       * Data
       * @description The SDK's data, as it gave it (may be null).
       */
      data: unknown;
      /**
       * Status
       * @description The SDK's status, as it gave it; not null.
       */
      status: unknown;
    };
    /**
     * SDKCallbackInput
     * @description What the lender's SDK reported when the customer finished.
     */
    SDKCallbackInput: {
      /**
       * Data
       * @description The SDK's data, as it gave it (may be null).
       */
      data: unknown;
      /**
       * Status
       * @description The SDK's status, as it gave it (may be null).
       */
      status: unknown;
      /**
       * Token
       * @description The SDK's confirmation token. Required key: send `null` if the SDK gave none; an empty string is rejected.
       */
      token: string | null;
    };
    /**
     * OTPChannel
     * @description How the lender sends the one-time passcode.
     *
     *     - `mail`: By email.
     *     - `phone`: By text message.
     * @enum {string}
     */
    OTPChannel: 'mail' | 'phone';
    /**
     * SendOTPInput
     * @description Where to send the one-time passcode.
     */
    SendOTPInput: {
      /** @description Email or text message. */
      channel: components['schemas']['OTPChannel'];
    };
    /**
     * ValidateOTPInput
     * @description The one-time passcode the customer received.
     */
    ValidateOTPInput: {
      /** @description How it was sent. */
      channel: components['schemas']['OTPChannel'];
      /**
       * Code
       * @description The code, as many characters as the lender sends (4 or 6).
       */
      code: string;
    };
    /**
     * LoanStatus
     * @description Where the loan is.
     *
     *     - `pending`: Pending
     *     - `applied`: Applied
     *     - `customer`: Customer Action Needed
     *     - `review`: Lender Review
     *     - `approved`: Approved
     *     - `funded`: Funded
     *     - `not_funded`: Not Funded
     *     - `declined`: Declined
     *     Transitions (action: from → to):
     *
     *     - `sdk_callback`: `customer` → `approved`
     *     - `sdk_params`: `customer` → `approved`
     *     - `sync_loan`: `customer` → `approved`
     * @enum {string}
     */
    LoanStatus:
      | 'pending'
      | 'applied'
      | 'customer'
      | 'review'
      | 'approved'
      | 'funded'
      | 'not_funded'
      | 'declined';
    /**
     * Loan
     * @description Financing from a lender, from application through funding.
     */
    Loan: {
      /**
       * Id
       * Format: uuid
       * @description Loan identifier.
       */
      id: string;
      /**
       * Code
       * @description The lead's short reference code.
       */
      code: string | null;
      /**
       * Lead Id
       * @description The lead it came from.
       */
      lead_id: string | null;
      /**
       * Merchant Id
       * @description The merchant.
       */
      merchant_id: string | null;
      /**
       * Product Id
       * @description The product financed, if any.
       */
      product_id: string | null;
      /**
       * Parent Id
       * @description The loan this is part of, if any.
       */
      parent_id: string | null;
      /** @description The borrower's account. */
      customer: components['schemas']['UserSummary'] | null;
      /** @description The lender. */
      originator: components['schemas']['Originator'] | null;
      /** @description The kind of financing. */
      type: components['schemas']['LoanType'];
      /** @description Where the loan is. */
      status: components['schemas']['LoanStatus'];
      /**
       * Reference Id
       * @description The lender's reference.
       */
      reference_id: string | null;
      /**
       * Approved Amount
       * @description Amount approved.
       */
      approved_amount: components['schemas']['Money'] | null;
      /**
       * Funded Amount
       * @description Amount funded.
       */
      funded_amount: components['schemas']['Money'] | null;
      /**
       * Payment
       * @description Regular payment.
       */
      payment: components['schemas']['Money'] | null;
      /** @description How often `payment` is due. */
      payment_frequency: components['schemas']['TermUnit'] | null;
      /**
       * Downpayment
       * @description Down payment.
       */
      downpayment: components['schemas']['Money'] | null;
      /**
       * Apr
       * @description APR, percent.
       */
      apr: string | null;
      /**
       * Term Length
       * @description Term, in `term_unit`s.
       */
      term_length: number | null;
      /** @description Unit of `term_length`. */
      term_unit: components['schemas']['TermUnit'] | null;
      /**
       * Is Locked
       * @description Whether the lender has locked the loan.
       */
      is_locked: boolean;
      /**
       * Is Delinquent
       * @description Whether payments are behind.
       */
      is_delinquent: boolean | null;
      /**
       * Bank Name
       * @description The lending bank's name.
       */
      bank_name: string | null;
      /**
       * Date Created
       * Format: date-time
       * @description When the loan was created.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
      /**
       * Date Approved
       * @description When it was approved.
       */
      date_approved: string | null;
      /**
       * Date Funded
       * @description When it was funded.
       */
      date_funded: string | null;
    };
    /**
     * LoanPage
     * @description A page of Loan results.
     */
    LoanPage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['Loan'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * LoanActions
     * @description What the caller may do with the loan now.
     */
    LoanActions: {
      /**
       * Refresh
       * @description Fetch the latest status from the lender.
       */
      refresh: boolean;
      /**
       * Create Order
       * @description Start an order against the loan.
       */
      create_order: boolean;
      /**
       * Sdk Callback
       * @description Report the lender SDK's result.
       */
      sdk_callback: boolean;
      /**
       * Sdk Params
       * @description Get parameters for the lender's SDK.
       */
      sdk_params: boolean;
    };
    /**
     * LoanDetail
     * @description Financing from a lender, with documents and available actions.
     */
    LoanDetail: {
      /**
       * Id
       * Format: uuid
       * @description Loan identifier.
       */
      id: string;
      /**
       * Code
       * @description The lead's short reference code.
       */
      code: string | null;
      /**
       * Lead Id
       * @description The lead it came from.
       */
      lead_id: string | null;
      /**
       * Merchant Id
       * @description The merchant.
       */
      merchant_id: string | null;
      /**
       * Product Id
       * @description The product financed, if any.
       */
      product_id: string | null;
      /**
       * Parent Id
       * @description The loan this is part of, if any.
       */
      parent_id: string | null;
      /** @description The borrower's account. */
      customer: components['schemas']['UserSummary'] | null;
      /** @description The lender. */
      originator: components['schemas']['Originator'] | null;
      /** @description The kind of financing. */
      type: components['schemas']['LoanType'];
      /** @description Where the loan is. */
      status: components['schemas']['LoanStatus'];
      /**
       * Reference Id
       * @description The lender's reference.
       */
      reference_id: string | null;
      /**
       * Approved Amount
       * @description Amount approved.
       */
      approved_amount: components['schemas']['Money'] | null;
      /**
       * Funded Amount
       * @description Amount funded.
       */
      funded_amount: components['schemas']['Money'] | null;
      /**
       * Payment
       * @description Regular payment.
       */
      payment: components['schemas']['Money'] | null;
      /** @description How often `payment` is due. */
      payment_frequency: components['schemas']['TermUnit'] | null;
      /**
       * Downpayment
       * @description Down payment.
       */
      downpayment: components['schemas']['Money'] | null;
      /**
       * Apr
       * @description APR, percent.
       */
      apr: string | null;
      /**
       * Term Length
       * @description Term, in `term_unit`s.
       */
      term_length: number | null;
      /** @description Unit of `term_length`. */
      term_unit: components['schemas']['TermUnit'] | null;
      /**
       * Is Locked
       * @description Whether the lender has locked the loan.
       */
      is_locked: boolean;
      /**
       * Is Delinquent
       * @description Whether payments are behind.
       */
      is_delinquent: boolean | null;
      /**
       * Bank Name
       * @description The lending bank's name.
       */
      bank_name: string | null;
      /**
       * Date Created
       * Format: date-time
       * @description When the loan was created.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
      /**
       * Date Approved
       * @description When it was approved.
       */
      date_approved: string | null;
      /**
       * Date Funded
       * @description When it was funded.
       */
      date_funded: string | null;
      /**
       * Is Escrow
       * @description Whether funds are held in escrow.
       */
      is_escrow: boolean;
      /**
       * Items Requested
       * @description What the borrower is buying.
       */
      items_requested: string | null;
      /**
       * Stipulation Url
       * @description Where to provide documents the lender needs.
       */
      stipulation_url: string | null;
      /**
       * Contract Url
       * @description The loan contract.
       */
      contract_url: string | null;
      /** @description What the caller may do now. */
      actions: components['schemas']['LoanActions'];
    };
    /**
     * OrderActions
     * @description What the caller may do with the order now.
     */
    OrderActions: {
      /**
       * Approve
       * @description Approve the order (the customer).
       */
      approve: boolean;
      /**
       * Cancel
       * @description Cancel it.
       */
      cancel: boolean;
      /**
       * Pay
       * @description Pay the merchant.
       */
      pay: boolean;
      /**
       * Refund
       * @description Refund it.
       */
      refund: boolean;
      /**
       * Send
       * @description Send it to the customer to approve.
       */
      send: boolean;
      /**
       * Ship
       * @description Mark it shipped.
       */
      ship: boolean;
      /**
       * Sdk Callback
       * @description Report the lender SDK's result.
       */
      sdk_callback: boolean;
      /**
       * Sdk Params
       * @description Get parameters for the lender's SDK.
       */
      sdk_params: boolean;
      /**
       * Update
       * @description Change the order.
       */
      update: boolean;
      /**
       * Delete
       * @description Delete the order.
       */
      delete: boolean;
    };
    /**
     * OrderDetail
     * @description An order with its items and available actions.
     */
    OrderDetail: {
      /**
       * Id
       * Format: uuid
       * @description Order identifier.
       */
      id: string;
      /** @description Where the order is. */
      status: components['schemas']['OrderStatus'];
      /** @description The customer's account. */
      customer: components['schemas']['UserSummary'];
      /**
       * Merchant Id
       * Format: uuid
       * @description The merchant.
       */
      merchant_id: string;
      /**
       * Lead Id
       * @description The lead it came from, if any.
       */
      lead_id: string | null;
      /**
       * Loan Id
       * @description The loan paying for it, if any.
       */
      loan_id: string | null;
      /**
       * Purchase Order
       * @description The merchant's purchase order number.
       */
      purchase_order: string | null;
      /**
       * Reference Id
       * @description The merchant's reference.
       */
      reference_id: string | null;
      /**
       * Alternate Id
       * @description Another reference, e.g. from an integration.
       */
      alternate_id: string | null;
      /**
       * Service Date
       * @description When goods were delivered or work done.
       */
      service_date: string | null;
      /**
       * Tax
       * @description Tax.
       */
      tax: components['schemas']['Money'];
      /**
       * Shipping
       * @description Shipping.
       */
      shipping: components['schemas']['Money'];
      /**
       * Discount
       * @description Discount.
       */
      discount: components['schemas']['Money'];
      /**
       * Fee
       * @description Fee passed on to the customer.
       */
      fee: components['schemas']['Money'];
      /**
       * Total
       * @description Total: items + tax + shipping + fee − discount.
       */
      total: components['schemas']['Money'];
      /**
       * Date Created
       * Format: date-time
       * @description When the order was created.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
      /**
       * Date Approved
       * @description When the customer approved it.
       */
      date_approved: string | null;
      /**
       * Date Shipped
       * @description When it shipped.
       */
      date_shipped: string | null;
      /**
       * Date Paid
       * @description When the merchant was paid.
       */
      date_paid: string | null;
      /**
       * Date Cancelled
       * @description When it was cancelled.
       */
      date_cancelled: string | null;
      /**
       * Date Refunded
       * @description When it was refunded.
       */
      date_refunded: string | null;
      /**
       * Items
       * @description The order's lines.
       */
      items: components['schemas']['OrderItem'][];
      /**
       * Parts
       * @description Installed parts, once shipped.
       */
      parts: components['schemas']['OrderPart'][];
      /**
       * Subtotal
       * @description Sum of the items.
       */
      subtotal: components['schemas']['Money'];
      /**
       * Errors
       * @description Problems reported when sending, if any.
       */
      errors: unknown | null;
      /**
       * Approval Url
       * @description Where the lender asks the customer to approve.
       */
      approval_url: string | null;
      /**
       * Order Url
       * @description The customer's page for the order. Includes the customer's login token when the caller is the customer, staff or an admin of the merchant's business.
       */
      order_url: string | null;
      /** @description What the caller may do now. */
      actions: components['schemas']['OrderActions'];
    };
    /**
     * OrderItem
     * @description A line on an order.
     */
    OrderItem: {
      /**
       * Id
       * Format: uuid
       * @description Item identifier.
       */
      id: string;
      /**
       * Reference Id
       * @description The merchant's reference.
       */
      reference_id: string | null;
      /**
       * Description
       * @description What it is.
       */
      description: string;
      /**
       * Quantity
       * @description How many.
       */
      quantity: number;
      /**
       * Price
       * @description Price per unit.
       */
      price: components['schemas']['Money'];
      /**
       * Amount
       * @description `price` × `quantity`.
       */
      amount: components['schemas']['Money'];
      /**
       * Brand
       * @description Brand.
       */
      brand: string | null;
      /** @description New, refurbished or used. */
      condition: components['schemas']['OrderItemCondition'];
      /**
       * Sku
       * @description Stock keeping unit.
       */
      sku: string | null;
      /**
       * Date Created
       * Format: date-time
       * @description When the item was added.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
    };
    /**
     * OrderItemCondition
     * @description Condition of an item.
     *
     *     - `new`: New
     *     - `refurbished`: Refurbished
     *     - `used`: Used
     * @enum {string}
     */
    OrderItemCondition: 'new' | 'refurbished' | 'used';
    /**
     * OrderPart
     * @description An installed part, recorded when the order shipped.
     */
    OrderPart: {
      /**
       * Model
       * @description Model number.
       */
      model: string;
      /**
       * Serial
       * @description Serial number.
       */
      serial: string;
    };
    /**
     * OrderStatus
     * @description Where the order is.
     *
     *     - `pending`: Pending
     *     - `sent`: Sent to Customer
     *     - `approving`: Approving
     *     - `approved`: Approved
     *     - `shipped`: Shipped
     *     - `processing`: Processing
     *     - `paid`: Paid
     *     - `paid_merchant`: Paid Merchant
     *     - `cancelling`: Cancelling
     *     - `cancelled`: Cancelled
     *     - `refunding`: Refunding
     *     - `refunded`: Refunded
     *     Transitions (action: from → to):
     *
     *     - `approve`: `approving`, `sent` → `approving`
     *     - `cancel`: `approved`, `approving`, `pending`, `sent`, `shipped` → `cancelling`
     *     - `pay`: `pending`, `sent` → `processing`
     *     - `process`: `approved`, `shipped` → `processing`
     *     - `process_refund`: `refunding` → `refunded`
     *     - `refund`: `paid`, `processing` → `refunding`
     *     - `sdk_callback`: `approving`, `sent` → `approved`
     *     - `sdk_params`: `approving`, `sent` → `approving`
     *     - `send`: `pending`, `sent` → `sent`
     *     - `settle_coveredcare`: `paid` → `paid`
     *     - `ship`: `approved` → `shipped`
     *     - `withdraw_coveredcare`: `refunding` → `refunding`
     * @enum {string}
     */
    OrderStatus:
      | 'pending'
      | 'sent'
      | 'approving'
      | 'approved'
      | 'shipped'
      | 'processing'
      | 'paid'
      | 'paid_merchant'
      | 'cancelling'
      | 'cancelled'
      | 'refunding'
      | 'refunded';
    /**
     * LoanDetailWithTask
     * @description Financing from a lender, with documents and available actions. With the background task this action queued.
     */
    LoanDetailWithTask: {
      /**
       * Id
       * Format: uuid
       * @description Loan identifier.
       */
      id: string;
      /**
       * Code
       * @description The lead's short reference code.
       */
      code: string | null;
      /**
       * Lead Id
       * @description The lead it came from.
       */
      lead_id: string | null;
      /**
       * Merchant Id
       * @description The merchant.
       */
      merchant_id: string | null;
      /**
       * Product Id
       * @description The product financed, if any.
       */
      product_id: string | null;
      /**
       * Parent Id
       * @description The loan this is part of, if any.
       */
      parent_id: string | null;
      /** @description The borrower's account. */
      customer: components['schemas']['UserSummary'] | null;
      /** @description The lender. */
      originator: components['schemas']['Originator'] | null;
      /** @description The kind of financing. */
      type: components['schemas']['LoanType'];
      /** @description Where the loan is. */
      status: components['schemas']['LoanStatus'];
      /**
       * Reference Id
       * @description The lender's reference.
       */
      reference_id: string | null;
      /**
       * Approved Amount
       * @description Amount approved.
       */
      approved_amount: components['schemas']['Money'] | null;
      /**
       * Funded Amount
       * @description Amount funded.
       */
      funded_amount: components['schemas']['Money'] | null;
      /**
       * Payment
       * @description Regular payment.
       */
      payment: components['schemas']['Money'] | null;
      /** @description How often `payment` is due. */
      payment_frequency: components['schemas']['TermUnit'] | null;
      /**
       * Downpayment
       * @description Down payment.
       */
      downpayment: components['schemas']['Money'] | null;
      /**
       * Apr
       * @description APR, percent.
       */
      apr: string | null;
      /**
       * Term Length
       * @description Term, in `term_unit`s.
       */
      term_length: number | null;
      /** @description Unit of `term_length`. */
      term_unit: components['schemas']['TermUnit'] | null;
      /**
       * Is Locked
       * @description Whether the lender has locked the loan.
       */
      is_locked: boolean;
      /**
       * Is Delinquent
       * @description Whether payments are behind.
       */
      is_delinquent: boolean | null;
      /**
       * Bank Name
       * @description The lending bank's name.
       */
      bank_name: string | null;
      /**
       * Date Created
       * Format: date-time
       * @description When the loan was created.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
      /**
       * Date Approved
       * @description When it was approved.
       */
      date_approved: string | null;
      /**
       * Date Funded
       * @description When it was funded.
       */
      date_funded: string | null;
      /**
       * Is Escrow
       * @description Whether funds are held in escrow.
       */
      is_escrow: boolean;
      /**
       * Items Requested
       * @description What the borrower is buying.
       */
      items_requested: string | null;
      /**
       * Stipulation Url
       * @description Where to provide documents the lender needs.
       */
      stipulation_url: string | null;
      /**
       * Contract Url
       * @description The loan contract.
       */
      contract_url: string | null;
      /** @description What the caller may do now. */
      actions: components['schemas']['LoanActions'];
      /**
       * Task Id
       * @description The background task this request queued, to follow with `getTask`; null when nothing was queued. When it has finished, read the resource for the outcome.
       */
      task_id: string | null;
    };
    /**
     * Order
     * @description A purchase at a merchant, paid for with the customer's financing.
     */
    Order: {
      /**
       * Id
       * Format: uuid
       * @description Order identifier.
       */
      id: string;
      /** @description Where the order is. */
      status: components['schemas']['OrderStatus'];
      /** @description The customer's account. */
      customer: components['schemas']['UserSummary'];
      /**
       * Merchant Id
       * Format: uuid
       * @description The merchant.
       */
      merchant_id: string;
      /**
       * Lead Id
       * @description The lead it came from, if any.
       */
      lead_id: string | null;
      /**
       * Loan Id
       * @description The loan paying for it, if any.
       */
      loan_id: string | null;
      /**
       * Purchase Order
       * @description The merchant's purchase order number.
       */
      purchase_order: string | null;
      /**
       * Reference Id
       * @description The merchant's reference.
       */
      reference_id: string | null;
      /**
       * Alternate Id
       * @description Another reference, e.g. from an integration.
       */
      alternate_id: string | null;
      /**
       * Service Date
       * @description When goods were delivered or work done.
       */
      service_date: string | null;
      /**
       * Tax
       * @description Tax.
       */
      tax: components['schemas']['Money'];
      /**
       * Shipping
       * @description Shipping.
       */
      shipping: components['schemas']['Money'];
      /**
       * Discount
       * @description Discount.
       */
      discount: components['schemas']['Money'];
      /**
       * Fee
       * @description Fee passed on to the customer.
       */
      fee: components['schemas']['Money'];
      /**
       * Total
       * @description Total: items + tax + shipping + fee − discount.
       */
      total: components['schemas']['Money'];
      /**
       * Date Created
       * Format: date-time
       * @description When the order was created.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
      /**
       * Date Approved
       * @description When the customer approved it.
       */
      date_approved: string | null;
      /**
       * Date Shipped
       * @description When it shipped.
       */
      date_shipped: string | null;
      /**
       * Date Paid
       * @description When the merchant was paid.
       */
      date_paid: string | null;
      /**
       * Date Cancelled
       * @description When it was cancelled.
       */
      date_cancelled: string | null;
      /**
       * Date Refunded
       * @description When it was refunded.
       */
      date_refunded: string | null;
    };
    /**
     * OrderPage
     * @description A page of Order results.
     */
    OrderPage: {
      /**
       * Next
       * @description URL of the next page, or null on the last page.
       */
      next: string | null;
      /**
       * Previous
       * @description URL of the previous page, or null on the first page.
       */
      previous: string | null;
      /**
       * Results
       * @description This page's results, in order.
       */
      results: components['schemas']['Order'][];
      /**
       * Count
       * @description Matching results, when `count=true` was asked on the first page; null otherwise. At most 10000: see `count_capped`.
       */
      count: number | null;
      /**
       * Count Capped
       * @description Whether there are more results than `count`; null without `count`.
       */
      count_capped: boolean | null;
    };
    /**
     * CustomerInput
     * @description The customer, found by email or given a new account.
     */
    CustomerInput: {
      /**
       * Email
       * @description The customer's email. If no account has it, a consumer account is created (no email is sent). An email belonging to an account other than the caller's is a field error: give existing customers by `lead_id`.
       * @example ann@example.com
       */
      email: string;
      /**
       * First Name
       * @description Given name.
       */
      first_name: string;
      /**
       * Last Name
       * @description Family name.
       */
      last_name: string;
    };
    /**
     * OrderCreate
     * @description A new order. Give the merchant by `merchant_id` or `merchant_code`, and
     *     the customer by `lead_id` or `customer`. Amounts default to 0.00.
     */
    OrderCreate: {
      /**
       * Merchant Id
       * @description The merchant (its `id`). Business and ISO accounts may only use their own businesses' merchants.
       */
      merchant_id?: string | null;
      /**
       * Merchant Code
       * @description Or the merchant's public `code`, instead of `merchant_id`.
       */
      merchant_code?: string | null;
      /**
       * Lead Id
       * @description The application the order is for, which the caller can see; its applicant becomes the order's customer.
       */
      lead_id?: string | null;
      /** @description Or the customer, by email, instead of `lead_id`. */
      customer?: components['schemas']['CustomerInput'] | null;
      /**
       * Purchase Order
       * @description Your purchase order number.
       */
      purchase_order?: string | null;
      /**
       * Reference Id
       * @description Your reference.
       */
      reference_id?: string | null;
      /**
       * Service Date
       * @description When goods were delivered or work done.
       */
      service_date?: string | null;
      /**
       * Tax
       * @description Tax; not negative.
       */
      tax?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Shipping
       * @description Shipping; not negative.
       */
      shipping?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Discount
       * @description Discount; not negative.
       */
      discount?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Items
       * @description The items.
       */
      items: components['schemas']['OrderItemInput'][];
    };
    /**
     * OrderItemInput
     * @description An order line. With `id`, the existing item is updated; without, one is added.
     */
    OrderItemInput: {
      /**
       * Id
       * @description When updating: an existing item's `id`, to change that item; omit it for a new item. Ignored when creating. New items get their `id` in the response.
       */
      id?: string | null;
      /**
       * Reference Id
       * @description Your reference for the item.
       */
      reference_id?: string | null;
      /**
       * Description
       * @description What it is.
       * @example Sofa
       */
      description: string;
      /**
       * Quantity
       * @description How many; at least 1.
       * @example 1
       */
      quantity: number;
      /**
       * Price
       * @description Price per unit; more than 0.00.
       */
      price:
        | {
            amount: string | number;
            /** @enum {string} */
            currency?: 'USD';
          }
        | number
        | string;
      /**
       * Brand
       * @description Brand.
       */
      brand?: string | null;
      /**
       * Sku
       * @description Stock keeping unit.
       */
      sku?: string | null;
      /**
       * @description New (default), refurbished or used.
       * @default new
       */
      condition?: components['schemas']['OrderItemCondition'];
    };
    /**
     * OrderReplace
     * @description An order's new details, as in updateOrder, except that the items are
     *     required and omitted amounts and references are reset.
     */
    OrderReplace: {
      /**
       * Merchant Id
       * @description The merchant (its `id`). Business and ISO accounts may only use their own businesses' merchants.
       */
      merchant_id?: string | null;
      /**
       * Merchant Code
       * @description Or the merchant's public `code`, instead of `merchant_id`.
       */
      merchant_code?: string | null;
      /**
       * Lead Id
       * @description The application the order is for, which the caller can see; its applicant becomes the order's customer.
       */
      lead_id?: string | null;
      /** @description Or the customer, by email, instead of `lead_id`. */
      customer?: components['schemas']['CustomerInput'] | null;
      /**
       * Purchase Order
       * @description Your purchase order number.
       */
      purchase_order?: string | null;
      /**
       * Reference Id
       * @description Your reference.
       */
      reference_id?: string | null;
      /**
       * Service Date
       * @description When goods were delivered or work done.
       */
      service_date?: string | null;
      /**
       * Tax
       * @description Tax; not negative.
       */
      tax?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Shipping
       * @description Shipping; not negative.
       */
      shipping?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Discount
       * @description Discount; not negative.
       */
      discount?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Items
       * @description The order's complete list of items.
       */
      items: components['schemas']['OrderItemInput'][];
    };
    /**
     * OrderUpdate
     * @description Changes to an order. Omitted fields are left unchanged.
     */
    OrderUpdate: {
      /**
       * Merchant Id
       * @description The merchant (its `id`). Business and ISO accounts may only use their own businesses' merchants.
       */
      merchant_id?: string | null;
      /**
       * Merchant Code
       * @description Or the merchant's public `code`, instead of `merchant_id`.
       */
      merchant_code?: string | null;
      /**
       * Lead Id
       * @description The application the order is for, which the caller can see; its applicant becomes the order's customer.
       */
      lead_id?: string | null;
      /** @description Or the customer, by email, instead of `lead_id`. */
      customer?: components['schemas']['CustomerInput'] | null;
      /**
       * Purchase Order
       * @description Your purchase order number.
       */
      purchase_order?: string | null;
      /**
       * Reference Id
       * @description Your reference.
       */
      reference_id?: string | null;
      /**
       * Service Date
       * @description When goods were delivered or work done.
       */
      service_date?: string | null;
      /**
       * Tax
       * @description Tax; not negative.
       */
      tax?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Shipping
       * @description Shipping; not negative.
       */
      shipping?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Discount
       * @description Discount; not negative.
       */
      discount?:
        | (
            | {
                amount: string | number;
                /** @enum {string} */
                currency?: 'USD';
              }
            | number
            | string
          )
        | null;
      /**
       * Items
       * @description The order's complete list of items: items with an `id` are updated, items without are added and items left out are removed. Omit it to keep the items as they are.
       */
      items?: components['schemas']['OrderItemInput'][] | null;
    };
    /**
     * OrderDetailWithTask
     * @description An order with its items and available actions. With the background task this action queued.
     */
    OrderDetailWithTask: {
      /**
       * Id
       * Format: uuid
       * @description Order identifier.
       */
      id: string;
      /** @description Where the order is. */
      status: components['schemas']['OrderStatus'];
      /** @description The customer's account. */
      customer: components['schemas']['UserSummary'];
      /**
       * Merchant Id
       * Format: uuid
       * @description The merchant.
       */
      merchant_id: string;
      /**
       * Lead Id
       * @description The lead it came from, if any.
       */
      lead_id: string | null;
      /**
       * Loan Id
       * @description The loan paying for it, if any.
       */
      loan_id: string | null;
      /**
       * Purchase Order
       * @description The merchant's purchase order number.
       */
      purchase_order: string | null;
      /**
       * Reference Id
       * @description The merchant's reference.
       */
      reference_id: string | null;
      /**
       * Alternate Id
       * @description Another reference, e.g. from an integration.
       */
      alternate_id: string | null;
      /**
       * Service Date
       * @description When goods were delivered or work done.
       */
      service_date: string | null;
      /**
       * Tax
       * @description Tax.
       */
      tax: components['schemas']['Money'];
      /**
       * Shipping
       * @description Shipping.
       */
      shipping: components['schemas']['Money'];
      /**
       * Discount
       * @description Discount.
       */
      discount: components['schemas']['Money'];
      /**
       * Fee
       * @description Fee passed on to the customer.
       */
      fee: components['schemas']['Money'];
      /**
       * Total
       * @description Total: items + tax + shipping + fee − discount.
       */
      total: components['schemas']['Money'];
      /**
       * Date Created
       * Format: date-time
       * @description When the order was created.
       */
      date_created: string;
      /**
       * Date Updated
       * Format: date-time
       * @description When it last changed.
       */
      date_updated: string;
      /**
       * Date Approved
       * @description When the customer approved it.
       */
      date_approved: string | null;
      /**
       * Date Shipped
       * @description When it shipped.
       */
      date_shipped: string | null;
      /**
       * Date Paid
       * @description When the merchant was paid.
       */
      date_paid: string | null;
      /**
       * Date Cancelled
       * @description When it was cancelled.
       */
      date_cancelled: string | null;
      /**
       * Date Refunded
       * @description When it was refunded.
       */
      date_refunded: string | null;
      /**
       * Items
       * @description The order's lines.
       */
      items: components['schemas']['OrderItem'][];
      /**
       * Parts
       * @description Installed parts, once shipped.
       */
      parts: components['schemas']['OrderPart'][];
      /**
       * Subtotal
       * @description Sum of the items.
       */
      subtotal: components['schemas']['Money'];
      /**
       * Errors
       * @description Problems reported when sending, if any.
       */
      errors: unknown | null;
      /**
       * Approval Url
       * @description Where the lender asks the customer to approve.
       */
      approval_url: string | null;
      /**
       * Order Url
       * @description The customer's page for the order. Includes the customer's login token when the caller is the customer, staff or an admin of the merchant's business.
       */
      order_url: string | null;
      /** @description What the caller may do now. */
      actions: components['schemas']['OrderActions'];
      /**
       * Task Id
       * @description The background task this request queued, to follow with `getTask`; null when nothing was queued. When it has finished, read the resource for the outcome.
       */
      task_id: string | null;
    };
    /**
     * ApproveInput
     * @description The offer the customer chose, when there is a choice.
     */
    ApproveInput: {
      /**
       * Offer Id
       * @description One of the order's offers (`listOffers?order=`). Required for lenders that verify a one-time passcode, where it must be `otp_valid`.
       */
      offer_id?: string | null;
    };
    /**
     * PartInput
     * @description An installed unit.
     */
    PartInput: {
      /**
       * Model
       * @description Model number.
       */
      model: string;
      /**
       * Serial
       * @description Serial number.
       */
      serial: string;
    };
    /**
     * ShipInput
     * @description Install details, when the lender needs them to fund the order.
     */
    ShipInput: {
      /**
       * Service Date
       * @description The day the job was completed; not in the future. Defaults to today when `parts` are sent.
       */
      service_date?: string | null;
      /**
       * Parts
       * @description Model and serial of each installed unit, replacing any sent before. Required when the lender needs them.
       */
      parts?: components['schemas']['PartInput'][] | null;
    };
    /**
     * Task
     * @description A background task an action started. Only its state is reported, never
     *     its result: read the resource it worked on for the outcome.
     */
    Task: {
      /**
       * Id
       * @description The task's id, as an action's `task_id` gave it.
       */
      id: string;
      /** @description Where the task is. */
      state: components['schemas']['TaskState'];
      /** @description How far a running task is, when it reports it; otherwise null. */
      progress: components['schemas']['TaskProgress'] | null;
    };
    /**
     * TaskProgress
     * @description How far a running task is, in its own steps.
     */
    TaskProgress: {
      /**
       * Current
       * @description Steps done.
       */
      current: number;
      /**
       * Total
       * @description Steps in all.
       */
      total: number;
    };
    /**
     * TaskState
     * @description Where a background task is.
     *
     *     - `queued`: Waiting to run. Unknown and expired task ids also report this.
     *     - `running`: Running; `progress` may say how far it is.
     *     - `retrying`: Failed for now and will be tried again.
     *     - `succeeded`: Finished. This doesn't say what happened: read the resource.
     *     - `failed`: Stopped with an error, or was cancelled.
     * @enum {string}
     */
    TaskState: 'queued' | 'running' | 'retrying' | 'succeeded' | 'failed';
    /**
     * StatusWebhook
     * @description Sent to a lead's `callback_url` when the lead, or one of its loans or
     *     orders, changes status.
     */
    StatusWebhook: {
      /** @description What changed. */
      type: components['schemas']['WebhookType'];
      /**
       * Id
       * Format: uuid
       * @description The lead's, loan's or order's `id`; fetch it with getLead, getLoan or getOrder for the details.
       */
      id: string;
      /**
       * Status
       * @description Its status: a `LeadStatus`, `LoanStatus` or `OrderStatus` value, per `type`.
       */
      status:
        | components['schemas']['LeadStatus']
        | components['schemas']['LoanStatus']
        | components['schemas']['OrderStatus'];
      /**
       * Reference Id
       * @description Orders only: the merchant's order reference (the order's `reference_id`), which may be null. Not sent for leads and loans.
       */
      reference_id?: string | null;
    };
    /**
     * WebhookType
     * @description What changed.
     *
     *     - `lead`: The lead itself.
     *     - `loan`: A loan from one of the lead's offers.
     *     - `order`: An order for one of the lead's loans.
     * @enum {string}
     */
    WebhookType: 'lead' | 'loan' | 'order';
  };
  responses: {
    /**
     * @description Error codes:
     *
     *     - `token_blacklisted`: The JWT was valid but has been revoked.
     *     - `account_locked`: A password login (`createToken` or HTTP Basic) for an account that has had 5 failed logins; it unlocks after an hour.
     */
    Forbidden: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        'application/json': components['schemas']['ErrorResponse'];
      };
    };
    /**
     * @description Error codes:
     *
     *     - `token_blacklisted`: The JWT was valid but has been revoked.
     *     - `account_locked`: A password login (`createToken` or HTTP Basic) for an account that has had 5 failed logins; it unlocks after an hour.
     *     - `csrf_failed`: Session-authenticated request with an unsafe method and no valid `X-CSRFToken` header.
     */
    ForbiddenCsrfFailed: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        'application/json': components['schemas']['ErrorResponse'];
      };
    };
    /**
     * @description Error codes:
     *
     *     - `token_blacklisted`: The JWT was valid but has been revoked.
     *     - `account_locked`: A password login (`createToken` or HTTP Basic) for an account that has had 5 failed logins; it unlocks after an hour.
     *     - `csrf_failed`: Session-authenticated request with an unsafe method and no valid `X-CSRFToken` header.
     *     - `permission_denied`: Authenticated, but the caller's role or ownership does not allow this operation, or the object's state doesn't allow editing or deleting it.
     */
    ForbiddenCsrfFailedPermissionDenied: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        'application/json': components['schemas']['ErrorResponse'];
      };
    };
    /**
     * @description Error codes:
     *
     *     - `token_blacklisted`: The JWT was valid but has been revoked.
     *     - `account_locked`: A password login (`createToken` or HTTP Basic) for an account that has had 5 failed logins; it unlocks after an hour.
     *     - `csrf_failed`: Session-authenticated request with an unsafe method and no valid `X-CSRFToken` header.
     *     - `transition_not_allowed`: The action (`POST /{id}/<action>`) is not available: the object is in the wrong state, a precondition failed, or the caller's role may not perform it.
     */
    ForbiddenCsrfFailedTransitionNotAllowed: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        'application/json': components['schemas']['ErrorResponse'];
      };
    };
    /**
     * @description Error codes:
     *
     *     - `token_blacklisted`: The JWT was valid but has been revoked.
     *     - `account_locked`: A password login (`createToken` or HTTP Basic) for an account that has had 5 failed logins; it unlocks after an hour.
     *     - `permission_denied`: Authenticated, but the caller's role or ownership does not allow this operation, or the object's state doesn't allow editing or deleting it.
     */
    ForbiddenPermissionDenied: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        'application/json': components['schemas']['ErrorResponse'];
      };
    };
    /**
     * @description Error codes:
     *
     *     - `token_blacklisted`: The JWT was valid but has been revoked.
     *     - `account_locked`: A password login (`createToken` or HTTP Basic) for an account that has had 5 failed logins; it unlocks after an hour.
     *     - `transition_not_allowed`: The action (`POST /{id}/<action>`) is not available: the object is in the wrong state, a precondition failed, or the caller's role may not perform it.
     */
    ForbiddenTransitionNotAllowed: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        'application/json': components['schemas']['ErrorResponse'];
      };
    };
    /**
     * @description Error codes:
     *
     *     - `account_locked`: A password login (`createToken` or HTTP Basic) for an account that has had 5 failed logins; it unlocks after an hour.
     */
    ForbiddenWithoutTokenBlacklisted: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        'application/json': components['schemas']['ErrorResponse'];
      };
    };
    /**
     * @description Error codes:
     *
     *     - `not_found`: No such path, or no object with that ID that the caller can see. Objects outside the caller's scope are reported as not found.
     */
    NotFound: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        'application/json': components['schemas']['ErrorResponse'];
      };
    };
    /**
     * @description Error codes:
     *
     *     - `not_found`: No such path, or no object with that ID that the caller can see. Objects outside the caller's scope are reported as not found.
     *     - `as_low_as_unavailable`: None of the merchant's lending programs offers an "as low as" estimate for the amount.
     */
    NotFoundAsLowAsUnavailable: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        'application/json': components['schemas']['ErrorResponse'];
      };
    };
    /**
     * @description Error codes:
     *
     *     - `server_error`: Unexpected failure. It has been reported; retrying may succeed.
     */
    ServerError: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        'application/json': components['schemas']['ErrorResponse'];
      };
    };
    /**
     * @description Error codes:
     *
     *     - `throttled`: Rate limit exceeded. The `Retry-After` header gives the number of seconds to wait.
     */
    TooManyRequests: {
      headers: {
        /** @description Seconds to wait before retrying. */
        'Retry-After'?: number;
        [name: string]: unknown;
      };
      content: {
        'application/json': components['schemas']['ErrorResponse'];
      };
    };
    /**
     * @description Error codes:
     *
     *     - `not_authenticated`: The route requires authentication and the request carried no credentials.
     *     - `authentication_failed`: Credentials were sent but rejected: unknown, malformed or expired token, wrong username or password, or an inactive user. `detail` carries the specific reason, e.g. "Token has expired.".
     */
    Unauthorized: {
      headers: {
        /** @description The authentication schemes the API accepts. */
        'WWW-Authenticate'?: string;
        [name: string]: unknown;
      };
      content: {
        'application/json': components['schemas']['ErrorResponse'];
      };
    };
    /**
     * @description Error codes:
     *
     *     - `authentication_failed`: Credentials were sent but rejected: unknown, malformed or expired token, wrong username or password, or an inactive user. `detail` carries the specific reason, e.g. "Token has expired.".
     */
    UnauthorizedWithoutNotAuthenticated: {
      headers: {
        /** @description The authentication schemes the API accepts. */
        'WWW-Authenticate'?: string;
        [name: string]: unknown;
      };
      content: {
        'application/json': components['schemas']['ErrorResponse'];
      };
    };
    /**
     * @description Error codes:
     *
     *     - `unsupported_media_type`: The request had a body that was not declared as JSON.
     */
    UnsupportedMediaType: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        'application/json': components['schemas']['ErrorResponse'];
      };
    };
  };
  parameters: never;
  requestBodies: never;
  headers: never;
  pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
  createToken: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['TokenCreate'];
      };
    };
    responses: {
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
           *     }
           */
          'application/json': components['schemas']['Token'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      403: components['responses']['ForbiddenWithoutTokenBlacklisted'];
      415: components['responses']['UnsupportedMediaType'];
      429: components['responses']['TooManyRequests'];
      500: components['responses']['ServerError'];
    };
  };
  refreshToken: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['TokenInput'];
      };
    };
    responses: {
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
           *     }
           */
          'application/json': components['schemas']['Token'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  verifyToken: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['TokenInput'];
      };
    };
    responses: {
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
           *     }
           */
          'application/json': components['schemas']['Token'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  createOtp: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['OTPCreate'];
      };
    };
    responses: {
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "4f2c1a9e-8d3b-4c6a-9e2f-1b7d5a3c8e90",
           *       "status": "pending",
           *       "channel": "sms",
           *       "date_created": "2026-12-02T15:04:05.123456+00:00",
           *       "date_updated": "2026-12-02T15:04:05.123456+00:00"
           *     }
           */
          'application/json': components['schemas']['OTP'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['UnauthorizedWithoutNotAuthenticated'];
      403: components['responses']['ForbiddenCsrfFailedPermissionDenied'];
      415: components['responses']['UnsupportedMediaType'];
      429: components['responses']['TooManyRequests'];
      500: components['responses']['ServerError'];
    };
  };
  getOtp: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The passcode's `id`, from `createOtp`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "4f2c1a9e-8d3b-4c6a-9e2f-1b7d5a3c8e90",
           *       "status": "pending",
           *       "channel": "sms",
           *       "date_created": "2026-12-02T15:04:05.123456+00:00",
           *       "date_updated": "2026-12-02T15:04:05.123456+00:00"
           *     }
           */
          'application/json': components['schemas']['OTP'];
        };
      };
      401: components['responses']['UnauthorizedWithoutNotAuthenticated'];
      403: components['responses']['ForbiddenPermissionDenied'];
      404: components['responses']['NotFound'];
      429: components['responses']['TooManyRequests'];
      500: components['responses']['ServerError'];
    };
  };
  verifyOtp: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The passcode's `id`, from `createOtp`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['OTPVerify'];
      };
    };
    responses: {
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
           *     }
           */
          'application/json': components['schemas']['OTPToken'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['UnauthorizedWithoutNotAuthenticated'];
      403: components['responses']['ForbiddenCsrfFailedPermissionDenied'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      429: components['responses']['TooManyRequests'];
      500: components['responses']['ServerError'];
    };
  };
  createUser: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['UserCreate'];
      };
    };
    responses: {
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "ann",
           *       "username": "ann",
           *       "email": "ann@example.com",
           *       "first_name": "Ann",
           *       "last_name": "Smith",
           *       "date_joined": "2026-01-15T09:30:00+00:00",
           *       "settings": {
           *         "account_type": "business",
           *         "language": "en",
           *         "timezone": "America/Chicago"
           *       }
           *     }
           */
          'application/json': components['schemas']['UserDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['UnauthorizedWithoutNotAuthenticated'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  getCurrentUser: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "ann",
           *       "username": "ann",
           *       "email": "ann@example.com",
           *       "first_name": "Ann",
           *       "last_name": "Smith",
           *       "date_joined": "2026-01-15T09:30:00+00:00",
           *       "settings": {
           *         "account_type": "business",
           *         "language": "en",
           *         "timezone": "America/Chicago"
           *       }
           *     }
           */
          'application/json': components['schemas']['UserDetail'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      500: components['responses']['ServerError'];
    };
  };
  replaceCurrentUser: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['UserReplace'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "ann",
           *       "username": "ann",
           *       "email": "ann@example.com",
           *       "first_name": "Ann",
           *       "last_name": "Smith",
           *       "date_joined": "2026-01-15T09:30:00+00:00",
           *       "settings": {
           *         "account_type": "business",
           *         "language": "en",
           *         "timezone": "America/Chicago"
           *       }
           *     }
           */
          'application/json': components['schemas']['UserDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  updateCurrentUser: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['UserUpdate'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "ann",
           *       "username": "ann",
           *       "email": "ann@example.com",
           *       "first_name": "Ann",
           *       "last_name": "Smith",
           *       "date_joined": "2026-01-15T09:30:00+00:00",
           *       "settings": {
           *         "account_type": "business",
           *         "language": "en",
           *         "timezone": "America/Chicago"
           *       }
           *     }
           */
          'application/json': components['schemas']['UserDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  getUserSettings: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "account_type": "business",
           *       "language": "en",
           *       "timezone": "America/Chicago"
           *     }
           */
          'application/json': components['schemas']['UserSettings'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      500: components['responses']['ServerError'];
    };
  };
  replaceUserSettings: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['SettingsReplace'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "account_type": "business",
           *       "language": "en",
           *       "timezone": "America/Chicago"
           *     }
           */
          'application/json': components['schemas']['UserSettings'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  updateUserSettings: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['SettingsInput'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "account_type": "business",
           *       "language": "en",
           *       "timezone": "America/Chicago"
           *     }
           */
          'application/json': components['schemas']['UserSettings'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  listTimezones: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example [
           *       {
           *         "name": "America/Chicago",
           *         "label": "America/Chicago"
           *       },
           *       {
           *         "name": "America/New_York",
           *         "label": "America/New York"
           *       }
           *     ]
           */
          'application/json': components['schemas']['Timezone'][];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      500: components['responses']['ServerError'];
    };
  };
  validatePassword: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['PasswordInput'];
      };
    };
    responses: {
      /** @description No Content */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['UnauthorizedWithoutNotAuthenticated'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  listAddresses: {
    parameters: {
      query?: {
        /** @description Only addresses of these types. Repeat the parameter to match any of several values (up to 50). */
        type?: components['schemas']['AddressType'][] | null;
        /** @description Only addresses in these states. Repeat the parameter to match any of several values (up to 50). */
        state?: components['schemas']['USState'][] | null;
        /** @description Only primary (`true`) or non-primary (`false`) addresses. */
        primary?: boolean | null;
        /** @description Case-insensitive search: matches results whose `street1`, `street2`, `city`, `state`, `zip` contains it. */
        q?: string | null;
        /** @description Only results added at or after this ISO 8601 date or datetime. */
        date_added__gte?: string | null;
        /** @description Only results added before this ISO 8601 date or datetime. */
        date_added__lt?: string | null;
        /** @description Only results updated at or after this ISO 8601 date or datetime. */
        date_updated__gte?: string | null;
        /** @description Only results updated before this ISO 8601 date or datetime. */
        date_updated__lt?: string | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `-date_updated` (default), `date_updated`, `-date_added`, `date_added`. A cursor only works with the ordering it was issued for. */
        ordering?: ('-date_updated' | 'date_updated' | '-date_added' | 'date_added') | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "id": "8c6f1d2e-3a4b-4c5d-9e8f-7a6b5c4d3e2f",
           *           "user": {
           *             "id": "ann",
           *             "username": "ann",
           *             "email": "ann@example.com",
           *             "first_name": "Ann",
           *             "last_name": "Smith"
           *           },
           *           "type": "residential",
           *           "street1": "123 Main St",
           *           "street2": "Apt 4",
           *           "city": "Austin",
           *           "state": "TX",
           *           "zip": "78701",
           *           "primary": true,
           *           "date_added": "2026-01-15T09:30:00+00:00",
           *           "date_updated": "2026-01-15T09:30:00+00:00"
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['AddressPage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      500: components['responses']['ServerError'];
    };
  };
  createAddress: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['AddressCreate'];
      };
    };
    responses: {
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "8c6f1d2e-3a4b-4c5d-9e8f-7a6b5c4d3e2f",
           *       "user": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "type": "residential",
           *       "street1": "123 Main St",
           *       "street2": "Apt 4",
           *       "city": "Austin",
           *       "state": "TX",
           *       "zip": "78701",
           *       "primary": true,
           *       "date_added": "2026-01-15T09:30:00+00:00",
           *       "date_updated": "2026-01-15T09:30:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Address'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  getAddress: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The address's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "8c6f1d2e-3a4b-4c5d-9e8f-7a6b5c4d3e2f",
           *       "user": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "type": "residential",
           *       "street1": "123 Main St",
           *       "street2": "Apt 4",
           *       "city": "Austin",
           *       "state": "TX",
           *       "zip": "78701",
           *       "primary": true,
           *       "date_added": "2026-01-15T09:30:00+00:00",
           *       "date_updated": "2026-01-15T09:30:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Address'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  makeAddressPrimary: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The address's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "8c6f1d2e-3a4b-4c5d-9e8f-7a6b5c4d3e2f",
           *       "user": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "type": "residential",
           *       "street1": "123 Main St",
           *       "street2": "Apt 4",
           *       "city": "Austin",
           *       "state": "TX",
           *       "zip": "78701",
           *       "primary": true,
           *       "date_added": "2026-01-15T09:30:00+00:00",
           *       "date_updated": "2026-01-15T09:30:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Address'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedPermissionDenied'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  listPhones: {
    parameters: {
      query?: {
        /** @description Only numbers of these kinds. Repeat the parameter to match any of several values (up to 50). */
        type?: components['schemas']['PhoneNumberType'][] | null;
        /** @description Only verified (`true`) or unverified (`false`) numbers. */
        verified?: boolean | null;
        /** @description Only primary (`true`) or non-primary (`false`) numbers. */
        primary?: boolean | null;
        /** @description Case-insensitive search: matches results whose `number` contains it. */
        q?: string | null;
        /** @description Only results added at or after this ISO 8601 date or datetime. */
        date_added__gte?: string | null;
        /** @description Only results added before this ISO 8601 date or datetime. */
        date_added__lt?: string | null;
        /** @description Only results updated at or after this ISO 8601 date or datetime. */
        date_updated__gte?: string | null;
        /** @description Only results updated before this ISO 8601 date or datetime. */
        date_updated__lt?: string | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `-date_updated` (default), `date_updated`, `-date_added`, `date_added`. A cursor only works with the ordering it was issued for. */
        ordering?: ('-date_updated' | 'date_updated' | '-date_added' | 'date_added') | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "id": "5b4a3c2d-1e0f-4a9b-8c7d-6e5f4a3b2c1d",
           *           "user": {
           *             "id": "ann",
           *             "username": "ann",
           *             "email": "ann@example.com",
           *             "first_name": "Ann",
           *             "last_name": "Smith"
           *           },
           *           "number": "+15125550123",
           *           "type": "mobile",
           *           "verified": true,
           *           "primary": true,
           *           "date_added": "2026-01-15T09:30:00+00:00",
           *           "date_updated": "2026-01-15T09:30:00+00:00"
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['PhonePage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      500: components['responses']['ServerError'];
    };
  };
  createPhone: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['PhoneCreate'];
      };
    };
    responses: {
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "5b4a3c2d-1e0f-4a9b-8c7d-6e5f4a3b2c1d",
           *       "user": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "number": "+15125550123",
           *       "type": "mobile",
           *       "verified": true,
           *       "primary": true,
           *       "date_added": "2026-01-15T09:30:00+00:00",
           *       "date_updated": "2026-01-15T09:30:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Phone'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  validatePhone: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['PhoneNumberInput'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "number": "+15125550123"
           *     }
           */
          'application/json': components['schemas']['PhoneNumberOutput'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['UnauthorizedWithoutNotAuthenticated'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  getPhone: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The phone number's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "5b4a3c2d-1e0f-4a9b-8c7d-6e5f4a3b2c1d",
           *       "user": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "number": "+15125550123",
           *       "type": "mobile",
           *       "verified": true,
           *       "primary": true,
           *       "date_added": "2026-01-15T09:30:00+00:00",
           *       "date_updated": "2026-01-15T09:30:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Phone'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  makePhonePrimary: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The phone number's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "5b4a3c2d-1e0f-4a9b-8c7d-6e5f4a3b2c1d",
           *       "user": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "number": "+15125550123",
           *       "type": "mobile",
           *       "verified": true,
           *       "primary": true,
           *       "date_added": "2026-01-15T09:30:00+00:00",
           *       "date_updated": "2026-01-15T09:30:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Phone'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedPermissionDenied'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  listEmails: {
    parameters: {
      query?: {
        /** @description Only verified (`true`) or unverified (`false`) addresses. */
        verified?: boolean | null;
        /** @description Only primary (`true`) or non-primary (`false`) addresses. */
        primary?: boolean | null;
        /** @description Case-insensitive search: matches results whose `email` contains it. */
        q?: string | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `email` (default), `-email`. A cursor only works with the ordering it was issued for. */
        ordering?: ('email' | '-email') | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "id": "ann@example.com",
           *           "user": {
           *             "id": "ann",
           *             "username": "ann",
           *             "email": "ann@example.com",
           *             "first_name": "Ann",
           *             "last_name": "Smith"
           *           },
           *           "email": "ann@example.com",
           *           "verified": true,
           *           "primary": true
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['EmailPage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      500: components['responses']['ServerError'];
    };
  };
  createEmail: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['EmailCreate'];
      };
    };
    responses: {
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "ann@example.com",
           *       "user": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "email": "ann@example.com",
           *       "verified": true,
           *       "primary": true
           *     }
           */
          'application/json': components['schemas']['Email'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  validateEmail: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['EmailInput'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "email": "ann@example.com"
           *     }
           */
          'application/json': components['schemas']['EmailInput'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['UnauthorizedWithoutNotAuthenticated'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  confirmEmail: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['EmailConfirmationInput'];
      };
    };
    responses: {
      /** @description No Content */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['UnauthorizedWithoutNotAuthenticated'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  getEmail: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The email address (its `id`). */
        email: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "ann@example.com",
           *       "user": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "email": "ann@example.com",
           *       "verified": true,
           *       "primary": true
           *     }
           */
          'application/json': components['schemas']['Email'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  makeEmailPrimary: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The email address (its `id`). */
        email: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "ann@example.com",
           *       "user": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "email": "ann@example.com",
           *       "verified": true,
           *       "primary": true
           *     }
           */
          'application/json': components['schemas']['Email'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedPermissionDenied'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  sendEmailConfirmation: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The email address (its `id`). */
        email: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description No Content */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedPermissionDenied'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  listBusinesses: {
    parameters: {
      query?: {
        /** @description Only businesses with these legal structures. Repeat the parameter to match any of several values (up to 50). */
        type?: components['schemas']['BusinessType'][] | null;
        /** @description Only businesses with these payments verification statuses. Repeat the parameter to match any of several values (up to 50). */
        status?: components['schemas']['CustomerStatus'][] | null;
        /** @description Only businesses with these classification ids. Repeat the parameter to match any of several values (up to 50). */
        classification?: string[] | null;
        /** @description Only results created at or after this ISO 8601 date or datetime. */
        date_created__gte?: string | null;
        /** @description Only results created before this ISO 8601 date or datetime. */
        date_created__lt?: string | null;
        /** @description Only results updated at or after this ISO 8601 date or datetime. */
        date_updated__gte?: string | null;
        /** @description Only results updated before this ISO 8601 date or datetime. */
        date_updated__lt?: string | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `-date_created` (default), `date_created`, `name`, `-name`. A cursor only works with the ordering it was issued for. */
        ordering?: ('-date_created' | 'date_created' | 'name' | '-name') | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "id": "3f2e1d0c-9b8a-4c7d-8e6f-5a4b3c2d1e0f",
           *           "name": "Acme Furniture LLC",
           *           "dba": "Acme Furniture",
           *           "type": "llc",
           *           "status": "verified",
           *           "classification": {
           *             "id": "9ed3a866-6d7a-11e5-a2a7-0eeb9d9b7c64",
           *             "name": "Retail - Furniture stores"
           *           },
           *           "address": {
           *             "id": "8c6f1d2e-3a4b-4c5d-9e8f-7a6b5c4d3e2f",
           *             "street1": "500 Congress Ave",
           *             "street2": null,
           *             "city": "Austin",
           *             "state": "TX",
           *             "zip": "78701"
           *           },
           *           "phone": {
           *             "id": "5b4a3c2d-1e0f-4a9b-8c7d-6e5f4a3b2c1d",
           *             "number": "+15125550123",
           *             "type": "landline"
           *           },
           *           "email": {
           *             "email": "hello@acme.example",
           *             "verified": true
           *           },
           *           "website": "https://acme.example",
           *           "ein": "12-3456789",
           *           "facilitator_fee": "2.50",
           *           "auto_sweep": true,
           *           "fee_passthrough": false,
           *           "allow_refunds": true,
           *           "refund_period": 30,
           *           "channel_partner": "pat",
           *           "date_created": "2025-06-01T12:00:00+00:00",
           *           "date_updated": "2026-11-20T08:15:00+00:00"
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['BusinessPage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenPermissionDenied'];
      500: components['responses']['ServerError'];
    };
  };
  getBusiness: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The business's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "3f2e1d0c-9b8a-4c7d-8e6f-5a4b3c2d1e0f",
           *       "name": "Acme Furniture LLC",
           *       "dba": "Acme Furniture",
           *       "type": "llc",
           *       "status": "verified",
           *       "classification": {
           *         "id": "9ed3a866-6d7a-11e5-a2a7-0eeb9d9b7c64",
           *         "name": "Retail - Furniture stores"
           *       },
           *       "address": {
           *         "id": "8c6f1d2e-3a4b-4c5d-9e8f-7a6b5c4d3e2f",
           *         "street1": "500 Congress Ave",
           *         "street2": null,
           *         "city": "Austin",
           *         "state": "TX",
           *         "zip": "78701"
           *       },
           *       "phone": {
           *         "id": "5b4a3c2d-1e0f-4a9b-8c7d-6e5f4a3b2c1d",
           *         "number": "+15125550123",
           *         "type": "landline"
           *       },
           *       "email": {
           *         "email": "hello@acme.example",
           *         "verified": true
           *       },
           *       "website": "https://acme.example",
           *       "ein": "12-3456789",
           *       "facilitator_fee": "2.50",
           *       "auto_sweep": true,
           *       "fee_passthrough": false,
           *       "allow_refunds": true,
           *       "refund_period": 30,
           *       "channel_partner": "pat",
           *       "date_created": "2025-06-01T12:00:00+00:00",
           *       "date_updated": "2026-11-20T08:15:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Business'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenPermissionDenied'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  listBusinessUsers: {
    parameters: {
      query?: {
        /** @description Only administrators (`true`) or other members (`false`). */
        is_admin?: boolean | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `username` (default), `-username`. A cursor only works with the ordering it was issued for. */
        ordering?: ('username' | '-username') | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path: {
        /** @description The business's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "user": {
           *             "id": "ann",
           *             "username": "ann",
           *             "email": "ann@example.com",
           *             "first_name": "Ann",
           *             "last_name": "Smith"
           *           },
           *           "is_admin": true,
           *           "is_owner": true
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['BusinessUserPage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenPermissionDenied'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  listMerchants: {
    parameters: {
      query?: {
        /** @description Only merchants of these businesses. Repeat the parameter to match any of several values (up to 50). */
        business?: string[] | null;
        /** @description Only merchants with these classification ids. Repeat the parameter to match any of several values (up to 50). */
        classification?: string[] | null;
        /** @description Only merchants with these codes. Repeat the parameter to match any of several values (up to 50). */
        code?: string[] | null;
        /** @description Only merchants with these default financing purposes. Repeat the parameter to match any of several values (up to 50). */
        loan_type?: components['schemas']['LoanPurpose'][] | null;
        /** @description Only results created at or after this ISO 8601 date or datetime. */
        date_created__gte?: string | null;
        /** @description Only results created before this ISO 8601 date or datetime. */
        date_created__lt?: string | null;
        /** @description Only results updated at or after this ISO 8601 date or datetime. */
        date_updated__gte?: string | null;
        /** @description Only results updated before this ISO 8601 date or datetime. */
        date_updated__lt?: string | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `-date_created` (default), `date_created`, `name`, `-name`. A cursor only works with the ordering it was issued for. */
        ordering?: ('-date_created' | 'date_created' | 'name' | '-name') | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *           "business_id": "3f2e1d0c-9b8a-4c7d-8e6f-5a4b3c2d1e0f",
           *           "name": "Acme Furniture Austin",
           *           "code": "acme-austin",
           *           "classification": {
           *             "id": "9ed3a866-6d7a-11e5-a2a7-0eeb9d9b7c64",
           *             "name": "Retail - Furniture stores"
           *           },
           *           "address": {
           *             "id": "8c6f1d2e-3a4b-4c5d-9e8f-7a6b5c4d3e2f",
           *             "street1": "500 Congress Ave",
           *             "street2": null,
           *             "city": "Austin",
           *             "state": "TX",
           *             "zip": "78701"
           *           },
           *           "phone": {
           *             "id": "5b4a3c2d-1e0f-4a9b-8c7d-6e5f4a3b2c1d",
           *             "number": "+15125550123",
           *             "type": "landline"
           *           },
           *           "email": {
           *             "email": "hello@acme.example",
           *             "verified": true
           *           },
           *           "loan_type": "large_purchases",
           *           "selectable_loan_type": false,
           *           "selectable_product": true,
           *           "date_created": "2025-06-01T12:00:00+00:00",
           *           "date_updated": "2026-11-20T08:15:00+00:00"
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['MerchantPage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenPermissionDenied'];
      500: components['responses']['ServerError'];
    };
  };
  searchMerchant: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The merchant's public `code`. */
        code: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          /** @description Public; cacheable for an hour. */
          'Cache-Control'?: string;
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "business": {
           *         "id": "3f2e1d0c-9b8a-4c7d-8e6f-5a4b3c2d1e0f",
           *         "name": "Acme Furniture LLC"
           *       },
           *       "name": "Acme Furniture Austin",
           *       "code": "acme-austin",
           *       "address": {
           *         "id": "8c6f1d2e-3a4b-4c5d-9e8f-7a6b5c4d3e2f",
           *         "street1": "500 Congress Ave",
           *         "street2": null,
           *         "city": "Austin",
           *         "state": "TX",
           *         "zip": "78701"
           *       },
           *       "phone": {
           *         "id": "5b4a3c2d-1e0f-4a9b-8c7d-6e5f4a3b2c1d",
           *         "number": "+15125550123",
           *         "type": "landline"
           *       },
           *       "email": {
           *         "email": "hello@acme.example",
           *         "verified": true
           *       },
           *       "loan_type": "large_purchases",
           *       "selectable_loan_type": false,
           *       "selectable_product": true,
           *       "ping_fields": {
           *         "merchant": true,
           *         "personal": {
           *           "first_name": true,
           *           "last_name": true,
           *           "email": true,
           *           "phone": true,
           *           "dob": true,
           *           "ssn": true
           *         },
           *         "address": {
           *           "street1": true,
           *           "city": true,
           *           "state": true,
           *           "zip": true
           *         },
           *         "income": {
           *           "annual_income": true
           *         }
           *       },
           *       "apply_fields": {
           *         "bank_account": {
           *           "routing_number": true,
           *           "account_number": true
           *         }
           *       }
           *     }
           */
          'application/json': components['schemas']['MerchantSearchResult'];
        };
      };
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  getMerchantAsLowAs: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The merchant's public `code`. */
        code: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['AsLowAsInput'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "html": "<p>As low as <b>$42/mo</b></p>"
           *     }
           */
          'application/json': components['schemas']['AsLowAsOutput'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      404: components['responses']['NotFoundAsLowAsUnavailable'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  getMerchant: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The merchant's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "business_id": "3f2e1d0c-9b8a-4c7d-8e6f-5a4b3c2d1e0f",
           *       "name": "Acme Furniture Austin",
           *       "code": "acme-austin",
           *       "classification": {
           *         "id": "9ed3a866-6d7a-11e5-a2a7-0eeb9d9b7c64",
           *         "name": "Retail - Furniture stores"
           *       },
           *       "address": {
           *         "id": "8c6f1d2e-3a4b-4c5d-9e8f-7a6b5c4d3e2f",
           *         "street1": "500 Congress Ave",
           *         "street2": null,
           *         "city": "Austin",
           *         "state": "TX",
           *         "zip": "78701"
           *       },
           *       "phone": {
           *         "id": "5b4a3c2d-1e0f-4a9b-8c7d-6e5f4a3b2c1d",
           *         "number": "+15125550123",
           *         "type": "landline"
           *       },
           *       "email": {
           *         "email": "hello@acme.example",
           *         "verified": true
           *       },
           *       "loan_type": "large_purchases",
           *       "selectable_loan_type": false,
           *       "selectable_product": true,
           *       "date_created": "2025-06-01T12:00:00+00:00",
           *       "date_updated": "2026-11-20T08:15:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Merchant'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenPermissionDenied'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  listClassifications: {
    parameters: {
      query?: {
        /** @description Only subcategories of these categories. Repeat the parameter to match any of several values (up to 50). */
        parent?: string[] | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `name` (default). A cursor only works with the ordering it was issued for. */
        ordering?: 'name' | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "id": "9ed3a866-6d7a-11e5-a2a7-0eeb9d9b7c64",
           *           "name": "Retail - Furniture stores",
           *           "parent_id": "9ed3a866-6d7a-11e5-a2a7-0eeb9d9b7c00"
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['ClassificationPage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      500: components['responses']['ServerError'];
    };
  };
  getClassification: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The classification's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "9ed3a866-6d7a-11e5-a2a7-0eeb9d9b7c64",
           *       "name": "Retail - Furniture stores",
           *       "parent_id": "9ed3a866-6d7a-11e5-a2a7-0eeb9d9b7c00"
           *     }
           */
          'application/json': components['schemas']['Classification'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  listSources: {
    parameters: {
      query?: {
        /** @description Only sources with these verification statuses. Repeat the parameter to match any of several values (up to 50). */
        status?: components['schemas']['FundingSourceStatus'][] | null;
        /** @description Only checking or savings accounts. Repeat the parameter to match any of several values (up to 50). */
        bank_account_type?: components['schemas']['FundingSourceBankAccountType'][] | null;
        /** @description Only results added at or after this ISO 8601 date or datetime. */
        date_created__gte?: string | null;
        /** @description Only results added before this ISO 8601 date or datetime. */
        date_created__lt?: string | null;
        /** @description Only results updated at or after this ISO 8601 date or datetime. */
        date_updated__gte?: string | null;
        /** @description Only results updated before this ISO 8601 date or datetime. */
        date_updated__lt?: string | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `-date_created` (default), `date_created`. A cursor only works with the ordering it was issued for. */
        ordering?: ('-date_created' | 'date_created') | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "id": "2a1b0c9d-8e7f-4a6b-9c5d-4e3f2a1b0c9d",
           *           "status": "verified",
           *           "type": "bank",
           *           "bank_account_type": "checking",
           *           "name": "Operating account",
           *           "bank_name": "First Bank",
           *           "date_created": "2025-06-02T10:00:00+00:00",
           *           "date_updated": "2025-06-03T10:00:00+00:00"
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['SourcePage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      500: components['responses']['ServerError'];
    };
  };
  getSource: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The funding source's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "2a1b0c9d-8e7f-4a6b-9c5d-4e3f2a1b0c9d",
           *       "status": "verified",
           *       "type": "bank",
           *       "bank_account_type": "checking",
           *       "name": "Operating account",
           *       "bank_name": "First Bank",
           *       "date_created": "2025-06-02T10:00:00+00:00",
           *       "date_updated": "2025-06-03T10:00:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Source'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  listTransfers: {
    parameters: {
      query?: {
        /** @description Only transfers with these statuses. Repeat the parameter to match any of several values (up to 50). */
        status?: components['schemas']['TransferStatus'][] | null;
        /** @description Only transfers for these orders. Repeat the parameter to match any of several values (up to 50). */
        order?: string[] | null;
        /** @description Only parts of these transfers. Repeat the parameter to match any of several values (up to 50). */
        parent?: string[] | null;
        /** @description Only transfers from these funding sources. Repeat the parameter to match any of several values (up to 50). */
        source?: string[] | null;
        /** @description Only transfers to these funding sources. Repeat the parameter to match any of several values (up to 50). */
        destination?: string[] | null;
        /** @description Only results created at or after this ISO 8601 date or datetime. */
        date_created__gte?: string | null;
        /** @description Only results created before this ISO 8601 date or datetime. */
        date_created__lt?: string | null;
        /** @description Only results updated at or after this ISO 8601 date or datetime. */
        date_updated__gte?: string | null;
        /** @description Only results updated before this ISO 8601 date or datetime. */
        date_updated__lt?: string | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `-date_created` (default), `date_created`, `-amount`, `amount`. A cursor only works with the ordering it was issued for. */
        ordering?: ('-date_created' | 'date_created' | '-amount' | 'amount') | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "id": "6f5e4d3c-2b1a-4f9e-8d7c-6b5a4f3e2d1c",
           *           "status": "processed",
           *           "amount": {
           *             "amount": "1250.00",
           *             "currency": "USD"
           *           },
           *           "source": "PayPossible",
           *           "destination": "Operating account (First Bank)",
           *           "source_id": null,
           *           "destination_id": "2a1b0c9d-8e7f-4a6b-9c5d-4e3f2a1b0c9d",
           *           "parent_id": null,
           *           "order_id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *           "date_created": "2026-11-20T08:15:00+00:00",
           *           "date_updated": "2026-11-22T08:15:00+00:00"
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['TransferPage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      500: components['responses']['ServerError'];
    };
  };
  getTransfer: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The transfer's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "6f5e4d3c-2b1a-4f9e-8d7c-6b5a4f3e2d1c",
           *       "status": "processed",
           *       "amount": {
           *         "amount": "1250.00",
           *         "currency": "USD"
           *       },
           *       "source": "PayPossible",
           *       "destination": "Operating account (First Bank)",
           *       "source_id": null,
           *       "destination_id": "2a1b0c9d-8e7f-4a6b-9c5d-4e3f2a1b0c9d",
           *       "parent_id": null,
           *       "order_id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "date_created": "2026-11-20T08:15:00+00:00",
           *       "date_updated": "2026-11-22T08:15:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Transfer'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  listProducts: {
    parameters: {
      query?: {
        /** @description Only products of these businesses. Repeat the parameter to match any of several values (up to 50). */
        business?: string[] | null;
        /** @description Only products of these merchants. Repeat the parameter to match any of several values (up to 50). */
        merchant?: string[] | null;
        /** @description Only products in these categories. Repeat the parameter to match any of several values (up to 50). */
        category?: string[] | null;
        /** @description Only products with these financing purposes. Repeat the parameter to match any of several values (up to 50). */
        purpose?: components['schemas']['LoanPurpose'][] | null;
        /** @description Only products with these codes. Repeat the parameter to match any of several values (up to 50). */
        code?: string[] | null;
        /** @description Only products with these SKUs. Repeat the parameter to match any of several values (up to 50). */
        sku?: string[] | null;
        /** @description Only products with these UPCs. Repeat the parameter to match any of several values (up to 50). */
        upc?: string[] | null;
        /** @description Case-insensitive search: matches results whose `brand`, `description`, `sku` contains it. */
        q?: string | null;
        /** @description Only results added at or after this ISO 8601 date or datetime. */
        date_created__gte?: string | null;
        /** @description Only results added before this ISO 8601 date or datetime. */
        date_created__lt?: string | null;
        /** @description Only results updated at or after this ISO 8601 date or datetime. */
        date_updated__gte?: string | null;
        /** @description Only results updated before this ISO 8601 date or datetime. */
        date_updated__lt?: string | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `sort_order` (default), `-sort_order`, `price`, `-price`, `description`, `-date_created`. A cursor only works with the ordering it was issued for. */
        ordering?:
          | ('sort_order' | '-sort_order' | 'price' | '-price' | 'description' | '-date_created')
          | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          /** @description Public; cacheable for five minutes. */
          'Cache-Control'?: string;
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "id": "4d3c2b1a-0f9e-4d8c-9b7a-6f5e4d3c2b1a",
           *           "business_id": "3f2e1d0c-9b8a-4c7d-8e6f-5a4b3c2d1e0f",
           *           "merchant_id": null,
           *           "category_id": "0a9b8c7d-6e5f-4a3b-8c1d-0e9f8a7b6c5d",
           *           "code": "sofa-3-seat",
           *           "description": "Three-seat sofa",
           *           "purpose": "large_purchases",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Acme",
           *           "sku": "SOFA-3",
           *           "upc": null,
           *           "sort_order": 1,
           *           "date_created": "2025-06-01T12:00:00+00:00",
           *           "date_updated": "2026-11-20T08:15:00+00:00"
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['ProductPage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      500: components['responses']['ServerError'];
    };
  };
  getProduct: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The product's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          /** @description Public; cacheable for five minutes. */
          'Cache-Control'?: string;
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "4d3c2b1a-0f9e-4d8c-9b7a-6f5e4d3c2b1a",
           *       "business_id": "3f2e1d0c-9b8a-4c7d-8e6f-5a4b3c2d1e0f",
           *       "merchant_id": null,
           *       "category_id": "0a9b8c7d-6e5f-4a3b-8c1d-0e9f8a7b6c5d",
           *       "code": "sofa-3-seat",
           *       "description": "Three-seat sofa",
           *       "purpose": "large_purchases",
           *       "quantity": 1,
           *       "price": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "amount": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "brand": "Acme",
           *       "sku": "SOFA-3",
           *       "upc": null,
           *       "sort_order": 1,
           *       "date_created": "2025-06-01T12:00:00+00:00",
           *       "date_updated": "2026-11-20T08:15:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Product'];
        };
      };
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  listCategories: {
    parameters: {
      query?: {
        /** @description Only categories of these businesses. Repeat the parameter to match any of several values (up to 50). */
        business?: string[] | null;
        /** @description Case-insensitive search: matches results whose `name` contains it. */
        q?: string | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `sort_order` (default), `-sort_order`, `name`, `-product_count`, `product_count`. A cursor only works with the ordering it was issued for. */
        ordering?:
          | ('sort_order' | '-sort_order' | 'name' | '-product_count' | 'product_count')
          | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          /** @description Public; cacheable for five minutes. */
          'Cache-Control'?: string;
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "id": "0a9b8c7d-6e5f-4a3b-8c1d-0e9f8a7b6c5d",
           *           "business_id": "3f2e1d0c-9b8a-4c7d-8e6f-5a4b3c2d1e0f",
           *           "name": "Sofas",
           *           "product_count": 12,
           *           "sort_order": 1,
           *           "date_created": "2025-06-01T12:00:00+00:00",
           *           "date_updated": "2026-11-20T08:15:00+00:00"
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['CategoryPage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      500: components['responses']['ServerError'];
    };
  };
  getCategory: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The category's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          /** @description Public; cacheable for five minutes. */
          'Cache-Control'?: string;
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "0a9b8c7d-6e5f-4a3b-8c1d-0e9f8a7b6c5d",
           *       "business_id": "3f2e1d0c-9b8a-4c7d-8e6f-5a4b3c2d1e0f",
           *       "name": "Sofas",
           *       "product_count": 12,
           *       "sort_order": 1,
           *       "date_created": "2025-06-01T12:00:00+00:00",
           *       "date_updated": "2026-11-20T08:15:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Category'];
        };
      };
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  createCart: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['CartCreate'];
      };
    };
    responses: {
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "tax": {
           *         "amount": "99.00",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "50.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "subtotal": {
           *         "amount": "1200.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1349.00",
           *         "currency": "USD"
           *       },
           *       "items": [
           *         {
           *           "id": "5b4c3d2e-1f0a-4b9c-8d7e-6f5a4b3c2d1e",
           *           "reference_id": "LINE-1",
           *           "description": "Sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1200.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1200.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Comfy",
           *           "condition": "new",
           *           "sku": "SOFA-01",
           *           "date_created": "2026-11-20T08:10:00+00:00",
           *           "date_updated": "2026-11-20T08:10:00+00:00"
           *         }
           *       ],
           *       "date_created": "2026-11-20T08:10:00+00:00",
           *       "date_updated": "2026-11-20T08:10:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Cart'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['UnauthorizedWithoutNotAuthenticated'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  getCart: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The cart's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "tax": {
           *         "amount": "99.00",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "50.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "subtotal": {
           *         "amount": "1200.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1349.00",
           *         "currency": "USD"
           *       },
           *       "items": [
           *         {
           *           "id": "5b4c3d2e-1f0a-4b9c-8d7e-6f5a4b3c2d1e",
           *           "reference_id": "LINE-1",
           *           "description": "Sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1200.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1200.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Comfy",
           *           "condition": "new",
           *           "sku": "SOFA-01",
           *           "date_created": "2026-11-20T08:10:00+00:00",
           *           "date_updated": "2026-11-20T08:10:00+00:00"
           *         }
           *       ],
           *       "date_created": "2026-11-20T08:10:00+00:00",
           *       "date_updated": "2026-11-20T08:10:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Cart'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  replaceCart: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The cart's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['CartReplace'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "tax": {
           *         "amount": "99.00",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "50.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "subtotal": {
           *         "amount": "1200.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1349.00",
           *         "currency": "USD"
           *       },
           *       "items": [
           *         {
           *           "id": "5b4c3d2e-1f0a-4b9c-8d7e-6f5a4b3c2d1e",
           *           "reference_id": "LINE-1",
           *           "description": "Sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1200.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1200.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Comfy",
           *           "condition": "new",
           *           "sku": "SOFA-01",
           *           "date_created": "2026-11-20T08:10:00+00:00",
           *           "date_updated": "2026-11-20T08:10:00+00:00"
           *         }
           *       ],
           *       "date_created": "2026-11-20T08:10:00+00:00",
           *       "date_updated": "2026-11-20T08:10:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Cart'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailed'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  updateCart: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The cart's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['CartUpdate'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "tax": {
           *         "amount": "99.00",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "50.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "subtotal": {
           *         "amount": "1200.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1349.00",
           *         "currency": "USD"
           *       },
           *       "items": [
           *         {
           *           "id": "5b4c3d2e-1f0a-4b9c-8d7e-6f5a4b3c2d1e",
           *           "reference_id": "LINE-1",
           *           "description": "Sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1200.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1200.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Comfy",
           *           "condition": "new",
           *           "sku": "SOFA-01",
           *           "date_created": "2026-11-20T08:10:00+00:00",
           *           "date_updated": "2026-11-20T08:10:00+00:00"
           *         }
           *       ],
           *       "date_created": "2026-11-20T08:10:00+00:00",
           *       "date_updated": "2026-11-20T08:10:00+00:00"
           *     }
           */
          'application/json': components['schemas']['Cart'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailed'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  listLeads: {
    parameters: {
      query?: {
        /** @description Only leads with these statuses. Repeat the parameter to match any of several values (up to 50). */
        status?: components['schemas']['LeadStatus'][] | null;
        /** @description Only leads for these purposes. Repeat the parameter to match any of several values (up to 50). */
        purpose?: components['schemas']['LoanPurpose'][] | null;
        /** @description Only leads with these credit bands. Repeat the parameter to match any of several values (up to 50). */
        credit_score?: components['schemas']['CreditScore'][] | null;
        /** @description Only leads from these platforms. Repeat the parameter to match any of several values (up to 50). */
        channel?: components['schemas']['LeadChannel'][] | null;
        /** @description Only leads at these merchants. Repeat the parameter to match any of several values (up to 50). */
        merchant?: string[] | null;
        /** @description Only leads at merchants with these codes. Repeat the parameter to match any of several values (up to 50). */
        merchant_code?: string[] | null;
        /** @description Only leads at these businesses' merchants. Repeat the parameter to match any of several values (up to 50). */
        business?: string[] | null;
        /** @description Only leads of applicants with these usernames. Repeat the parameter to match any of several values (up to 50). */
        user?: string[] | null;
        /** @description Only leads for these carts. Repeat the parameter to match any of several values (up to 50). */
        cart?: string[] | null;
        /** @description Only leads for these products. Repeat the parameter to match any of several values (up to 50). */
        product?: string[] | null;
        /** @description Only leads with these codes. Repeat the parameter to match any of several values (up to 50). */
        code?: string[] | null;
        /** @description Only results created at or after this ISO 8601 date or datetime. */
        date_created__gte?: string | null;
        /** @description Only results created before this ISO 8601 date or datetime. */
        date_created__lt?: string | null;
        /** @description Only results updated at or after this ISO 8601 date or datetime. */
        date_updated__gte?: string | null;
        /** @description Only results updated before this ISO 8601 date or datetime. */
        date_updated__lt?: string | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `-date_created` (default), `date_created`, `-date_updated`, `date_updated`. A cursor only works with the ordering it was issued for. */
        ordering?: ('-date_created' | 'date_created' | '-date_updated' | 'date_updated') | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *           "code": "AB12CD",
           *           "status": "approved",
           *           "amount": {
           *             "amount": "2500.00",
           *             "currency": "USD"
           *           },
           *           "purpose": "large_purchases",
           *           "credit_score": "good",
           *           "channel": null,
           *           "is_shopify": false,
           *           "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *           "cart_id": null,
           *           "product_id": null,
           *           "customer": {
           *             "id": "ann",
           *             "username": "ann",
           *             "email": "ann@example.com",
           *             "first_name": "Ann",
           *             "last_name": "Smith"
           *           },
           *           "max_offer_amount": {
           *             "amount": "3000.00",
           *             "currency": "USD"
           *           },
           *           "date_created": "2026-11-20T08:15:00+00:00",
           *           "date_updated": "2026-11-20T08:16:00+00:00",
           *           "date_pinged": "2026-11-20T08:15:30+00:00"
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['LeadPage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      500: components['responses']['ServerError'];
    };
  };
  createLead: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['LeadCreate'];
      };
    };
    responses: {
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "code": "AB12CD",
           *       "status": "pending",
           *       "amount": {
           *         "amount": "2500.00",
           *         "currency": "USD"
           *       },
           *       "purpose": "large_purchases",
           *       "credit_score": "good",
           *       "channel": null,
           *       "is_shopify": false,
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "cart_id": null,
           *       "product_id": null,
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "max_offer_amount": {
           *         "amount": "3000.00",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-20T08:15:00+00:00",
           *       "date_updated": "2026-11-20T08:16:00+00:00",
           *       "date_pinged": "2026-11-20T08:15:30+00:00",
           *       "personal": {
           *         "first_name": "Ann",
           *         "last_name": "Smith",
           *         "email": "ann@example.com",
           *         "phone": "+15125550123",
           *         "dob": "1985-04-12",
           *         "ssn": "123456789",
           *         "has_ssn": true,
           *         "driver_license": null,
           *         "license_state": null,
           *         "active_military": false,
           *         "military_veteran": false,
           *         "education_level": "bachelors"
           *       },
           *       "address": {
           *         "street1": "123 Main St",
           *         "street2": null,
           *         "city": "Austin",
           *         "state": "TX",
           *         "zip": "78701",
           *         "address_length": 36,
           *         "type": "single_family",
           *         "status": "own_with_mortgage"
           *       },
           *       "employment": {
           *         "status": "employed",
           *         "job_title": "Engineer",
           *         "hire_date": "2019-02-01",
           *         "employer_name": "Initech",
           *         "employer_street": null,
           *         "employer_city": null,
           *         "employer_state": null,
           *         "employer_zip": null,
           *         "employer_phone": null
           *       },
           *       "income": {
           *         "annual_income": {
           *           "amount": "85000.00",
           *           "currency": "USD"
           *         },
           *         "net_monthly_income": {
           *           "amount": "5200.00",
           *           "currency": "USD"
           *         },
           *         "income_type": "Employment",
           *         "payroll_frequency": "biweekly",
           *         "payroll_type": "direct_deposit",
           *         "last_pay_date": "2026-11-14",
           *         "next_pay_date": "2026-11-28",
           *         "monthly_household_expense": 2100
           *       },
           *       "mortgage": null,
           *       "bank_account": {
           *         "routing_number": "111000025",
           *         "account_number": "000123456789",
           *         "account_type": "checking",
           *         "bank_name": "First Bank",
           *         "account_length": 48,
           *         "payment_method": "ach",
           *         "debit_bin": null
           *       },
           *       "agree": true,
           *       "entry_point": null,
           *       "callback_url": null,
           *       "cancel_url": null,
           *       "redirect_url": null,
           *       "actions": {
           *         "copy": false,
           *         "ping": true,
           *         "reapply": false,
           *         "update": true,
           *         "validate": true
           *       },
           *       "token": null,
           *       "app_url": "https://apply.paypossible.com/apps/0f1e2d3c-4b5a-4968-8776-655443322110"
           *     }
           */
          'application/json': components['schemas']['LeadDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['UnauthorizedWithoutNotAuthenticated'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  getLead: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The lead's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "code": "AB12CD",
           *       "status": "pending",
           *       "amount": {
           *         "amount": "2500.00",
           *         "currency": "USD"
           *       },
           *       "purpose": "large_purchases",
           *       "credit_score": "good",
           *       "channel": null,
           *       "is_shopify": false,
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "cart_id": null,
           *       "product_id": null,
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "max_offer_amount": {
           *         "amount": "3000.00",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-20T08:15:00+00:00",
           *       "date_updated": "2026-11-20T08:16:00+00:00",
           *       "date_pinged": "2026-11-20T08:15:30+00:00",
           *       "personal": {
           *         "first_name": "Ann",
           *         "last_name": "Smith",
           *         "email": "ann@example.com",
           *         "phone": "+15125550123",
           *         "dob": "1985-04-12",
           *         "ssn": "123456789",
           *         "has_ssn": true,
           *         "driver_license": null,
           *         "license_state": null,
           *         "active_military": false,
           *         "military_veteran": false,
           *         "education_level": "bachelors"
           *       },
           *       "address": {
           *         "street1": "123 Main St",
           *         "street2": null,
           *         "city": "Austin",
           *         "state": "TX",
           *         "zip": "78701",
           *         "address_length": 36,
           *         "type": "single_family",
           *         "status": "own_with_mortgage"
           *       },
           *       "employment": {
           *         "status": "employed",
           *         "job_title": "Engineer",
           *         "hire_date": "2019-02-01",
           *         "employer_name": "Initech",
           *         "employer_street": null,
           *         "employer_city": null,
           *         "employer_state": null,
           *         "employer_zip": null,
           *         "employer_phone": null
           *       },
           *       "income": {
           *         "annual_income": {
           *           "amount": "85000.00",
           *           "currency": "USD"
           *         },
           *         "net_monthly_income": {
           *           "amount": "5200.00",
           *           "currency": "USD"
           *         },
           *         "income_type": "Employment",
           *         "payroll_frequency": "biweekly",
           *         "payroll_type": "direct_deposit",
           *         "last_pay_date": "2026-11-14",
           *         "next_pay_date": "2026-11-28",
           *         "monthly_household_expense": 2100
           *       },
           *       "mortgage": null,
           *       "bank_account": {
           *         "routing_number": "111000025",
           *         "account_number": "000123456789",
           *         "account_type": "checking",
           *         "bank_name": "First Bank",
           *         "account_length": 48,
           *         "payment_method": "ach",
           *         "debit_bin": null
           *       },
           *       "agree": true,
           *       "entry_point": null,
           *       "callback_url": null,
           *       "cancel_url": null,
           *       "redirect_url": null,
           *       "actions": {
           *         "copy": false,
           *         "ping": true,
           *         "reapply": false,
           *         "update": true,
           *         "validate": true
           *       },
           *       "token": null,
           *       "app_url": "https://apply.paypossible.com/apps/0f1e2d3c-4b5a-4968-8776-655443322110"
           *     }
           */
          'application/json': components['schemas']['LeadDetail'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  replaceLead: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The lead's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['LeadReplace'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "code": "AB12CD",
           *       "status": "pending",
           *       "amount": {
           *         "amount": "2500.00",
           *         "currency": "USD"
           *       },
           *       "purpose": "large_purchases",
           *       "credit_score": "good",
           *       "channel": null,
           *       "is_shopify": false,
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "cart_id": null,
           *       "product_id": null,
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "max_offer_amount": {
           *         "amount": "3000.00",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-20T08:15:00+00:00",
           *       "date_updated": "2026-11-20T08:16:00+00:00",
           *       "date_pinged": "2026-11-20T08:15:30+00:00",
           *       "personal": {
           *         "first_name": "Ann",
           *         "last_name": "Smith",
           *         "email": "ann@example.com",
           *         "phone": "+15125550123",
           *         "dob": "1985-04-12",
           *         "ssn": "123456789",
           *         "has_ssn": true,
           *         "driver_license": null,
           *         "license_state": null,
           *         "active_military": false,
           *         "military_veteran": false,
           *         "education_level": "bachelors"
           *       },
           *       "address": {
           *         "street1": "123 Main St",
           *         "street2": null,
           *         "city": "Austin",
           *         "state": "TX",
           *         "zip": "78701",
           *         "address_length": 36,
           *         "type": "single_family",
           *         "status": "own_with_mortgage"
           *       },
           *       "employment": {
           *         "status": "employed",
           *         "job_title": "Engineer",
           *         "hire_date": "2019-02-01",
           *         "employer_name": "Initech",
           *         "employer_street": null,
           *         "employer_city": null,
           *         "employer_state": null,
           *         "employer_zip": null,
           *         "employer_phone": null
           *       },
           *       "income": {
           *         "annual_income": {
           *           "amount": "85000.00",
           *           "currency": "USD"
           *         },
           *         "net_monthly_income": {
           *           "amount": "5200.00",
           *           "currency": "USD"
           *         },
           *         "income_type": "Employment",
           *         "payroll_frequency": "biweekly",
           *         "payroll_type": "direct_deposit",
           *         "last_pay_date": "2026-11-14",
           *         "next_pay_date": "2026-11-28",
           *         "monthly_household_expense": 2100
           *       },
           *       "mortgage": null,
           *       "bank_account": {
           *         "routing_number": "111000025",
           *         "account_number": "000123456789",
           *         "account_type": "checking",
           *         "bank_name": "First Bank",
           *         "account_length": 48,
           *         "payment_method": "ach",
           *         "debit_bin": null
           *       },
           *       "agree": true,
           *       "entry_point": null,
           *       "callback_url": null,
           *       "cancel_url": null,
           *       "redirect_url": null,
           *       "actions": {
           *         "copy": false,
           *         "ping": true,
           *         "reapply": false,
           *         "update": true,
           *         "validate": true
           *       },
           *       "token": null,
           *       "app_url": "https://apply.paypossible.com/apps/0f1e2d3c-4b5a-4968-8776-655443322110"
           *     }
           */
          'application/json': components['schemas']['LeadDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedPermissionDenied'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  updateLead: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The lead's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['LeadUpdate'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "code": "AB12CD",
           *       "status": "pending",
           *       "amount": {
           *         "amount": "2500.00",
           *         "currency": "USD"
           *       },
           *       "purpose": "large_purchases",
           *       "credit_score": "good",
           *       "channel": null,
           *       "is_shopify": false,
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "cart_id": null,
           *       "product_id": null,
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "max_offer_amount": {
           *         "amount": "3000.00",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-20T08:15:00+00:00",
           *       "date_updated": "2026-11-20T08:16:00+00:00",
           *       "date_pinged": "2026-11-20T08:15:30+00:00",
           *       "personal": {
           *         "first_name": "Ann",
           *         "last_name": "Smith",
           *         "email": "ann@example.com",
           *         "phone": "+15125550123",
           *         "dob": "1985-04-12",
           *         "ssn": "123456789",
           *         "has_ssn": true,
           *         "driver_license": null,
           *         "license_state": null,
           *         "active_military": false,
           *         "military_veteran": false,
           *         "education_level": "bachelors"
           *       },
           *       "address": {
           *         "street1": "123 Main St",
           *         "street2": null,
           *         "city": "Austin",
           *         "state": "TX",
           *         "zip": "78701",
           *         "address_length": 36,
           *         "type": "single_family",
           *         "status": "own_with_mortgage"
           *       },
           *       "employment": {
           *         "status": "employed",
           *         "job_title": "Engineer",
           *         "hire_date": "2019-02-01",
           *         "employer_name": "Initech",
           *         "employer_street": null,
           *         "employer_city": null,
           *         "employer_state": null,
           *         "employer_zip": null,
           *         "employer_phone": null
           *       },
           *       "income": {
           *         "annual_income": {
           *           "amount": "85000.00",
           *           "currency": "USD"
           *         },
           *         "net_monthly_income": {
           *           "amount": "5200.00",
           *           "currency": "USD"
           *         },
           *         "income_type": "Employment",
           *         "payroll_frequency": "biweekly",
           *         "payroll_type": "direct_deposit",
           *         "last_pay_date": "2026-11-14",
           *         "next_pay_date": "2026-11-28",
           *         "monthly_household_expense": 2100
           *       },
           *       "mortgage": null,
           *       "bank_account": {
           *         "routing_number": "111000025",
           *         "account_number": "000123456789",
           *         "account_type": "checking",
           *         "bank_name": "First Bank",
           *         "account_length": 48,
           *         "payment_method": "ach",
           *         "debit_bin": null
           *       },
           *       "agree": true,
           *       "entry_point": null,
           *       "callback_url": null,
           *       "cancel_url": null,
           *       "redirect_url": null,
           *       "actions": {
           *         "copy": false,
           *         "ping": true,
           *         "reapply": false,
           *         "update": true,
           *         "validate": true
           *       },
           *       "token": null,
           *       "app_url": "https://apply.paypossible.com/apps/0f1e2d3c-4b5a-4968-8776-655443322110"
           *     }
           */
          'application/json': components['schemas']['LeadDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedPermissionDenied'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  copyLead: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The lead's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "code": "AB12CD",
           *       "status": "pending",
           *       "amount": {
           *         "amount": "2500.00",
           *         "currency": "USD"
           *       },
           *       "purpose": "large_purchases",
           *       "credit_score": "good",
           *       "channel": null,
           *       "is_shopify": false,
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "cart_id": null,
           *       "product_id": null,
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "max_offer_amount": {
           *         "amount": "3000.00",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-20T08:15:00+00:00",
           *       "date_updated": "2026-11-20T08:16:00+00:00",
           *       "date_pinged": "2026-11-20T08:15:30+00:00",
           *       "personal": {
           *         "first_name": "Ann",
           *         "last_name": "Smith",
           *         "email": "ann@example.com",
           *         "phone": "+15125550123",
           *         "dob": "1985-04-12",
           *         "ssn": "123456789",
           *         "has_ssn": true,
           *         "driver_license": null,
           *         "license_state": null,
           *         "active_military": false,
           *         "military_veteran": false,
           *         "education_level": "bachelors"
           *       },
           *       "address": {
           *         "street1": "123 Main St",
           *         "street2": null,
           *         "city": "Austin",
           *         "state": "TX",
           *         "zip": "78701",
           *         "address_length": 36,
           *         "type": "single_family",
           *         "status": "own_with_mortgage"
           *       },
           *       "employment": {
           *         "status": "employed",
           *         "job_title": "Engineer",
           *         "hire_date": "2019-02-01",
           *         "employer_name": "Initech",
           *         "employer_street": null,
           *         "employer_city": null,
           *         "employer_state": null,
           *         "employer_zip": null,
           *         "employer_phone": null
           *       },
           *       "income": {
           *         "annual_income": {
           *           "amount": "85000.00",
           *           "currency": "USD"
           *         },
           *         "net_monthly_income": {
           *           "amount": "5200.00",
           *           "currency": "USD"
           *         },
           *         "income_type": "Employment",
           *         "payroll_frequency": "biweekly",
           *         "payroll_type": "direct_deposit",
           *         "last_pay_date": "2026-11-14",
           *         "next_pay_date": "2026-11-28",
           *         "monthly_household_expense": 2100
           *       },
           *       "mortgage": null,
           *       "bank_account": {
           *         "routing_number": "111000025",
           *         "account_number": "000123456789",
           *         "account_type": "checking",
           *         "bank_name": "First Bank",
           *         "account_length": 48,
           *         "payment_method": "ach",
           *         "debit_bin": null
           *       },
           *       "agree": true,
           *       "entry_point": null,
           *       "callback_url": null,
           *       "cancel_url": null,
           *       "redirect_url": null,
           *       "actions": {
           *         "copy": false,
           *         "ping": true,
           *         "reapply": false,
           *         "update": true,
           *         "validate": true
           *       },
           *       "token": null,
           *       "app_url": "https://apply.paypossible.com/apps/0f1e2d3c-4b5a-4968-8776-655443322110"
           *     }
           */
          'application/json': components['schemas']['LeadDetail'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  pingLead: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The lead's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Accepted */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "code": "AB12CD",
           *       "status": "pending",
           *       "amount": {
           *         "amount": "2500.00",
           *         "currency": "USD"
           *       },
           *       "purpose": "large_purchases",
           *       "credit_score": "good",
           *       "channel": null,
           *       "is_shopify": false,
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "cart_id": null,
           *       "product_id": null,
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "max_offer_amount": {
           *         "amount": "3000.00",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-20T08:15:00+00:00",
           *       "date_updated": "2026-11-20T08:16:00+00:00",
           *       "date_pinged": "2026-11-20T08:15:30+00:00",
           *       "personal": {
           *         "first_name": "Ann",
           *         "last_name": "Smith",
           *         "email": "ann@example.com",
           *         "phone": "+15125550123",
           *         "dob": "1985-04-12",
           *         "ssn": "123456789",
           *         "has_ssn": true,
           *         "driver_license": null,
           *         "license_state": null,
           *         "active_military": false,
           *         "military_veteran": false,
           *         "education_level": "bachelors"
           *       },
           *       "address": {
           *         "street1": "123 Main St",
           *         "street2": null,
           *         "city": "Austin",
           *         "state": "TX",
           *         "zip": "78701",
           *         "address_length": 36,
           *         "type": "single_family",
           *         "status": "own_with_mortgage"
           *       },
           *       "employment": {
           *         "status": "employed",
           *         "job_title": "Engineer",
           *         "hire_date": "2019-02-01",
           *         "employer_name": "Initech",
           *         "employer_street": null,
           *         "employer_city": null,
           *         "employer_state": null,
           *         "employer_zip": null,
           *         "employer_phone": null
           *       },
           *       "income": {
           *         "annual_income": {
           *           "amount": "85000.00",
           *           "currency": "USD"
           *         },
           *         "net_monthly_income": {
           *           "amount": "5200.00",
           *           "currency": "USD"
           *         },
           *         "income_type": "Employment",
           *         "payroll_frequency": "biweekly",
           *         "payroll_type": "direct_deposit",
           *         "last_pay_date": "2026-11-14",
           *         "next_pay_date": "2026-11-28",
           *         "monthly_household_expense": 2100
           *       },
           *       "mortgage": null,
           *       "bank_account": {
           *         "routing_number": "111000025",
           *         "account_number": "000123456789",
           *         "account_type": "checking",
           *         "bank_name": "First Bank",
           *         "account_length": 48,
           *         "payment_method": "ach",
           *         "debit_bin": null
           *       },
           *       "agree": true,
           *       "entry_point": null,
           *       "callback_url": null,
           *       "cancel_url": null,
           *       "redirect_url": null,
           *       "actions": {
           *         "copy": false,
           *         "ping": true,
           *         "reapply": false,
           *         "update": true,
           *         "validate": true
           *       },
           *       "token": null,
           *       "app_url": "https://apply.paypossible.com/apps/0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "task_id": "6f1d2c3b-4a59-4e68-9d7c-8b6a5f4e3d2c"
           *     }
           */
          'application/json': components['schemas']['LeadDetailWithTask'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  reapplyLead: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The lead's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['LeadUpdate'];
      };
    };
    responses: {
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "code": "AB12CD",
           *       "status": "pending",
           *       "amount": {
           *         "amount": "2500.00",
           *         "currency": "USD"
           *       },
           *       "purpose": "large_purchases",
           *       "credit_score": "good",
           *       "channel": null,
           *       "is_shopify": false,
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "cart_id": null,
           *       "product_id": null,
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "max_offer_amount": {
           *         "amount": "3000.00",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-20T08:15:00+00:00",
           *       "date_updated": "2026-11-20T08:16:00+00:00",
           *       "date_pinged": "2026-11-20T08:15:30+00:00",
           *       "personal": {
           *         "first_name": "Ann",
           *         "last_name": "Smith",
           *         "email": "ann@example.com",
           *         "phone": "+15125550123",
           *         "dob": "1985-04-12",
           *         "ssn": "123456789",
           *         "has_ssn": true,
           *         "driver_license": null,
           *         "license_state": null,
           *         "active_military": false,
           *         "military_veteran": false,
           *         "education_level": "bachelors"
           *       },
           *       "address": {
           *         "street1": "123 Main St",
           *         "street2": null,
           *         "city": "Austin",
           *         "state": "TX",
           *         "zip": "78701",
           *         "address_length": 36,
           *         "type": "single_family",
           *         "status": "own_with_mortgage"
           *       },
           *       "employment": {
           *         "status": "employed",
           *         "job_title": "Engineer",
           *         "hire_date": "2019-02-01",
           *         "employer_name": "Initech",
           *         "employer_street": null,
           *         "employer_city": null,
           *         "employer_state": null,
           *         "employer_zip": null,
           *         "employer_phone": null
           *       },
           *       "income": {
           *         "annual_income": {
           *           "amount": "85000.00",
           *           "currency": "USD"
           *         },
           *         "net_monthly_income": {
           *           "amount": "5200.00",
           *           "currency": "USD"
           *         },
           *         "income_type": "Employment",
           *         "payroll_frequency": "biweekly",
           *         "payroll_type": "direct_deposit",
           *         "last_pay_date": "2026-11-14",
           *         "next_pay_date": "2026-11-28",
           *         "monthly_household_expense": 2100
           *       },
           *       "mortgage": null,
           *       "bank_account": {
           *         "routing_number": "111000025",
           *         "account_number": "000123456789",
           *         "account_type": "checking",
           *         "bank_name": "First Bank",
           *         "account_length": 48,
           *         "payment_method": "ach",
           *         "debit_bin": null
           *       },
           *       "agree": true,
           *       "entry_point": null,
           *       "callback_url": null,
           *       "cancel_url": null,
           *       "redirect_url": null,
           *       "actions": {
           *         "copy": false,
           *         "ping": true,
           *         "reapply": false,
           *         "update": true,
           *         "validate": true
           *       },
           *       "token": null,
           *       "app_url": "https://apply.paypossible.com/apps/0f1e2d3c-4b5a-4968-8776-655443322110"
           *     }
           */
          'application/json': components['schemas']['LeadDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  validateLead: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The lead's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "code": "AB12CD",
           *       "status": "pending",
           *       "amount": {
           *         "amount": "2500.00",
           *         "currency": "USD"
           *       },
           *       "purpose": "large_purchases",
           *       "credit_score": "good",
           *       "channel": null,
           *       "is_shopify": false,
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "cart_id": null,
           *       "product_id": null,
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "max_offer_amount": {
           *         "amount": "3000.00",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-20T08:15:00+00:00",
           *       "date_updated": "2026-11-20T08:16:00+00:00",
           *       "date_pinged": "2026-11-20T08:15:30+00:00",
           *       "personal": {
           *         "first_name": "Ann",
           *         "last_name": "Smith",
           *         "email": "ann@example.com",
           *         "phone": "+15125550123",
           *         "dob": "1985-04-12",
           *         "ssn": "123456789",
           *         "has_ssn": true,
           *         "driver_license": null,
           *         "license_state": null,
           *         "active_military": false,
           *         "military_veteran": false,
           *         "education_level": "bachelors"
           *       },
           *       "address": {
           *         "street1": "123 Main St",
           *         "street2": null,
           *         "city": "Austin",
           *         "state": "TX",
           *         "zip": "78701",
           *         "address_length": 36,
           *         "type": "single_family",
           *         "status": "own_with_mortgage"
           *       },
           *       "employment": {
           *         "status": "employed",
           *         "job_title": "Engineer",
           *         "hire_date": "2019-02-01",
           *         "employer_name": "Initech",
           *         "employer_street": null,
           *         "employer_city": null,
           *         "employer_state": null,
           *         "employer_zip": null,
           *         "employer_phone": null
           *       },
           *       "income": {
           *         "annual_income": {
           *           "amount": "85000.00",
           *           "currency": "USD"
           *         },
           *         "net_monthly_income": {
           *           "amount": "5200.00",
           *           "currency": "USD"
           *         },
           *         "income_type": "Employment",
           *         "payroll_frequency": "biweekly",
           *         "payroll_type": "direct_deposit",
           *         "last_pay_date": "2026-11-14",
           *         "next_pay_date": "2026-11-28",
           *         "monthly_household_expense": 2100
           *       },
           *       "mortgage": null,
           *       "bank_account": {
           *         "routing_number": "111000025",
           *         "account_number": "000123456789",
           *         "account_type": "checking",
           *         "bank_name": "First Bank",
           *         "account_length": 48,
           *         "payment_method": "ach",
           *         "debit_bin": null
           *       },
           *       "agree": true,
           *       "entry_point": null,
           *       "callback_url": null,
           *       "cancel_url": null,
           *       "redirect_url": null,
           *       "actions": {
           *         "copy": false,
           *         "ping": true,
           *         "reapply": false,
           *         "update": true,
           *         "validate": true
           *       },
           *       "token": null,
           *       "app_url": "https://apply.paypossible.com/apps/0f1e2d3c-4b5a-4968-8776-655443322110"
           *     }
           */
          'application/json': components['schemas']['LeadDetail'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedPermissionDenied'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  listOffers: {
    parameters: {
      query?: {
        /** @description Only offers with these statuses. Repeat the parameter to match any of several values (up to 50). */
        status?: components['schemas']['OfferStatus'][] | null;
        /** @description Only offers of these kinds. Repeat the parameter to match any of several values (up to 50). */
        loan_type?: components['schemas']['LoanType'][] | null;
        /** @description Only offers for these leads. Repeat the parameter to match any of several values (up to 50). */
        lead?: string[] | null;
        /** @description Only offers that became these loans. Repeat the parameter to match any of several values (up to 50). */
        loan?: string[] | null;
        /** @description Only offers for these orders. Repeat the parameter to match any of several values (up to 50). */
        order?: string[] | null;
        /** @description Only offers whose lead or order is at these merchants. Repeat the parameter to match any of several values (up to 50). */
        merchant?: string[] | null;
        /** @description Only offers from lenders with these keys. Repeat the parameter to match any of several values (up to 50). */
        originator?: string[] | null;
        /** @description Only results made at or after this ISO 8601 date or datetime. */
        date_created__gte?: string | null;
        /** @description Only results made before this ISO 8601 date or datetime. */
        date_created__lt?: string | null;
        /** @description Only results updated at or after this ISO 8601 date or datetime. */
        date_updated__gte?: string | null;
        /** @description Only results updated before this ISO 8601 date or datetime. */
        date_updated__lt?: string | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `-date_created` (default), `date_created`, `-date_updated`, `date_updated`. A cursor only works with the ordering it was issued for. */
        ordering?: ('-date_created' | 'date_created' | '-date_updated' | 'date_updated') | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "id": "5e4d3c2b-1a0f-4e9d-8c7b-6a5f4e3d2c1b",
           *           "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *           "loan_id": null,
           *           "order_id": null,
           *           "originator": {
           *             "key": "acme",
           *             "name": "Acme Lending",
           *             "description": "Point-of-sale financing.",
           *             "disclaimer": "Subject to credit approval.",
           *             "image": "https://cdn.example.com/acme.png",
           *             "email": "support@example.com",
           *             "phone": "+18005550100",
           *             "website": "https://www.example.com"
           *           },
           *           "status": "offered",
           *           "loan_type": "installment_loan",
           *           "min_amount": {
           *             "amount": "500.00",
           *             "currency": "USD"
           *           },
           *           "max_amount": {
           *             "amount": "3000.00",
           *             "currency": "USD"
           *           },
           *           "min_apr": "9.99",
           *           "max_apr": "29.99",
           *           "min_fee_rate": null,
           *           "max_fee_rate": null,
           *           "min_fee_fixed": null,
           *           "max_fee_fixed": null,
           *           "min_monthly_payment": {
           *             "amount": "42.00",
           *             "currency": "USD"
           *           },
           *           "max_monthly_payment": {
           *             "amount": "140.00",
           *             "currency": "USD"
           *           },
           *           "min_total_payment": null,
           *           "max_total_payment": null,
           *           "payment": null,
           *           "payment_frequency": null,
           *           "weekly_payment": null,
           *           "downpayment": null,
           *           "annual_fee": null,
           *           "prepayment_fee": null,
           *           "max_amount_offered": {
           *             "amount": "5000.00",
           *             "currency": "USD"
           *           },
           *           "term_length": 24,
           *           "term_unit": "month",
           *           "intro_apr": null,
           *           "intro_term_length": null,
           *           "intro_term_unit": null,
           *           "intro_monthly_payment": null,
           *           "allow_prepayment": true,
           *           "same_as_cash": false,
           *           "pre_approved": false,
           *           "pre_qualified": true,
           *           "sponsored": false,
           *           "bank_name": null,
           *           "display": {
           *             "amount": "$500–3,000",
           *             "apr": "9.99–29.99%",
           *             "term": "24 Months",
           *             "payment": null,
           *             "monthly_payment": "$42.00–140.00",
           *             "fee_rate": null,
           *             "fee_fixed": null,
           *             "intro_apr": null,
           *             "intro_term": null,
           *             "intro_monthly_payment": null,
           *             "annual_fee": null,
           *             "downpayment": null,
           *             "max_amount_offered": "$5,000.00",
           *             "weekly_payment": null
           *           },
           *           "date_created": "2026-11-20T08:15:30+00:00",
           *           "date_updated": "2026-11-20T08:15:30+00:00",
           *           "date_expires": "2026-12-20T08:15:30+00:00"
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['OfferPage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      500: components['responses']['ServerError'];
    };
  };
  getOffer: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The offer's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "5e4d3c2b-1a0f-4e9d-8c7b-6a5f4e3d2c1b",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": null,
           *       "order_id": null,
           *       "originator": {
           *         "key": "acme",
           *         "name": "Acme Lending",
           *         "description": "Point-of-sale financing.",
           *         "disclaimer": "Subject to credit approval.",
           *         "image": "https://cdn.example.com/acme.png",
           *         "email": "support@example.com",
           *         "phone": "+18005550100",
           *         "website": "https://www.example.com"
           *       },
           *       "status": "offered",
           *       "loan_type": "installment_loan",
           *       "min_amount": {
           *         "amount": "500.00",
           *         "currency": "USD"
           *       },
           *       "max_amount": {
           *         "amount": "3000.00",
           *         "currency": "USD"
           *       },
           *       "min_apr": "9.99",
           *       "max_apr": "29.99",
           *       "min_fee_rate": null,
           *       "max_fee_rate": null,
           *       "min_fee_fixed": null,
           *       "max_fee_fixed": null,
           *       "min_monthly_payment": {
           *         "amount": "42.00",
           *         "currency": "USD"
           *       },
           *       "max_monthly_payment": {
           *         "amount": "140.00",
           *         "currency": "USD"
           *       },
           *       "min_total_payment": null,
           *       "max_total_payment": null,
           *       "payment": null,
           *       "payment_frequency": null,
           *       "weekly_payment": null,
           *       "downpayment": null,
           *       "annual_fee": null,
           *       "prepayment_fee": null,
           *       "max_amount_offered": {
           *         "amount": "5000.00",
           *         "currency": "USD"
           *       },
           *       "term_length": 24,
           *       "term_unit": "month",
           *       "intro_apr": null,
           *       "intro_term_length": null,
           *       "intro_term_unit": null,
           *       "intro_monthly_payment": null,
           *       "allow_prepayment": true,
           *       "same_as_cash": false,
           *       "pre_approved": false,
           *       "pre_qualified": true,
           *       "sponsored": false,
           *       "bank_name": null,
           *       "display": {
           *         "amount": "$500–3,000",
           *         "apr": "9.99–29.99%",
           *         "term": "24 Months",
           *         "payment": null,
           *         "monthly_payment": "$42.00–140.00",
           *         "fee_rate": null,
           *         "fee_fixed": null,
           *         "intro_apr": null,
           *         "intro_term": null,
           *         "intro_monthly_payment": null,
           *         "annual_fee": null,
           *         "downpayment": null,
           *         "max_amount_offered": "$5,000.00",
           *         "weekly_payment": null
           *       },
           *       "date_created": "2026-11-20T08:15:30+00:00",
           *       "date_updated": "2026-11-20T08:15:30+00:00",
           *       "date_expires": "2026-12-20T08:15:30+00:00",
           *       "terms": null,
           *       "errors": null,
           *       "documents": [
           *         {
           *           "type": "application_disclosure",
           *           "title": "Application Disclosure",
           *           "text": null,
           *           "link": "https://lender.example/disclosure.pdf"
           *         }
           *       ],
           *       "apply_url": "https://apply.paypossible.com/offers/5e4d3c2b-1a0f-4e9d-8c7b-6a5f4e3d2c1b",
           *       "apply_fields": {
           *         "bank_account": {
           *           "routing_number": true,
           *           "account_number": true
           *         }
           *       },
           *       "actions": {
           *         "apply": true,
           *         "sdk_auth": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "send_otp": false,
           *         "validate_otp": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OfferDetail'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  applyOffer: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The offer's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['OfferApply'];
      };
    };
    responses: {
      /** @description Accepted */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "5e4d3c2b-1a0f-4e9d-8c7b-6a5f4e3d2c1b",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": null,
           *       "order_id": null,
           *       "originator": {
           *         "key": "acme",
           *         "name": "Acme Lending",
           *         "description": "Point-of-sale financing.",
           *         "disclaimer": "Subject to credit approval.",
           *         "image": "https://cdn.example.com/acme.png",
           *         "email": "support@example.com",
           *         "phone": "+18005550100",
           *         "website": "https://www.example.com"
           *       },
           *       "status": "offered",
           *       "loan_type": "installment_loan",
           *       "min_amount": {
           *         "amount": "500.00",
           *         "currency": "USD"
           *       },
           *       "max_amount": {
           *         "amount": "3000.00",
           *         "currency": "USD"
           *       },
           *       "min_apr": "9.99",
           *       "max_apr": "29.99",
           *       "min_fee_rate": null,
           *       "max_fee_rate": null,
           *       "min_fee_fixed": null,
           *       "max_fee_fixed": null,
           *       "min_monthly_payment": {
           *         "amount": "42.00",
           *         "currency": "USD"
           *       },
           *       "max_monthly_payment": {
           *         "amount": "140.00",
           *         "currency": "USD"
           *       },
           *       "min_total_payment": null,
           *       "max_total_payment": null,
           *       "payment": null,
           *       "payment_frequency": null,
           *       "weekly_payment": null,
           *       "downpayment": null,
           *       "annual_fee": null,
           *       "prepayment_fee": null,
           *       "max_amount_offered": {
           *         "amount": "5000.00",
           *         "currency": "USD"
           *       },
           *       "term_length": 24,
           *       "term_unit": "month",
           *       "intro_apr": null,
           *       "intro_term_length": null,
           *       "intro_term_unit": null,
           *       "intro_monthly_payment": null,
           *       "allow_prepayment": true,
           *       "same_as_cash": false,
           *       "pre_approved": false,
           *       "pre_qualified": true,
           *       "sponsored": false,
           *       "bank_name": null,
           *       "display": {
           *         "amount": "$500–3,000",
           *         "apr": "9.99–29.99%",
           *         "term": "24 Months",
           *         "payment": null,
           *         "monthly_payment": "$42.00–140.00",
           *         "fee_rate": null,
           *         "fee_fixed": null,
           *         "intro_apr": null,
           *         "intro_term": null,
           *         "intro_monthly_payment": null,
           *         "annual_fee": null,
           *         "downpayment": null,
           *         "max_amount_offered": "$5,000.00",
           *         "weekly_payment": null
           *       },
           *       "date_created": "2026-11-20T08:15:30+00:00",
           *       "date_updated": "2026-11-20T08:15:30+00:00",
           *       "date_expires": "2026-12-20T08:15:30+00:00",
           *       "terms": null,
           *       "errors": null,
           *       "documents": [
           *         {
           *           "type": "application_disclosure",
           *           "title": "Application Disclosure",
           *           "text": null,
           *           "link": "https://lender.example/disclosure.pdf"
           *         }
           *       ],
           *       "apply_url": "https://apply.paypossible.com/offers/5e4d3c2b-1a0f-4e9d-8c7b-6a5f4e3d2c1b",
           *       "apply_fields": {
           *         "bank_account": {
           *           "routing_number": true,
           *           "account_number": true
           *         }
           *       },
           *       "actions": {
           *         "apply": true,
           *         "sdk_auth": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "send_otp": false,
           *         "validate_otp": false
           *       },
           *       "task_id": "6f1d2c3b-4a59-4e68-9d7c-8b6a5f4e3d2c"
           *     }
           */
          'application/json': components['schemas']['OfferDetailWithTask'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  sdkAuthOffer: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The offer's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['SDKAuthInput'];
      };
    };
    responses: {
      /** @description Accepted */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  sdkCallbackOffer: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The offer's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['SDKCallbackInput'];
      };
    };
    responses: {
      /** @description Accepted */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "5e4d3c2b-1a0f-4e9d-8c7b-6a5f4e3d2c1b",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": null,
           *       "order_id": null,
           *       "originator": {
           *         "key": "acme",
           *         "name": "Acme Lending",
           *         "description": "Point-of-sale financing.",
           *         "disclaimer": "Subject to credit approval.",
           *         "image": "https://cdn.example.com/acme.png",
           *         "email": "support@example.com",
           *         "phone": "+18005550100",
           *         "website": "https://www.example.com"
           *       },
           *       "status": "offered",
           *       "loan_type": "installment_loan",
           *       "min_amount": {
           *         "amount": "500.00",
           *         "currency": "USD"
           *       },
           *       "max_amount": {
           *         "amount": "3000.00",
           *         "currency": "USD"
           *       },
           *       "min_apr": "9.99",
           *       "max_apr": "29.99",
           *       "min_fee_rate": null,
           *       "max_fee_rate": null,
           *       "min_fee_fixed": null,
           *       "max_fee_fixed": null,
           *       "min_monthly_payment": {
           *         "amount": "42.00",
           *         "currency": "USD"
           *       },
           *       "max_monthly_payment": {
           *         "amount": "140.00",
           *         "currency": "USD"
           *       },
           *       "min_total_payment": null,
           *       "max_total_payment": null,
           *       "payment": null,
           *       "payment_frequency": null,
           *       "weekly_payment": null,
           *       "downpayment": null,
           *       "annual_fee": null,
           *       "prepayment_fee": null,
           *       "max_amount_offered": {
           *         "amount": "5000.00",
           *         "currency": "USD"
           *       },
           *       "term_length": 24,
           *       "term_unit": "month",
           *       "intro_apr": null,
           *       "intro_term_length": null,
           *       "intro_term_unit": null,
           *       "intro_monthly_payment": null,
           *       "allow_prepayment": true,
           *       "same_as_cash": false,
           *       "pre_approved": false,
           *       "pre_qualified": true,
           *       "sponsored": false,
           *       "bank_name": null,
           *       "display": {
           *         "amount": "$500–3,000",
           *         "apr": "9.99–29.99%",
           *         "term": "24 Months",
           *         "payment": null,
           *         "monthly_payment": "$42.00–140.00",
           *         "fee_rate": null,
           *         "fee_fixed": null,
           *         "intro_apr": null,
           *         "intro_term": null,
           *         "intro_monthly_payment": null,
           *         "annual_fee": null,
           *         "downpayment": null,
           *         "max_amount_offered": "$5,000.00",
           *         "weekly_payment": null
           *       },
           *       "date_created": "2026-11-20T08:15:30+00:00",
           *       "date_updated": "2026-11-20T08:15:30+00:00",
           *       "date_expires": "2026-12-20T08:15:30+00:00",
           *       "terms": null,
           *       "errors": null,
           *       "documents": [
           *         {
           *           "type": "application_disclosure",
           *           "title": "Application Disclosure",
           *           "text": null,
           *           "link": "https://lender.example/disclosure.pdf"
           *         }
           *       ],
           *       "apply_url": "https://apply.paypossible.com/offers/5e4d3c2b-1a0f-4e9d-8c7b-6a5f4e3d2c1b",
           *       "apply_fields": {
           *         "bank_account": {
           *           "routing_number": true,
           *           "account_number": true
           *         }
           *       },
           *       "actions": {
           *         "apply": true,
           *         "sdk_auth": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "send_otp": false,
           *         "validate_otp": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OfferDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  getOfferSdkParams: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The offer's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "paypal_id": "PAY-123",
           *       "env": "production"
           *     }
           */
          'application/json': Record<string, unknown> | null;
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  sendOfferOtp: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The offer's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['SendOTPInput'];
      };
    };
    responses: {
      /** @description Accepted */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "5e4d3c2b-1a0f-4e9d-8c7b-6a5f4e3d2c1b",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": null,
           *       "order_id": null,
           *       "originator": {
           *         "key": "acme",
           *         "name": "Acme Lending",
           *         "description": "Point-of-sale financing.",
           *         "disclaimer": "Subject to credit approval.",
           *         "image": "https://cdn.example.com/acme.png",
           *         "email": "support@example.com",
           *         "phone": "+18005550100",
           *         "website": "https://www.example.com"
           *       },
           *       "status": "offered",
           *       "loan_type": "installment_loan",
           *       "min_amount": {
           *         "amount": "500.00",
           *         "currency": "USD"
           *       },
           *       "max_amount": {
           *         "amount": "3000.00",
           *         "currency": "USD"
           *       },
           *       "min_apr": "9.99",
           *       "max_apr": "29.99",
           *       "min_fee_rate": null,
           *       "max_fee_rate": null,
           *       "min_fee_fixed": null,
           *       "max_fee_fixed": null,
           *       "min_monthly_payment": {
           *         "amount": "42.00",
           *         "currency": "USD"
           *       },
           *       "max_monthly_payment": {
           *         "amount": "140.00",
           *         "currency": "USD"
           *       },
           *       "min_total_payment": null,
           *       "max_total_payment": null,
           *       "payment": null,
           *       "payment_frequency": null,
           *       "weekly_payment": null,
           *       "downpayment": null,
           *       "annual_fee": null,
           *       "prepayment_fee": null,
           *       "max_amount_offered": {
           *         "amount": "5000.00",
           *         "currency": "USD"
           *       },
           *       "term_length": 24,
           *       "term_unit": "month",
           *       "intro_apr": null,
           *       "intro_term_length": null,
           *       "intro_term_unit": null,
           *       "intro_monthly_payment": null,
           *       "allow_prepayment": true,
           *       "same_as_cash": false,
           *       "pre_approved": false,
           *       "pre_qualified": true,
           *       "sponsored": false,
           *       "bank_name": null,
           *       "display": {
           *         "amount": "$500–3,000",
           *         "apr": "9.99–29.99%",
           *         "term": "24 Months",
           *         "payment": null,
           *         "monthly_payment": "$42.00–140.00",
           *         "fee_rate": null,
           *         "fee_fixed": null,
           *         "intro_apr": null,
           *         "intro_term": null,
           *         "intro_monthly_payment": null,
           *         "annual_fee": null,
           *         "downpayment": null,
           *         "max_amount_offered": "$5,000.00",
           *         "weekly_payment": null
           *       },
           *       "date_created": "2026-11-20T08:15:30+00:00",
           *       "date_updated": "2026-11-20T08:15:30+00:00",
           *       "date_expires": "2026-12-20T08:15:30+00:00",
           *       "terms": null,
           *       "errors": null,
           *       "documents": [
           *         {
           *           "type": "application_disclosure",
           *           "title": "Application Disclosure",
           *           "text": null,
           *           "link": "https://lender.example/disclosure.pdf"
           *         }
           *       ],
           *       "apply_url": "https://apply.paypossible.com/offers/5e4d3c2b-1a0f-4e9d-8c7b-6a5f4e3d2c1b",
           *       "apply_fields": {
           *         "bank_account": {
           *           "routing_number": true,
           *           "account_number": true
           *         }
           *       },
           *       "actions": {
           *         "apply": true,
           *         "sdk_auth": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "send_otp": false,
           *         "validate_otp": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OfferDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  validateOfferOtp: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The offer's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['ValidateOTPInput'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "5e4d3c2b-1a0f-4e9d-8c7b-6a5f4e3d2c1b",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": null,
           *       "order_id": null,
           *       "originator": {
           *         "key": "acme",
           *         "name": "Acme Lending",
           *         "description": "Point-of-sale financing.",
           *         "disclaimer": "Subject to credit approval.",
           *         "image": "https://cdn.example.com/acme.png",
           *         "email": "support@example.com",
           *         "phone": "+18005550100",
           *         "website": "https://www.example.com"
           *       },
           *       "status": "offered",
           *       "loan_type": "installment_loan",
           *       "min_amount": {
           *         "amount": "500.00",
           *         "currency": "USD"
           *       },
           *       "max_amount": {
           *         "amount": "3000.00",
           *         "currency": "USD"
           *       },
           *       "min_apr": "9.99",
           *       "max_apr": "29.99",
           *       "min_fee_rate": null,
           *       "max_fee_rate": null,
           *       "min_fee_fixed": null,
           *       "max_fee_fixed": null,
           *       "min_monthly_payment": {
           *         "amount": "42.00",
           *         "currency": "USD"
           *       },
           *       "max_monthly_payment": {
           *         "amount": "140.00",
           *         "currency": "USD"
           *       },
           *       "min_total_payment": null,
           *       "max_total_payment": null,
           *       "payment": null,
           *       "payment_frequency": null,
           *       "weekly_payment": null,
           *       "downpayment": null,
           *       "annual_fee": null,
           *       "prepayment_fee": null,
           *       "max_amount_offered": {
           *         "amount": "5000.00",
           *         "currency": "USD"
           *       },
           *       "term_length": 24,
           *       "term_unit": "month",
           *       "intro_apr": null,
           *       "intro_term_length": null,
           *       "intro_term_unit": null,
           *       "intro_monthly_payment": null,
           *       "allow_prepayment": true,
           *       "same_as_cash": false,
           *       "pre_approved": false,
           *       "pre_qualified": true,
           *       "sponsored": false,
           *       "bank_name": null,
           *       "display": {
           *         "amount": "$500–3,000",
           *         "apr": "9.99–29.99%",
           *         "term": "24 Months",
           *         "payment": null,
           *         "monthly_payment": "$42.00–140.00",
           *         "fee_rate": null,
           *         "fee_fixed": null,
           *         "intro_apr": null,
           *         "intro_term": null,
           *         "intro_monthly_payment": null,
           *         "annual_fee": null,
           *         "downpayment": null,
           *         "max_amount_offered": "$5,000.00",
           *         "weekly_payment": null
           *       },
           *       "date_created": "2026-11-20T08:15:30+00:00",
           *       "date_updated": "2026-11-20T08:15:30+00:00",
           *       "date_expires": "2026-12-20T08:15:30+00:00",
           *       "terms": null,
           *       "errors": null,
           *       "documents": [
           *         {
           *           "type": "application_disclosure",
           *           "title": "Application Disclosure",
           *           "text": null,
           *           "link": "https://lender.example/disclosure.pdf"
           *         }
           *       ],
           *       "apply_url": "https://apply.paypossible.com/offers/5e4d3c2b-1a0f-4e9d-8c7b-6a5f4e3d2c1b",
           *       "apply_fields": {
           *         "bank_account": {
           *           "routing_number": true,
           *           "account_number": true
           *         }
           *       },
           *       "actions": {
           *         "apply": true,
           *         "sdk_auth": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "send_otp": false,
           *         "validate_otp": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OfferDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  listLoans: {
    parameters: {
      query?: {
        /** @description Only loans with these statuses. Repeat the parameter to match any of several values (up to 50). */
        status?: components['schemas']['LoanStatus'][] | null;
        /** @description Only loans of these kinds. Repeat the parameter to match any of several values (up to 50). */
        type?: components['schemas']['LoanType'][] | null;
        /** @description Only delinquent (`true`) or current (`false`) loans. */
        is_delinquent?: boolean | null;
        /** @description Only locked (`true`) or unlocked (`false`) loans. */
        is_locked?: boolean | null;
        /** @description Only loans from these leads. Repeat the parameter to match any of several values (up to 50). */
        lead?: string[] | null;
        /** @description Only loans at these merchants. Repeat the parameter to match any of several values (up to 50). */
        merchant?: string[] | null;
        /** @description Only loans at merchants with these codes. Repeat the parameter to match any of several values (up to 50). */
        merchant_code?: string[] | null;
        /** @description Only loans at these businesses' merchants. Repeat the parameter to match any of several values (up to 50). */
        business?: string[] | null;
        /** @description Only loans of borrowers with these usernames. Repeat the parameter to match any of several values (up to 50). */
        user?: string[] | null;
        /** @description Only loans from lenders with these keys. Repeat the parameter to match any of several values (up to 50). */
        originator?: string[] | null;
        /** @description Only loans for these products. Repeat the parameter to match any of several values (up to 50). */
        product?: string[] | null;
        /** @description Only parts of these loans. Repeat the parameter to match any of several values (up to 50). */
        parent?: string[] | null;
        /** @description Only loans with these lender references. Repeat the parameter to match any of several values (up to 50). */
        reference_id?: string[] | null;
        /** @description Only results created at or after this ISO 8601 date or datetime. */
        date_created__gte?: string | null;
        /** @description Only results created before this ISO 8601 date or datetime. */
        date_created__lt?: string | null;
        /** @description Only results updated at or after this ISO 8601 date or datetime. */
        date_updated__gte?: string | null;
        /** @description Only results updated before this ISO 8601 date or datetime. */
        date_updated__lt?: string | null;
        /** @description Only results approved at or after this ISO 8601 date or datetime. */
        date_approved__gte?: string | null;
        /** @description Only results approved before this ISO 8601 date or datetime. */
        date_approved__lt?: string | null;
        /** @description Only results funded at or after this ISO 8601 date or datetime. */
        date_funded__gte?: string | null;
        /** @description Only results funded before this ISO 8601 date or datetime. */
        date_funded__lt?: string | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `-date_created` (default), `date_created`, `-date_updated`, `date_updated`. A cursor only works with the ordering it was issued for. */
        ordering?: ('-date_created' | 'date_created' | '-date_updated' | 'date_updated') | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *           "code": "AB12CD",
           *           "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *           "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *           "product_id": null,
           *           "parent_id": null,
           *           "customer": {
           *             "id": "ann",
           *             "username": "ann",
           *             "email": "ann@example.com",
           *             "first_name": "Ann",
           *             "last_name": "Smith"
           *           },
           *           "originator": {
           *             "key": "acme",
           *             "name": "Acme Lending",
           *             "description": "Point-of-sale financing.",
           *             "disclaimer": "Subject to credit approval.",
           *             "image": "https://cdn.example.com/acme.png",
           *             "email": "support@example.com",
           *             "phone": "+18005550100",
           *             "website": "https://www.example.com"
           *           },
           *           "type": "installment_loan",
           *           "status": "funded",
           *           "reference_id": "LN-48213",
           *           "approved_amount": {
           *             "amount": "2500.00",
           *             "currency": "USD"
           *           },
           *           "funded_amount": {
           *             "amount": "2500.00",
           *             "currency": "USD"
           *           },
           *           "payment": {
           *             "amount": "118.75",
           *             "currency": "USD"
           *           },
           *           "payment_frequency": "month",
           *           "downpayment": null,
           *           "apr": "14.99",
           *           "term_length": 24,
           *           "term_unit": "month",
           *           "is_locked": false,
           *           "is_delinquent": false,
           *           "bank_name": null,
           *           "date_created": "2026-11-20T08:20:00+00:00",
           *           "date_updated": "2026-11-22T10:00:00+00:00",
           *           "date_approved": "2026-11-20T08:25:00+00:00",
           *           "date_funded": "2026-11-22T10:00:00+00:00"
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['LoanPage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      500: components['responses']['ServerError'];
    };
  };
  getLoan: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The loan's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "code": "AB12CD",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "product_id": null,
           *       "parent_id": null,
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "originator": {
           *         "key": "acme",
           *         "name": "Acme Lending",
           *         "description": "Point-of-sale financing.",
           *         "disclaimer": "Subject to credit approval.",
           *         "image": "https://cdn.example.com/acme.png",
           *         "email": "support@example.com",
           *         "phone": "+18005550100",
           *         "website": "https://www.example.com"
           *       },
           *       "type": "installment_loan",
           *       "status": "funded",
           *       "reference_id": "LN-48213",
           *       "approved_amount": {
           *         "amount": "2500.00",
           *         "currency": "USD"
           *       },
           *       "funded_amount": {
           *         "amount": "2500.00",
           *         "currency": "USD"
           *       },
           *       "payment": {
           *         "amount": "118.75",
           *         "currency": "USD"
           *       },
           *       "payment_frequency": "month",
           *       "downpayment": null,
           *       "apr": "14.99",
           *       "term_length": 24,
           *       "term_unit": "month",
           *       "is_locked": false,
           *       "is_delinquent": false,
           *       "bank_name": null,
           *       "date_created": "2026-11-20T08:20:00+00:00",
           *       "date_updated": "2026-11-22T10:00:00+00:00",
           *       "date_approved": "2026-11-20T08:25:00+00:00",
           *       "date_funded": "2026-11-22T10:00:00+00:00",
           *       "is_escrow": false,
           *       "items_requested": "Sofa",
           *       "stipulation_url": null,
           *       "contract_url": "https://lender.example/contracts/LN-48213.pdf",
           *       "actions": {
           *         "refresh": true,
           *         "create_order": true,
           *         "sdk_callback": false,
           *         "sdk_params": false
           *       }
           *     }
           */
          'application/json': components['schemas']['LoanDetail'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  createLoanOrder: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The loan's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "status": "sent",
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "alternate_id": null,
           *       "service_date": null,
           *       "tax": {
           *         "amount": "103.13",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "fee": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1402.13",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-22T10:05:00+00:00",
           *       "date_updated": "2026-11-22T10:06:00+00:00",
           *       "date_approved": null,
           *       "date_shipped": null,
           *       "date_paid": null,
           *       "date_cancelled": null,
           *       "date_refunded": null,
           *       "items": [
           *         {
           *           "id": "2f3e4d5c-6b7a-4f8e-9d0c-1b2a3f4e5d6c",
           *           "reference_id": null,
           *           "description": "Three-seat sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Acme",
           *           "condition": "new",
           *           "sku": "SOFA-3",
           *           "date_created": "2026-11-22T10:05:00+00:00",
           *           "date_updated": "2026-11-22T10:05:00+00:00"
           *         }
           *       ],
           *       "parts": [],
           *       "subtotal": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "errors": null,
           *       "approval_url": null,
           *       "order_url": "https://apply.paypossible.com/orders/1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "actions": {
           *         "approve": false,
           *         "cancel": true,
           *         "pay": false,
           *         "refund": false,
           *         "send": true,
           *         "ship": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "update": true,
           *         "delete": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OrderDetail'];
        };
      };
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "status": "sent",
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "alternate_id": null,
           *       "service_date": null,
           *       "tax": {
           *         "amount": "103.13",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "fee": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1402.13",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-22T10:05:00+00:00",
           *       "date_updated": "2026-11-22T10:06:00+00:00",
           *       "date_approved": null,
           *       "date_shipped": null,
           *       "date_paid": null,
           *       "date_cancelled": null,
           *       "date_refunded": null,
           *       "items": [
           *         {
           *           "id": "2f3e4d5c-6b7a-4f8e-9d0c-1b2a3f4e5d6c",
           *           "reference_id": null,
           *           "description": "Three-seat sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Acme",
           *           "condition": "new",
           *           "sku": "SOFA-3",
           *           "date_created": "2026-11-22T10:05:00+00:00",
           *           "date_updated": "2026-11-22T10:05:00+00:00"
           *         }
           *       ],
           *       "parts": [],
           *       "subtotal": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "errors": null,
           *       "approval_url": null,
           *       "order_url": "https://apply.paypossible.com/orders/1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "actions": {
           *         "approve": false,
           *         "cancel": true,
           *         "pay": false,
           *         "refund": false,
           *         "send": true,
           *         "ship": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "update": true,
           *         "delete": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OrderDetail'];
        };
      };
      /**
       * @description Error codes:
       *
       *     - `loan_declined`: An order can't be created for the loan: it was declined or not funded.
       *     - `loan_locked`: An order can't be created for the loan: it is locked.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailed'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  sdkCallbackLoan: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The loan's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['SDKCallbackInput'];
      };
    };
    responses: {
      /** @description Accepted */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "code": "AB12CD",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "product_id": null,
           *       "parent_id": null,
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "originator": {
           *         "key": "acme",
           *         "name": "Acme Lending",
           *         "description": "Point-of-sale financing.",
           *         "disclaimer": "Subject to credit approval.",
           *         "image": "https://cdn.example.com/acme.png",
           *         "email": "support@example.com",
           *         "phone": "+18005550100",
           *         "website": "https://www.example.com"
           *       },
           *       "type": "installment_loan",
           *       "status": "funded",
           *       "reference_id": "LN-48213",
           *       "approved_amount": {
           *         "amount": "2500.00",
           *         "currency": "USD"
           *       },
           *       "funded_amount": {
           *         "amount": "2500.00",
           *         "currency": "USD"
           *       },
           *       "payment": {
           *         "amount": "118.75",
           *         "currency": "USD"
           *       },
           *       "payment_frequency": "month",
           *       "downpayment": null,
           *       "apr": "14.99",
           *       "term_length": 24,
           *       "term_unit": "month",
           *       "is_locked": false,
           *       "is_delinquent": false,
           *       "bank_name": null,
           *       "date_created": "2026-11-20T08:20:00+00:00",
           *       "date_updated": "2026-11-22T10:00:00+00:00",
           *       "date_approved": "2026-11-20T08:25:00+00:00",
           *       "date_funded": "2026-11-22T10:00:00+00:00",
           *       "is_escrow": false,
           *       "items_requested": "Sofa",
           *       "stipulation_url": null,
           *       "contract_url": "https://lender.example/contracts/LN-48213.pdf",
           *       "actions": {
           *         "refresh": true,
           *         "create_order": true,
           *         "sdk_callback": false,
           *         "sdk_params": false
           *       }
           *     }
           */
          'application/json': components['schemas']['LoanDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  getLoanSdkParams: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The loan's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "session_token": "abc123"
           *     }
           */
          'application/json': Record<string, unknown> | null;
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  refreshLoan: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The loan's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Accepted */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "code": "AB12CD",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "product_id": null,
           *       "parent_id": null,
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "originator": {
           *         "key": "acme",
           *         "name": "Acme Lending",
           *         "description": "Point-of-sale financing.",
           *         "disclaimer": "Subject to credit approval.",
           *         "image": "https://cdn.example.com/acme.png",
           *         "email": "support@example.com",
           *         "phone": "+18005550100",
           *         "website": "https://www.example.com"
           *       },
           *       "type": "installment_loan",
           *       "status": "funded",
           *       "reference_id": "LN-48213",
           *       "approved_amount": {
           *         "amount": "2500.00",
           *         "currency": "USD"
           *       },
           *       "funded_amount": {
           *         "amount": "2500.00",
           *         "currency": "USD"
           *       },
           *       "payment": {
           *         "amount": "118.75",
           *         "currency": "USD"
           *       },
           *       "payment_frequency": "month",
           *       "downpayment": null,
           *       "apr": "14.99",
           *       "term_length": 24,
           *       "term_unit": "month",
           *       "is_locked": false,
           *       "is_delinquent": false,
           *       "bank_name": null,
           *       "date_created": "2026-11-20T08:20:00+00:00",
           *       "date_updated": "2026-11-22T10:00:00+00:00",
           *       "date_approved": "2026-11-20T08:25:00+00:00",
           *       "date_funded": "2026-11-22T10:00:00+00:00",
           *       "is_escrow": false,
           *       "items_requested": "Sofa",
           *       "stipulation_url": null,
           *       "contract_url": "https://lender.example/contracts/LN-48213.pdf",
           *       "actions": {
           *         "refresh": true,
           *         "create_order": true,
           *         "sdk_callback": false,
           *         "sdk_params": false
           *       },
           *       "task_id": "6f1d2c3b-4a59-4e68-9d7c-8b6a5f4e3d2c"
           *     }
           */
          'application/json': components['schemas']['LoanDetailWithTask'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailed'];
      404: components['responses']['NotFound'];
      429: components['responses']['TooManyRequests'];
      500: components['responses']['ServerError'];
    };
  };
  listOrders: {
    parameters: {
      query?: {
        /** @description Only orders with these statuses. Repeat the parameter to match any of several values (up to 50). */
        status?: components['schemas']['OrderStatus'][] | null;
        /** @description Only orders from these leads. Repeat the parameter to match any of several values (up to 50). */
        lead?: string[] | null;
        /** @description Only orders paid by these loans. Repeat the parameter to match any of several values (up to 50). */
        loan?: string[] | null;
        /** @description Only orders at these merchants. Repeat the parameter to match any of several values (up to 50). */
        merchant?: string[] | null;
        /** @description Only orders at merchants with these codes. Repeat the parameter to match any of several values (up to 50). */
        merchant_code?: string[] | null;
        /** @description Only orders at these businesses' merchants. Repeat the parameter to match any of several values (up to 50). */
        business?: string[] | null;
        /** @description Only orders of customers with these usernames. Repeat the parameter to match any of several values (up to 50). */
        user?: string[] | null;
        /** @description Only orders with these references. Repeat the parameter to match any of several values (up to 50). */
        reference_id?: string[] | null;
        /** @description Only orders with these alternate references. Repeat the parameter to match any of several values (up to 50). */
        alternate_id?: string[] | null;
        /** @description Only orders with these Shopify ids. Repeat the parameter to match any of several values (up to 50). */
        shopify_id?: string[] | null;
        /** @description Only results created at or after this ISO 8601 date or datetime. */
        date_created__gte?: string | null;
        /** @description Only results created before this ISO 8601 date or datetime. */
        date_created__lt?: string | null;
        /** @description Only results updated at or after this ISO 8601 date or datetime. */
        date_updated__gte?: string | null;
        /** @description Only results updated before this ISO 8601 date or datetime. */
        date_updated__lt?: string | null;
        /** @description Only results approved at or after this ISO 8601 date or datetime. */
        date_approved__gte?: string | null;
        /** @description Only results approved before this ISO 8601 date or datetime. */
        date_approved__lt?: string | null;
        /** @description Only results shipped at or after this ISO 8601 date or datetime. */
        date_shipped__gte?: string | null;
        /** @description Only results shipped before this ISO 8601 date or datetime. */
        date_shipped__lt?: string | null;
        /** @description Only results paid at or after this ISO 8601 date or datetime. */
        date_paid__gte?: string | null;
        /** @description Only results paid before this ISO 8601 date or datetime. */
        date_paid__lt?: string | null;
        /** @description Only results cancelled at or after this ISO 8601 date or datetime. */
        date_cancelled__gte?: string | null;
        /** @description Only results cancelled before this ISO 8601 date or datetime. */
        date_cancelled__lt?: string | null;
        /** @description Only results refunded at or after this ISO 8601 date or datetime. */
        date_refunded__gte?: string | null;
        /** @description Only results refunded before this ISO 8601 date or datetime. */
        date_refunded__lt?: string | null;
        /** @description Opaque cursor from a previous page's `next` or `previous` link. Omit it for the first page. */
        cursor?: string | null;
        /** @description Results per page, 50 by default. Values are clamped to 1–100. */
        page_size?: number | null;
        /** @description Sort order: `-date_created` (default), `date_created`, `-date_updated`, `date_updated`, `-total`, `total`. A cursor only works with the ordering it was issued for. */
        ordering?:
          | (
              | '-date_created'
              | 'date_created'
              | '-date_updated'
              | 'date_updated'
              | '-total'
              | 'total'
            )
          | null;
        /** @description Include `count`, the number of matching results, on the first page (ignored with a cursor). Counted up to 10,000; above that `count` is 10000 and `count_capped` is true. Takes extra time on large lists, more with filters: ask only when you need a total. */
        count?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "next": "https://app.paypossible.com/api/v2/...?cursor=cD0yMDI2LTEy",
           *       "previous": null,
           *       "results": [
           *         {
           *           "id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *           "status": "sent",
           *           "customer": {
           *             "id": "ann",
           *             "username": "ann",
           *             "email": "ann@example.com",
           *             "first_name": "Ann",
           *             "last_name": "Smith"
           *           },
           *           "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *           "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *           "loan_id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *           "purchase_order": "PO-1001",
           *           "reference_id": null,
           *           "alternate_id": null,
           *           "service_date": null,
           *           "tax": {
           *             "amount": "103.13",
           *             "currency": "USD"
           *           },
           *           "shipping": {
           *             "amount": "0.00",
           *             "currency": "USD"
           *           },
           *           "discount": {
           *             "amount": "0.00",
           *             "currency": "USD"
           *           },
           *           "fee": {
           *             "amount": "0.00",
           *             "currency": "USD"
           *           },
           *           "total": {
           *             "amount": "1402.13",
           *             "currency": "USD"
           *           },
           *           "date_created": "2026-11-22T10:05:00+00:00",
           *           "date_updated": "2026-11-22T10:06:00+00:00",
           *           "date_approved": null,
           *           "date_shipped": null,
           *           "date_paid": null,
           *           "date_cancelled": null,
           *           "date_refunded": null
           *         }
           *       ],
           *       "count": null,
           *       "count_capped": null
           *     }
           */
          'application/json': components['schemas']['OrderPage'];
        };
      };
      /** @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ValidationErrors'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      500: components['responses']['ServerError'];
    };
  };
  createOrder: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['OrderCreate'];
      };
    };
    responses: {
      /** @description Created */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "status": "sent",
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "alternate_id": null,
           *       "service_date": null,
           *       "tax": {
           *         "amount": "103.13",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "fee": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1402.13",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-22T10:05:00+00:00",
           *       "date_updated": "2026-11-22T10:06:00+00:00",
           *       "date_approved": null,
           *       "date_shipped": null,
           *       "date_paid": null,
           *       "date_cancelled": null,
           *       "date_refunded": null,
           *       "items": [
           *         {
           *           "id": "2f3e4d5c-6b7a-4f8e-9d0c-1b2a3f4e5d6c",
           *           "reference_id": null,
           *           "description": "Three-seat sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Acme",
           *           "condition": "new",
           *           "sku": "SOFA-3",
           *           "date_created": "2026-11-22T10:05:00+00:00",
           *           "date_updated": "2026-11-22T10:05:00+00:00"
           *         }
           *       ],
           *       "parts": [],
           *       "subtotal": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "errors": null,
           *       "approval_url": null,
           *       "order_url": "https://apply.paypossible.com/orders/1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "actions": {
           *         "approve": false,
           *         "cancel": true,
           *         "pay": false,
           *         "refund": false,
           *         "send": true,
           *         "ship": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "update": true,
           *         "delete": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OrderDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailed'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  getOrder: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The order's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "status": "sent",
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "alternate_id": null,
           *       "service_date": null,
           *       "tax": {
           *         "amount": "103.13",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "fee": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1402.13",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-22T10:05:00+00:00",
           *       "date_updated": "2026-11-22T10:06:00+00:00",
           *       "date_approved": null,
           *       "date_shipped": null,
           *       "date_paid": null,
           *       "date_cancelled": null,
           *       "date_refunded": null,
           *       "items": [
           *         {
           *           "id": "2f3e4d5c-6b7a-4f8e-9d0c-1b2a3f4e5d6c",
           *           "reference_id": null,
           *           "description": "Three-seat sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Acme",
           *           "condition": "new",
           *           "sku": "SOFA-3",
           *           "date_created": "2026-11-22T10:05:00+00:00",
           *           "date_updated": "2026-11-22T10:05:00+00:00"
           *         }
           *       ],
           *       "parts": [],
           *       "subtotal": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "errors": null,
           *       "approval_url": null,
           *       "order_url": "https://apply.paypossible.com/orders/1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "actions": {
           *         "approve": false,
           *         "cancel": true,
           *         "pay": false,
           *         "refund": false,
           *         "send": true,
           *         "ship": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "update": true,
           *         "delete": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OrderDetail'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  replaceOrder: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The order's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['OrderReplace'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "status": "sent",
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "alternate_id": null,
           *       "service_date": null,
           *       "tax": {
           *         "amount": "103.13",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "fee": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1402.13",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-22T10:05:00+00:00",
           *       "date_updated": "2026-11-22T10:06:00+00:00",
           *       "date_approved": null,
           *       "date_shipped": null,
           *       "date_paid": null,
           *       "date_cancelled": null,
           *       "date_refunded": null,
           *       "items": [
           *         {
           *           "id": "2f3e4d5c-6b7a-4f8e-9d0c-1b2a3f4e5d6c",
           *           "reference_id": null,
           *           "description": "Three-seat sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Acme",
           *           "condition": "new",
           *           "sku": "SOFA-3",
           *           "date_created": "2026-11-22T10:05:00+00:00",
           *           "date_updated": "2026-11-22T10:05:00+00:00"
           *         }
           *       ],
           *       "parts": [],
           *       "subtotal": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "errors": null,
           *       "approval_url": null,
           *       "order_url": "https://apply.paypossible.com/orders/1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "actions": {
           *         "approve": false,
           *         "cancel": true,
           *         "pay": false,
           *         "refund": false,
           *         "send": true,
           *         "ship": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "update": true,
           *         "delete": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OrderDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedPermissionDenied'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  deleteOrder: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The order's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description No Content */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedPermissionDenied'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  updateOrder: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The order's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['OrderUpdate'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "status": "sent",
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "alternate_id": null,
           *       "service_date": null,
           *       "tax": {
           *         "amount": "103.13",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "fee": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1402.13",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-22T10:05:00+00:00",
           *       "date_updated": "2026-11-22T10:06:00+00:00",
           *       "date_approved": null,
           *       "date_shipped": null,
           *       "date_paid": null,
           *       "date_cancelled": null,
           *       "date_refunded": null,
           *       "items": [
           *         {
           *           "id": "2f3e4d5c-6b7a-4f8e-9d0c-1b2a3f4e5d6c",
           *           "reference_id": null,
           *           "description": "Three-seat sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Acme",
           *           "condition": "new",
           *           "sku": "SOFA-3",
           *           "date_created": "2026-11-22T10:05:00+00:00",
           *           "date_updated": "2026-11-22T10:05:00+00:00"
           *         }
           *       ],
           *       "parts": [],
           *       "subtotal": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "errors": null,
           *       "approval_url": null,
           *       "order_url": "https://apply.paypossible.com/orders/1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "actions": {
           *         "approve": false,
           *         "cancel": true,
           *         "pay": false,
           *         "refund": false,
           *         "send": true,
           *         "ship": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "update": true,
           *         "delete": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OrderDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedPermissionDenied'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  approveOrder: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The order's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['ApproveInput'];
      };
    };
    responses: {
      /** @description Accepted */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "status": "sent",
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "alternate_id": null,
           *       "service_date": null,
           *       "tax": {
           *         "amount": "103.13",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "fee": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1402.13",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-22T10:05:00+00:00",
           *       "date_updated": "2026-11-22T10:06:00+00:00",
           *       "date_approved": null,
           *       "date_shipped": null,
           *       "date_paid": null,
           *       "date_cancelled": null,
           *       "date_refunded": null,
           *       "items": [
           *         {
           *           "id": "2f3e4d5c-6b7a-4f8e-9d0c-1b2a3f4e5d6c",
           *           "reference_id": null,
           *           "description": "Three-seat sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Acme",
           *           "condition": "new",
           *           "sku": "SOFA-3",
           *           "date_created": "2026-11-22T10:05:00+00:00",
           *           "date_updated": "2026-11-22T10:05:00+00:00"
           *         }
           *       ],
           *       "parts": [],
           *       "subtotal": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "errors": null,
           *       "approval_url": null,
           *       "order_url": "https://apply.paypossible.com/orders/1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "actions": {
           *         "approve": false,
           *         "cancel": true,
           *         "pay": false,
           *         "refund": false,
           *         "send": true,
           *         "ship": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "update": true,
           *         "delete": false
           *       },
           *       "task_id": "6f1d2c3b-4a59-4e68-9d7c-8b6a5f4e3d2c"
           *     }
           */
          'application/json': components['schemas']['OrderDetailWithTask'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  cancelOrder: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The order's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Accepted */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "status": "sent",
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "alternate_id": null,
           *       "service_date": null,
           *       "tax": {
           *         "amount": "103.13",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "fee": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1402.13",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-22T10:05:00+00:00",
           *       "date_updated": "2026-11-22T10:06:00+00:00",
           *       "date_approved": null,
           *       "date_shipped": null,
           *       "date_paid": null,
           *       "date_cancelled": null,
           *       "date_refunded": null,
           *       "items": [
           *         {
           *           "id": "2f3e4d5c-6b7a-4f8e-9d0c-1b2a3f4e5d6c",
           *           "reference_id": null,
           *           "description": "Three-seat sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Acme",
           *           "condition": "new",
           *           "sku": "SOFA-3",
           *           "date_created": "2026-11-22T10:05:00+00:00",
           *           "date_updated": "2026-11-22T10:05:00+00:00"
           *         }
           *       ],
           *       "parts": [],
           *       "subtotal": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "errors": null,
           *       "approval_url": null,
           *       "order_url": "https://apply.paypossible.com/orders/1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "actions": {
           *         "approve": false,
           *         "cancel": true,
           *         "pay": false,
           *         "refund": false,
           *         "send": true,
           *         "ship": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "update": true,
           *         "delete": false
           *       },
           *       "task_id": "6f1d2c3b-4a59-4e68-9d7c-8b6a5f4e3d2c"
           *     }
           */
          'application/json': components['schemas']['OrderDetailWithTask'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  payOrder: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The order's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Accepted */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "status": "sent",
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "alternate_id": null,
           *       "service_date": null,
           *       "tax": {
           *         "amount": "103.13",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "fee": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1402.13",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-22T10:05:00+00:00",
           *       "date_updated": "2026-11-22T10:06:00+00:00",
           *       "date_approved": null,
           *       "date_shipped": null,
           *       "date_paid": null,
           *       "date_cancelled": null,
           *       "date_refunded": null,
           *       "items": [
           *         {
           *           "id": "2f3e4d5c-6b7a-4f8e-9d0c-1b2a3f4e5d6c",
           *           "reference_id": null,
           *           "description": "Three-seat sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Acme",
           *           "condition": "new",
           *           "sku": "SOFA-3",
           *           "date_created": "2026-11-22T10:05:00+00:00",
           *           "date_updated": "2026-11-22T10:05:00+00:00"
           *         }
           *       ],
           *       "parts": [],
           *       "subtotal": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "errors": null,
           *       "approval_url": null,
           *       "order_url": "https://apply.paypossible.com/orders/1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "actions": {
           *         "approve": false,
           *         "cancel": true,
           *         "pay": false,
           *         "refund": false,
           *         "send": true,
           *         "ship": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "update": true,
           *         "delete": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OrderDetail'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  refundOrder: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The order's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Accepted */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "status": "sent",
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "alternate_id": null,
           *       "service_date": null,
           *       "tax": {
           *         "amount": "103.13",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "fee": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1402.13",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-22T10:05:00+00:00",
           *       "date_updated": "2026-11-22T10:06:00+00:00",
           *       "date_approved": null,
           *       "date_shipped": null,
           *       "date_paid": null,
           *       "date_cancelled": null,
           *       "date_refunded": null,
           *       "items": [
           *         {
           *           "id": "2f3e4d5c-6b7a-4f8e-9d0c-1b2a3f4e5d6c",
           *           "reference_id": null,
           *           "description": "Three-seat sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Acme",
           *           "condition": "new",
           *           "sku": "SOFA-3",
           *           "date_created": "2026-11-22T10:05:00+00:00",
           *           "date_updated": "2026-11-22T10:05:00+00:00"
           *         }
           *       ],
           *       "parts": [],
           *       "subtotal": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "errors": null,
           *       "approval_url": null,
           *       "order_url": "https://apply.paypossible.com/orders/1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "actions": {
           *         "approve": false,
           *         "cancel": true,
           *         "pay": false,
           *         "refund": false,
           *         "send": true,
           *         "ship": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "update": true,
           *         "delete": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OrderDetail'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  sendOrder: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The order's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Accepted */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "status": "sent",
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "alternate_id": null,
           *       "service_date": null,
           *       "tax": {
           *         "amount": "103.13",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "fee": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1402.13",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-22T10:05:00+00:00",
           *       "date_updated": "2026-11-22T10:06:00+00:00",
           *       "date_approved": null,
           *       "date_shipped": null,
           *       "date_paid": null,
           *       "date_cancelled": null,
           *       "date_refunded": null,
           *       "items": [
           *         {
           *           "id": "2f3e4d5c-6b7a-4f8e-9d0c-1b2a3f4e5d6c",
           *           "reference_id": null,
           *           "description": "Three-seat sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Acme",
           *           "condition": "new",
           *           "sku": "SOFA-3",
           *           "date_created": "2026-11-22T10:05:00+00:00",
           *           "date_updated": "2026-11-22T10:05:00+00:00"
           *         }
           *       ],
           *       "parts": [],
           *       "subtotal": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "errors": null,
           *       "approval_url": null,
           *       "order_url": "https://apply.paypossible.com/orders/1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "actions": {
           *         "approve": false,
           *         "cancel": true,
           *         "pay": false,
           *         "refund": false,
           *         "send": true,
           *         "ship": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "update": true,
           *         "delete": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OrderDetail'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  shipOrder: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The order's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['ShipInput'];
      };
    };
    responses: {
      /** @description Accepted */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "status": "sent",
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "alternate_id": null,
           *       "service_date": null,
           *       "tax": {
           *         "amount": "103.13",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "fee": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1402.13",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-22T10:05:00+00:00",
           *       "date_updated": "2026-11-22T10:06:00+00:00",
           *       "date_approved": null,
           *       "date_shipped": null,
           *       "date_paid": null,
           *       "date_cancelled": null,
           *       "date_refunded": null,
           *       "items": [
           *         {
           *           "id": "2f3e4d5c-6b7a-4f8e-9d0c-1b2a3f4e5d6c",
           *           "reference_id": null,
           *           "description": "Three-seat sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Acme",
           *           "condition": "new",
           *           "sku": "SOFA-3",
           *           "date_created": "2026-11-22T10:05:00+00:00",
           *           "date_updated": "2026-11-22T10:05:00+00:00"
           *         }
           *       ],
           *       "parts": [],
           *       "subtotal": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "errors": null,
           *       "approval_url": null,
           *       "order_url": "https://apply.paypossible.com/orders/1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "actions": {
           *         "approve": false,
           *         "cancel": true,
           *         "pay": false,
           *         "refund": false,
           *         "send": true,
           *         "ship": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "update": true,
           *         "delete": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OrderDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  sdkCallbackOrder: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The order's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['SDKCallbackInput'];
      };
    };
    responses: {
      /** @description Accepted */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "status": "sent",
           *       "customer": {
           *         "id": "ann",
           *         "username": "ann",
           *         "email": "ann@example.com",
           *         "first_name": "Ann",
           *         "last_name": "Smith"
           *       },
           *       "merchant_id": "7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d",
           *       "lead_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
           *       "loan_id": "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
           *       "purchase_order": "PO-1001",
           *       "reference_id": null,
           *       "alternate_id": null,
           *       "service_date": null,
           *       "tax": {
           *         "amount": "103.13",
           *         "currency": "USD"
           *       },
           *       "shipping": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "discount": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "fee": {
           *         "amount": "0.00",
           *         "currency": "USD"
           *       },
           *       "total": {
           *         "amount": "1402.13",
           *         "currency": "USD"
           *       },
           *       "date_created": "2026-11-22T10:05:00+00:00",
           *       "date_updated": "2026-11-22T10:06:00+00:00",
           *       "date_approved": null,
           *       "date_shipped": null,
           *       "date_paid": null,
           *       "date_cancelled": null,
           *       "date_refunded": null,
           *       "items": [
           *         {
           *           "id": "2f3e4d5c-6b7a-4f8e-9d0c-1b2a3f4e5d6c",
           *           "reference_id": null,
           *           "description": "Three-seat sofa",
           *           "quantity": 1,
           *           "price": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "amount": {
           *             "amount": "1299.00",
           *             "currency": "USD"
           *           },
           *           "brand": "Acme",
           *           "condition": "new",
           *           "sku": "SOFA-3",
           *           "date_created": "2026-11-22T10:05:00+00:00",
           *           "date_updated": "2026-11-22T10:05:00+00:00"
           *         }
           *       ],
           *       "parts": [],
           *       "subtotal": {
           *         "amount": "1299.00",
           *         "currency": "USD"
           *       },
           *       "errors": null,
           *       "approval_url": null,
           *       "order_url": "https://apply.paypossible.com/orders/1e2d3c4b-5a6f-4e7d-8c9b-0a1f2e3d4c5b",
           *       "actions": {
           *         "approve": false,
           *         "cancel": true,
           *         "pay": false,
           *         "refund": false,
           *         "send": true,
           *         "ship": false,
           *         "sdk_callback": false,
           *         "sdk_params": false,
           *         "update": true,
           *         "delete": false
           *       }
           *     }
           */
          'application/json': components['schemas']['OrderDetail'];
        };
      };
      /**
       * @description Invalid input: field errors (`ValidationErrors`), keyed by this operation's input fields.
       *
       *     Error codes:
       *
       *     - `parse_error`: The request body could not be parsed as JSON.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json':
            | components['schemas']['ValidationErrors']
            | components['schemas']['ErrorResponse'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenCsrfFailedTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      415: components['responses']['UnsupportedMediaType'];
      500: components['responses']['ServerError'];
    };
  };
  getOrderSdkParams: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The order's `id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "session_token": "abc123"
           *     }
           */
          'application/json': Record<string, unknown> | null;
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['ForbiddenTransitionNotAllowed'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  getTask: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description The task's id, from an action's `task_id`. */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "id": "6f1d2c3b-4a59-4e68-9d7c-8b6a5f4e3d2c",
           *       "state": "running",
           *       "progress": {
           *         "current": 1,
           *         "total": 2
           *       }
           *     }
           */
          'application/json': components['schemas']['Task'];
        };
      };
      401: components['responses']['Unauthorized'];
      403: components['responses']['Forbidden'];
      404: components['responses']['NotFound'];
      500: components['responses']['ServerError'];
    };
  };
  statusChanged: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['StatusWebhook'];
      };
    };
    responses: {
      /** @description OK */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
}
