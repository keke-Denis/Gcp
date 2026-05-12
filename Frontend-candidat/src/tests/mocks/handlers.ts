import { http, HttpResponse } from 'msw';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export const handlers = [
  // Auth endpoints
  http.post(`${API_BASE_URL}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };
    
    if (body.email === 'error@test.com') {
      return HttpResponse.json(
        { message: 'Invalid credentials' },
        { status: 401 }
      );
    }

    return HttpResponse.json(
      {
        token: 'mock-jwt-token-' + Date.now(),
        user: { id: '1', email: body.email, name: 'Test User' },
      },
      { status: 200 }
    );
  }),

  http.post(`${API_BASE_URL}/auth/register`, async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string; name: string };

    if (body.email === 'existing@test.com') {
      return HttpResponse.json(
        { message: 'Email already registered' },
        { status: 409 }
      );
    }

    return HttpResponse.json(
      {
        token: 'mock-jwt-token-' + Date.now(),
        user: { id: '1', email: body.email, name: body.name },
      },
      { status: 201 }
    );
  }),

  // Candidates endpoints
  http.get(`${API_BASE_URL}/candidates`, () => {
    return HttpResponse.json(
      {
        message: 'Liste des candidats recuperee avec succes',
        data: {
          items: [
            {
              id: '1',
              prenom: 'John',
              nom: 'Doe',
              email: 'john@example.com',
              telephone: '0612345678',
              poste: 'Developer',
              annee_experience: 3,
              competence: ['React'],
              statut: 'pending',
              createdAt: new Date().toISOString(),
            },
          ],
          pagination: {
            total: 1,
            page: 1,
            limit: 10,
            totalPages: 1,
          },
        },
      },
      { status: 200 }
    );
  }),

  http.post(`${API_BASE_URL}/candidates`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;

    return HttpResponse.json(
      {
        message: 'Candidat cree avec succes',
        data: {
          id: 'new-candidate-id',
          ...body,
          statut: 'pending',
          createdAt: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
  }),

  http.put(`${API_BASE_URL}/candidates/:id`, async ({ request, params }) => {
    const body = (await request.json()) as Record<string, unknown>;

    return HttpResponse.json(
      {
        message: 'Candidat mis a jour avec succes',
        data: {
          id: params.id,
          ...body,
          updatedAt: new Date().toISOString(),
        },
      },
      { status: 200 }
    );
  }),

  http.delete(`${API_BASE_URL}/candidates/:id`, () => {
    return HttpResponse.json({ message: 'Candidate deleted' }, { status: 200 });
  }),

  http.post(`${API_BASE_URL}/candidates/:id/validate`, ({ params }) => {
    return HttpResponse.json(
      {
        message: 'Candidat valide avec succes',
        data: {
          id: params.id,
          prenom: 'John',
          nom: 'Doe',
          email: 'john@example.com',
          poste: 'Developer',
          annee_experience: 3,
          competence: ['React'],
          statut: 'interviewed',
          updatedAt: new Date().toISOString(),
        },
      },
      { status: 200 }
    );
  }),

  http.post(`${API_BASE_URL}/candidates/:id/reject`, ({ params }) => {
    return HttpResponse.json(
      {
        message: 'Candidat refuse avec succes',
        data: {
          id: params.id,
          prenom: 'John',
          nom: 'Doe',
          email: 'john@example.com',
          poste: 'Developer',
          annee_experience: 3,
          competence: ['React'],
          statut: 'rejected',
          updatedAt: new Date().toISOString(),
        },
      },
      { status: 200 }
    );
  }),
];
