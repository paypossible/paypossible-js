import type { RequestOptions } from '../core/types.ts';
import type {
  PasswordInput,
  SettingsInput,
  SettingsReplace,
  Timezone,
  UserCreate,
  UserDetail,
  UserReplace,
  UserSettings,
  UserUpdate,
} from '../generated/schemas.ts';
import { Resource } from './resource.ts';

/** User accounts: sign-up, your own account (`me`) and its settings. */
export class Users extends Resource {
  /**
   * Create an account: a sign-up, or a business user creating one for a customer.
   * A confirmation email is sent. Without a password, the user logs in with
   * one-time passcodes.
   * @see createUser
   */
  create(body: UserCreate, options?: RequestOptions): Promise<UserDetail> {
    return this.data('createUser', { body, options });
  }

  /**
   * Get your own account.
   * @see getCurrentUser
   */
  getMe(options?: RequestOptions): Promise<UserDetail> {
    return this.data('getCurrentUser', { options });
  }

  /**
   * Replace your own account's details. Omitted optional fields are reset.
   * @see replaceCurrentUser
   */
  replaceMe(body: UserReplace, options?: RequestOptions): Promise<UserDetail> {
    return this.data('replaceCurrentUser', { body, options });
  }

  /**
   * Update your own account. Only the fields sent change; `null` clears a field.
   * @see updateCurrentUser
   */
  updateMe(body: UserUpdate, options?: RequestOptions): Promise<UserDetail> {
    return this.data('updateCurrentUser', { body, options });
  }

  /**
   * Get your settings.
   * @see getUserSettings
   */
  getSettings(options?: RequestOptions): Promise<UserSettings> {
    return this.data('getUserSettings', { options });
  }

  /**
   * Replace your settings. Omitted optional fields are reset.
   * @see replaceUserSettings
   */
  replaceSettings(body: SettingsReplace, options?: RequestOptions): Promise<UserSettings> {
    return this.data('replaceUserSettings', { body, options });
  }

  /**
   * Update your settings. Only the fields sent change.
   * @see updateUserSettings
   */
  updateSettings(body: SettingsInput, options?: RequestOptions): Promise<UserSettings> {
    return this.data('updateUserSettings', { body, options });
  }

  /**
   * List the time zones a user's settings accept. Not paginated.
   * @see listTimezones
   */
  listTimezones(options?: RequestOptions): Promise<Timezone[]> {
    return this.data('listTimezones', { options });
  }

  /**
   * Check a password against the password rules. Resolves when it passes;
   * otherwise throws a `ValidationError` (`password_too_short`, ...).
   * @see validatePassword
   */
  async validatePassword(body: PasswordInput, options?: RequestOptions): Promise<void> {
    await this.data('validatePassword', { body, options });
  }
}
