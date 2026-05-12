import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('api util', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
  });

  it('définit l’en-tête Authorization avec setApiToken', async () => {
    const { api, setApiToken } = await import('./api');
    setApiToken('token-123');

    expect(api.defaults.headers.common.Authorization).toBe('Bearer token-123');
  });

  it('supprime l’en-tête Authorization lorsque le token est null', async () => {
    const { api, setApiToken } = await import('./api');
    setApiToken('token-123');
    setApiToken(null);

    expect(api.defaults.headers.common.Authorization).toBeUndefined();
  });

  it('applique le token stocké en localStorage à l’import du module', async () => {
    localStorage.setItem('auth_token', 'stored-token');
    const { api } = await import('./api');

    expect(api.defaults.headers.common.Authorization).toBe('Bearer stored-token');
  });
});
