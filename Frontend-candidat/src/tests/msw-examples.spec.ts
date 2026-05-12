import { describe, it, expect } from 'vitest';
import { server } from './mocks';
import { http, HttpResponse } from 'msw';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

describe('MSW - Mock Service Worker Examples', () => {
  it('simule une réponse réussie d\'authentification', async () => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@test.com', password: 'password' }),
    });

    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveProperty('token');
    expect(data).toHaveProperty('user');
    expect(data.user.email).toBe('user@test.com');
  });

  it('retourne une erreur 401 pour les identifiants invalides', async () => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'error@test.com', password: 'wrong' }),
    });

    expect(response.status).toBe(401);
    const data = await response.json();
    expect(data.message).toContain('Invalid credentials');
  });

  it('retourne une erreur 409 pour un email déjà enregistré', async () => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'existing@test.com',
        password: 'password',
        name: 'User',
      }),
    });

    expect(response.status).toBe(409);
    const data = await response.json();
    expect(data.message).toContain('Email already registered');
  });

  it('peut surcharger les handlers MSW pour des tests spécifiques', async () => {
    // Surcharge le handler pour ce test uniquement
    server.use(
      http.post(`${API_BASE_URL}/candidates`, () => {
        return HttpResponse.json(
          { message: 'Service temporarily unavailable' },
          { status: 503 }
        );
      })
    );

    const response = await fetch(`${API_BASE_URL}/candidates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName: 'John' }),
    });

    expect(response.status).toBe(503);
  });

  it('récupère la liste des candidats', async () => {
    const response = await fetch(`${API_BASE_URL}/candidates`);

    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveProperty('data');
    expect(Array.isArray(data.data)).toBe(true);
    expect(data).toHaveProperty('total');
  });

  it('simule un délai réseau avec MSW', async () => {
    // Surcharge avec un délai artificiel
    server.use(
      http.get(`${API_BASE_URL}/candidates`, async () => {
        await new Promise((resolve) => setTimeout(resolve, 100));
        return HttpResponse.json({ data: [] }, { status: 200 });
      })
    );

    const start = Date.now();
    const response = await fetch(`${API_BASE_URL}/candidates`);
    const duration = Date.now() - start;

    expect(response.status).toBe(200);
    expect(duration).toBeGreaterThanOrEqual(100);
  });
});
