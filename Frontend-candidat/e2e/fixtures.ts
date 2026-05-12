import { test as base, expect } from '@playwright/test';

type AuthFixtures = {
  authenticatedPage: void;
};

/**
 * Fixture pour pré-authentifier l'utilisateur
 */
export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ page }, runFixture) => {
    // Navigation vers la page de login
    await page.goto('/');

    // Attendre que le formulaire de connexion soit chargé
    await page.waitForSelector('input[type="email"]', { timeout: 5000 });

    // Remplir les champs
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');

    // Cliquer sur le bouton de connexion
    await page.click('button[type="submit"]');

    // Attendre la redirection vers le dashboard
    await page.waitForURL('/', { timeout: 5000 });
    await page.waitForSelector('text=Ajouter un candidat', { timeout: 5000 });

    // Utiliser la page authentifiée pour le test
    await runFixture();
  },
});

export { expect };
