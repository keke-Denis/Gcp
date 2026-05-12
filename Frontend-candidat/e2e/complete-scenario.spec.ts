import { test, expect } from '@playwright/test';

type BackendCandidate = {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  telephone?: string;
  poste: string;
  annee_experience: number;
  competence: string[];
  statut?: 'pending' | 'interviewed' | 'hired' | 'rejected';
  commentaire?: string;
  createdAt: string;
  updatedAt?: string;
};

const buildCandidateResponse = (items: BackendCandidate[]) => ({
  message: 'Candidates fetched',
  data: {
    items,
    pagination: {
      page: 1,
      limit: 10,
      total: items.length,
      totalPages: 1,
    },
  },
});

test.describe('Scénario E2E complet', () => {
  test('connexion -> création candidat -> validation -> suppression', async ({
    page,
  }) => {
    const now = new Date('2026-05-12T09:00:00.000Z').toISOString();
    const responseHeaders = {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'access-control-allow-headers': 'Content-Type, Authorization',
    };
    const candidates: BackendCandidate[] = [
      {
        id: 'seed-1',
        prenom: 'Aina',
        nom: 'Rakoto',
        email: 'aina.rakoto@example.com',
        telephone: '+261340000001',
        poste: 'UX Designer',
        annee_experience: 4,
        competence: ['Figma', 'Research'],
        statut: 'pending',
        commentaire: 'Profil initial',
        createdAt: now,
      },
    ];

    await page.route('**/api/**', async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      const method = request.method();
      const path = url.pathname;

      if (method === 'OPTIONS') {
        await route.fulfill({
          status: 204,
          headers: responseHeaders,
        });
        return;
      }

      if (method === 'POST' && path.endsWith('/auth/login')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: responseHeaders,
          body: JSON.stringify({
            token: 'playwright-token',
          }),
        });
        return;
      }

      if (method === 'GET' && path.endsWith('/candidates')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: responseHeaders,
          body: JSON.stringify(buildCandidateResponse(candidates)),
        });
        return;
      }

      if (method === 'POST' && path.endsWith('/candidates')) {
        const body = request.postDataJSON() as {
          prenom: string;
          nom: string;
          email: string;
          telephone?: string;
          poste: string;
          annee_experience: number;
          competence: string[];
          commentaire?: string;
        };

        const createdCandidate: BackendCandidate = {
          id: 'candidate-e2e',
          prenom: body.prenom,
          nom: body.nom,
          email: body.email,
          telephone: body.telephone,
          poste: body.poste,
          annee_experience: body.annee_experience,
          competence: body.competence,
          commentaire: body.commentaire,
          statut: 'pending',
          createdAt: now,
        };

        candidates.push(createdCandidate);

        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          headers: responseHeaders,
          body: JSON.stringify({
            message: 'Candidate created',
            data: createdCandidate,
          }),
        });
        return;
      }

      if (method === 'PUT' && /\/candidates\/[^/]+$/.test(path)) {
        const candidateId = path.split('/').pop();
        const body = request.postDataJSON() as {
          statut?: 'pending' | 'interviewed' | 'hired' | 'rejected';
        };

        const candidate = candidates.find((item) => item.id === candidateId);

        if (!candidate) {
          await route.fulfill({
            status: 404,
            contentType: 'application/json',
            headers: responseHeaders,
            body: JSON.stringify({ message: 'Candidate not found' }),
          });
          return;
        }

        if (body.statut) {
          candidate.statut = body.statut;
        }
        candidate.updatedAt = now;

        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: responseHeaders,
          body: JSON.stringify({
            message: 'Candidate updated',
            data: candidate,
          }),
        });
        return;
      }

      if (method === 'POST' && /\/candidates\/[^/]+\/validate$/.test(path)) {
        const candidateId = path.split('/').at(-2);
        const candidate = candidates.find((item) => item.id === candidateId);

        if (!candidate) {
          await route.fulfill({
            status: 404,
            contentType: 'application/json',
            headers: responseHeaders,
            body: JSON.stringify({ message: 'Candidate not found' }),
          });
          return;
        }

        candidate.statut = 'interviewed';
        candidate.updatedAt = now;

        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: responseHeaders,
          body: JSON.stringify({
            message: 'Candidate validated',
            data: candidate,
          }),
        });
        return;
      }

      if (method === 'POST' && /\/candidates\/[^/]+\/reject$/.test(path)) {
        const candidateId = path.split('/').at(-2);
        const candidate = candidates.find((item) => item.id === candidateId);

        if (!candidate) {
          await route.fulfill({
            status: 404,
            contentType: 'application/json',
            headers: responseHeaders,
            body: JSON.stringify({ message: 'Candidate not found' }),
          });
          return;
        }

        candidate.statut = 'rejected';
        candidate.updatedAt = now;

        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: responseHeaders,
          body: JSON.stringify({
            message: 'Candidate rejected',
            data: candidate,
          }),
        });
        return;
      }

      if (method === 'DELETE' && /\/candidates\/[^/]+$/.test(path)) {
        const candidateId = path.split('/').pop();
        const index = candidates.findIndex((item) => item.id === candidateId);

        if (index >= 0) {
          candidates.splice(index, 1);
        }

        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: responseHeaders,
          body: JSON.stringify({ message: 'Candidate deleted' }),
        });
        return;
      }

      await route.fulfill({
        status: 404,
        contentType: 'application/json',
        headers: responseHeaders,
        body: JSON.stringify({ message: `Unhandled route: ${method} ${path}` }),
      });
    });

    page.on('dialog', async (dialog) => {
      await dialog.accept();
    });

    await page.goto('/');

    await test.step('Connexion utilisateur', async () => {
      await page.getByLabel('Email').fill('john.doe@example.com');
      await page.locator('#password').fill('password');
      await page.getByRole('button', { name: 'Se connecter' }).click();

      await expect(
        page.getByRole('heading', { name: 'Tableau de bord' }),
      ).toBeVisible();
      await expect(page.getByText('Pipeline candidats')).toBeVisible();
    });

    await test.step('Création du candidat', async () => {
      await page.getByRole('button', { name: 'Liste', exact: true }).click();
      await expect(
        page.getByRole('heading', { name: 'Liste des candidats' }),
      ).toBeVisible();

      await page.getByRole('button', { name: 'Ajouter un candidat' }).click();
      await expect(
        page.getByRole('heading', { name: 'Nouveau candidat' }),
      ).toBeVisible();
      const candidateForm = page.locator('form').last();

      await candidateForm.locator('#firstName').fill('Jeanne');
      await candidateForm.locator('#lastName').fill('Martin');
      await candidateForm.locator('#email').fill('jeanne.martin@example.com');
      await candidateForm.locator('#phone').fill('+33 6 12 34 56 78');
      await candidateForm.locator('#position').fill('Développeuse Frontend');
      await candidateForm.locator('#experience').fill('5');
      await candidateForm
        .locator('#skills')
        .fill('React, TypeScript, Playwright');
      await candidateForm
        .locator('#notes')
        .fill('Candidate creee par le test E2E');

      await candidateForm
        .getByRole('button', { name: 'Créer le candidat' })
        .click();
      await expect(
        page.getByRole('heading', { name: 'Nouveau candidat' }),
      ).toHaveCount(0);

      await page.reload();
      await page.getByRole('button', { name: 'Liste', exact: true }).click();

      const candidateRow = page
        .locator('tr')
        .filter({ hasText: 'Jeanne Martin' });
      await expect(candidateRow).toBeVisible();
      await expect(candidateRow).toContainText('jeanne.martin@example.com');
    });

    await test.step('Validation du candidat', async () => {
      await page.getByRole('button', { name: /^Validation/ }).click();
      await expect(
        page.getByRole('heading', { name: 'Validation des candidats' }),
      ).toBeVisible();

      const candidateCard = page
        .getByText('jeanne.martin@example.com')
        .locator(
          'xpath=ancestor::*[.//button[normalize-space()="Valider"]][1]',
        );
      await expect(candidateCard).toBeVisible();

      await candidateCard.getByRole('button', { name: 'Valider' }).click();
      await page.getByRole('button', { name: 'Valider' }).last().click();

      await expect(candidateCard).toContainText('Entretien validé');
    });

    await test.step('Suppression du candidat', async () => {
      await page.getByRole('button', { name: 'Liste', exact: true }).click();
      await expect(
        page.getByRole('heading', { name: 'Liste des candidats' }),
      ).toBeVisible();

      const candidateRow = page
        .locator('tr')
        .filter({ hasText: 'Jeanne Martin' });
      await expect(candidateRow).toBeVisible();

      await candidateRow.getByTitle('Supprimer').click();
      await expect(candidateRow).toHaveCount(0);
      await expect(page.getByText('Jeanne Martin')).toHaveCount(0);
    });
  });
});
