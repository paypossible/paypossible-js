import { describe, expect, it } from 'vitest';
import { buildPath, buildQuery, normaliseBaseUrl } from '../../src/core/url.ts';

describe('buildPath', () => {
  it('percent-encodes values, so email addresses work as ids', () => {
    expect(buildPath('getEmail', '/api/v2/emails/{email}', { email: 'ann+1@example.com' })).toBe(
      '/api/v2/emails/ann%2B1%40example.com',
    );
  });

  it('rejects a missing or empty parameter, naming the operation', () => {
    expect(() => buildPath('getLead', '/api/v2/leads/{id}', {})).toThrow(
      'getLead: missing path parameter "id"',
    );
    expect(() => buildPath('getLead', '/api/v2/leads/{id}', { id: '' })).toThrow(TypeError);
  });

  it('leaves paths without parameters alone', () => {
    expect(buildPath('listLeads', '/api/v2/leads', undefined)).toBe('/api/v2/leads');
  });
});

describe('buildQuery', () => {
  it('repeats the key for each array value', () => {
    expect(buildQuery({ status: ['sent', 'approved'] })).toBe('?status=sent&status=approved');
  });

  it('serialises booleans, numbers and dates', () => {
    const date = new Date('2026-12-01T00:00:00.000Z');
    expect(buildQuery({ count: true, page_size: 25, date_created__gte: date })).toBe(
      '?count=true&page_size=25&date_created__gte=2026-12-01T00%3A00%3A00.000Z',
    );
  });

  it('skips null and undefined', () => {
    expect(buildQuery({ q: null, cursor: undefined, status: [null, 'sent'] })).toBe('?status=sent');
    expect(buildQuery({})).toBe('');
    expect(buildQuery(undefined)).toBe('');
  });

  it('encodes reserved characters', () => {
    expect(buildQuery({ q: 'a+b&c' })).toBe('?q=a%2Bb%26c');
  });

  it('rejects objects and invalid dates', () => {
    expect(() => buildQuery({ q: {} as never })).toThrow('Query parameter "q"');
    expect(() => buildQuery({ date_created__lt: new Date('nope') })).toThrow('invalid Date');
  });
});

describe('normaliseBaseUrl', () => {
  it('accepts an origin, with or without a trailing slash', () => {
    expect(normaliseBaseUrl('https://app.paypossible.com')).toBe('https://app.paypossible.com');
    expect(normaliseBaseUrl('https://app.paypossible.com/')).toBe('https://app.paypossible.com');
    expect(normaliseBaseUrl('http://localhost:8000')).toBe('http://localhost:8000');
  });

  it('rejects a path, since API paths already include /api/v2', () => {
    expect(() => normaliseBaseUrl('https://app.paypossible.com/api/v2')).toThrow('origin');
  });

  it('rejects relative and non-http URLs', () => {
    expect(() => normaliseBaseUrl('/')).toThrow('absolute URL');
    expect(() => normaliseBaseUrl('ftp://example.com')).toThrow('http or https');
  });
});
