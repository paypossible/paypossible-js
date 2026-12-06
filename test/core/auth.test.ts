import { describe, expect, it } from 'vitest';
import { credentialsFromAuth, sendsCredentials } from '../../src/core/auth.ts';

describe('credentialsFromAuth', () => {
  it('formats token credentials', async () => {
    const provider = credentialsFromAuth({ type: 'token', token: 'abc123' });
    expect(await provider.authorization()).toBe('Token abc123');
  });

  it('formats JWT credentials', async () => {
    const provider = credentialsFromAuth({ type: 'jwt', token: 'eyJ.a.b' });
    expect(await provider.authorization()).toBe('JWT eyJ.a.b');
  });

  it('asks a token function for the current token on every call', async () => {
    const tokens = ['first', 'second'];
    const provider = credentialsFromAuth({ type: 'jwt', token: async () => tokens.shift() ?? '' });
    expect(await provider.authorization()).toBe('JWT first');
    expect(await provider.authorization()).toBe('JWT second');
  });

  it.each(['', ' ', 'has space', 'line\nbreak'])(
    'rejects the malformed static token %j without echoing it',
    (token) => {
      const attempt = () => credentialsFromAuth({ type: 'token', token });
      expect(attempt).toThrow(TypeError);
      try {
        attempt();
      } catch (error) {
        if (token.trim() !== '') expect((error as Error).message).not.toContain(token);
      }
    },
  );

  it('rejects a malformed token from a function when it is used', async () => {
    const provider = credentialsFromAuth({ type: 'jwt', token: () => 'secret value' });
    await expect(provider.authorization()).rejects.toThrow(/Invalid jwt credential/);
    await expect(provider.authorization()).rejects.not.toThrow(/secret/);
  });
});

describe('sendsCredentials', () => {
  it('sends them where they are required or allowed', () => {
    expect(sendsCredentials('required')).toBe(true);
    expect(sendsCredentials('optional')).toBe(true);
  });

  it('withholds them from public and anonymous-only endpoints', () => {
    expect(sendsCredentials('ignored')).toBe(false);
    expect(sendsCredentials('anonymousOnly')).toBe(false);
  });
});
