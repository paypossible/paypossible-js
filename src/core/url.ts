/** URL building: path templates, query strings and the base URL. */

export type QueryValue = string | number | boolean | Date | null | undefined;
export type QueryInput = Record<string, QueryValue | readonly QueryValue[]>;

/**
 * Fills `{name}` placeholders, percent-encoding each value. Email addresses and
 * merchant codes are used as ids, so `+` and `@` must be encoded.
 */
export function buildPath(
  operationId: string,
  template: string,
  params: Readonly<Record<string, string | number>> | undefined,
): string {
  return template.replace(/\{([^}]+)\}/g, (_match, name: string) => {
    const value = params?.[name];
    if (value === undefined || value === '') {
      throw new TypeError(`${operationId}: missing path parameter "${name}"`);
    }
    return encodeURIComponent(String(value));
  });
}

function serialise(key: string, value: QueryValue): string | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new TypeError(`Query parameter "${key}" is an invalid Date`);
    }
    return value.toISOString();
  }
  throw new TypeError(
    `Query parameter "${key}" must be a string, number, boolean or Date, not ${typeof value}`,
  );
}

/**
 * Serialises query parameters. Arrays repeat the key (`?status=a&status=b`),
 * as the API expects; `null` and `undefined` are left out.
 */
export function buildQuery(params: QueryInput | undefined): string {
  if (params === undefined) return '';
  const search = new URLSearchParams();
  for (const [key, raw] of Object.entries(params)) {
    const values: readonly QueryValue[] = Array.isArray(raw) ? raw : [raw as QueryValue];
    for (const value of values) {
      const serialised = serialise(key, value);
      if (serialised !== undefined) search.append(key, serialised);
    }
  }
  const query = search.toString();
  return query === '' ? '' : `?${query}`;
}

/**
 * Validates a base URL: an origin only, since every API path already starts
 * with `/api/v2`. Returns it without a trailing slash.
 */
export function normaliseBaseUrl(baseUrl: string): string {
  let url: URL;
  try {
    url = new URL(baseUrl);
  } catch {
    throw new TypeError(`baseUrl must be an absolute URL, got "${baseUrl}"`);
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new TypeError(`baseUrl must use http or https, got "${url.protocol}"`);
  }
  if (url.pathname !== '/' || url.search !== '' || url.hash !== '') {
    throw new TypeError(
      `baseUrl must be an origin such as "https://app.paypossible.com", without a path, query or hash; got "${baseUrl}"`,
    );
  }
  return url.origin;
}
