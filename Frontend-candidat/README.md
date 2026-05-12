
## Tests et accessibilité

Le projet utilise `Vitest` pour exécuter les tests frontend et `axe-core` pour les tests d'accessibilité.

## Qualité continue

Les contrôles de qualité continue sont préparés pour un hook `pre-commit` via `Husky`.

Contrôles exécutés avant un commit :

1. `ESLint` sur les fichiers stagés JavaScript / TypeScript
2. `Prettier --check` sur les fichiers stagés compatibles
3. `tsc --noEmit` via `npm run typecheck`
4. `Vitest related --run` pour ne lancer que les tests unitaires liés aux fichiers source stagés

Scripts disponibles :

```bash
npm run lint
npm run format:check
npm run typecheck
npm run precommit:quality
```

Notes d'activation :

- le fichier [`/.husky/pre-commit`](/home/vola/Bureau/Frontend-candidat/.husky/pre-commit) appelle `npm run precommit:quality`
- le script `prepare` installe Husky automatiquement si le projet est dans un dépôt Git
- dans cet environnement, le dossier `Frontend-candidat` n'est pas initialisé comme dépôt Git, donc Husky est prêt mais non activé tant qu'un `.git` n'existe pas à la racine du projet

### Installation des dépendances de test

```bash
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom axe-core jest-axe jest-environment-jsdom ts-jest @types/jest @types/jest-axe
```

### Exécution des tests

```bash
npm test
```

### Exécution des tests E2E

```bash
npm run test:e2e
```

Scénario Playwright couvert dans [`e2e/complete-scenario.spec.ts`](/home/vola/Bureau/Frontend-candidat/e2e/complete-scenario.spec.ts) :

1. Connexion utilisateur
2. Création d'un candidat
3. Validation du candidat
4. Suppression du candidat

Les captures d'écran sont déjà configurées dans [`playwright.config.ts`](/home/vola/Bureau/Frontend-candidat/playwright.config.ts) avec `screenshot: 'only-on-failure'`.
En cas d'échec, Playwright enregistre automatiquement la capture dans le dossier de résultats des tests.

### Résultat attendu

- `✔ should have no accessibility violations` (aucune violation d'accessibilité détectée)
- `✔ should associate labels with the email and password fields` (les labels sont bien associés aux champs email et mot de passe)
- `✔ connexion -> création candidat -> validation -> suppression` (le scénario E2E complet passe en local)

Le test d'accessibilité porte sur le composant `LoginForm` et confirme qu'aucune violation automatique d'accessibilité n'est remontée par `axe-core`.

## Mock Service Worker (MSW) - Simulation des API

Le projet utilise **MSW (Mock Service Worker)** pour simuler les appels API lors des tests. Cela permet de:
- ✅ Tester les composants sans dépendre d'un serveur réel
- ✅ Contrôler les réponses API (succès, erreurs, délais)
- ✅ Isoler les tests et les rendre reproductibles
- ✅ Simuler des scénarios complexes (erreurs réseau, timeouts, etc.)

### Architecture MSW

```
src/tests/mocks/
├── handlers.ts    # Définition des endpoints à mocker
├── server.ts      # Configuration du serveur MSW
└── index.ts       # Exports centralisés
```

### Endpoints mockés

**Authentification:**
- `POST /auth/login` - Connexion utilisateur
- `POST /auth/register` - Inscription utilisateur

**Candidats:**
- `GET /candidates` - Récupérer la liste des candidats
- `POST /candidates` - Créer un candidat
- `PUT /candidates/:id` - Mettre à jour un candidat
- `DELETE /candidates/:id` - Supprimer un candidat
- `POST /candidates/validate` - Valider les données d'un candidat

### Configuration dans setupTests.ts

MSW est automatiquement configuré dans le fichier `src/setupTests.ts`:

```typescript
beforeAll(() => server.listen());      // Démarre l'interception
afterEach(() => server.resetHandlers()); // Réinitialise après chaque test
afterAll(() => server.close());        // Arrête l'interception
```

### Utilisation dans les tests

Les tests utilisent automatiquement les mocks MSW sans configuration supplémentaire:

```typescript
// Les appels API sont automatiquement interceptés
const response = await fetch('http://localhost:3000/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email: 'test@example.com', password: 'password' })
});
```

### Ajouter ou modifier un endpoint

Pour ajouter un nouvel endpoint mocké, éditer `src/tests/mocks/handlers.ts`:

```typescript
http.get(`${API_BASE_URL}/new-endpoint`, () => {
  return HttpResponse.json({ data: 'mocked-response' }, { status: 200 });
})
```

### Tests avec scénarios d'erreur

Pour tester les cas d'erreur, MSW retourne automatiquement les bonnes réponses:

```typescript
// Email déjà existant → status 409
http.post(`${API_BASE_URL}/auth/register`, () => {
  return HttpResponse.json({ message: 'Email already registered' }, { status: 409 });
});

// Identifiants invalides → status 401
http.post(`${API_BASE_URL}/auth/login`, () => {
  return HttpResponse.json({ message: 'Invalid credentials' }, { status: 401 });
});
```

### Résultats des tests

Tous les tests (hooks, utilitaires, composants) passent avec les mocks MSW:

```bash
✓ Test Files  5 passed (5)
✓ Tests  25 passed (25)
```

Résultat E2E observé localement le 12 mai 2026 :

```bash
npm run test:e2e -- e2e/complete-scenario.spec.ts --project=chromium
✓  1 [chromium] › e2e/complete-scenario.spec.ts:32:3 › Scénario E2E complet › connexion -> création candidat -> validation -> suppression
1 passed (16.9s)
```
