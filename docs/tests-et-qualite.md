# Tests Et Qualité

Le projet s'appuie sur plusieurs niveaux de tests et sur un pipeline CI afin de sécuriser les comportements métier, les parcours utilisateur et les vérifications de qualité.

## Stratégie

| Niveau | Objectif |
| --- | --- |
| Tests unitaires | Vérifier les règles des modèles et services en mémoire. |
| Tests fonctionnels | Vérifier les routes, formulaires, permissions, redirections, messages et comportements utilisateur. |
| Tests d'intégration | Tester les Actions métier, les services et les interactions avec la base. |
| Tests Jobs/Console | Couvrir les traitements asynchrones, les commandes Artisan et les comportements liés aux queues. |
| Analyse statique | Vérifier le typage PHP avec Larastan/PHPStan et le typage frontend avec TypeScript. |
| CI GitHub Actions | Automatiser l'installation, le build, les tests et les contrôles qualité. |

## Commandes

```bash
composer lint
composer lint:check
pnpm format:php
composer test
composer test:unit
composer test:types
composer test:coverage
pnpm types        # TypeScript root + api/ai-services-adonis
pnpm lint
pnpm format:check
```

Le formatage PHP nécessite les dépendances Composer et pnpm. `composer lint` applique Prettier PHP (largeur cible de 120 caractères), puis Pint directement sur les fichiers du backend et des tests. `pnpm format:php` applique uniquement Prettier PHP. Les vues Blade et le frontend sont exclus.

`composer lint:check` vérifie uniquement les règles de Pint sans modifier les fichiers. La CI exécute `composer lint`, puis `git diff --exit-code -- '*.php'` pour détecter les écarts après les deux passes.

Pour cibler un fichier ou un scénario pendant le développement :

```bash
php artisan test tests/Feature/PlannedMeal/PlannedMealStoreTest.php
php artisan test --filter "stores a planned meal"
```

## Organisation Des Tests

Les tests sont répartis par domaine afin de rendre les scénarios lisibles et de rapprocher les assertions du comportement vérifié.

- `tests/Feature` couvre les parcours HTTP, les autorisations, les redirections, les messages et l'état final en base.
- `tests/Integration/Actions` couvre la logique métier portée par les Actions.
- `tests/Feature/Jobs` et `tests/Feature/Console` couvrent les jobs et commandes Artisan.
- `tests/Browser` contient les tests navigateur, avec une maturité différente des suites Feature et Integration.

## Tests unitaires

Dans `tests/Unit`, utiliser `Tests\UnitTestCase` avec des objets réels, des collections Eloquent en mémoire et des callbacks réels. Les mocks, mocks partiels, fakes, stubs et spies sont interdits. Ne pas utiliser SQL, les migrations, les seeders, les écritures persistantes ou les appels réseau. Figer l’horloge pour les limites temporelles.

Le namespace suit le dossier. Regrouper les cas par classe avec `describe()`, nommer chaque `test()` en anglais et séparer les assertions `expect()`. Utiliser des cas explicites sans datasets, `beforeEach()` pour la préparation commune et `/** @var \Tests\UnitTestCase $this */` si nécessaire. Appliquer Prettier PHP puis Pint.

La suite Unit vérifie la restauration du contexte Spatie, y compris après une exception. Les scénarios qui chargent les droits en base se trouvent dans `tests/Integration/Services`.

## Contextes De Test

Les scénarios collaboratifs demandent souvent plusieurs objets liés : utilisateurs, rôles, workspaces, recettes et repas planifiés. Les traits dans `tests/Concerns/` centralisent ces montages pour éviter de dupliquer le même contexte dans chaque test.

- `HasUserContext` prépare les utilisateurs utiles aux scénarios.
- `HasWorkspaceContext` prépare les workspaces, invitations et rôles.
- `HasRecipeContext` construit les recettes et leurs relations.
- `HasPlannedMealContext` fournit les données de planning.

## Domaines Couverts

- authentification ;
- recettes ;
- planning ;
- liste de courses ;
- workspaces ;
- invitations ;
- bêta/admin ;
- IA ;
- jobs ;
- commandes console.

## Notes De Maturité

Les tests Feature et Integration constituent le socle principal. Les tests Browser existent mais ne sont pas au même niveau de maturité. Les tests frontend peuvent être développés davantage si la stratégie de validation côté interface devient prioritaire.

---

[Sommaire](../README.md#sommaire) | [Architecture](../README.md)
