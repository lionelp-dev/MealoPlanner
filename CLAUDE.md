# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
composer run dev                     # Start Laravel server, queue, Pail logs, and Vite concurrently

# PHP tests (SQLite in-memory for Feature and Integration only)
composer run test                    # All tests (clears config cache first)
composer run test:feature            # Feature suite only (parallel)
composer run test:integration        # Integration suite only (parallel)
composer run test:unit               # Unit suite only, no SQL
composer run test:types              # PHPStan level 10 (covers app/)
php artisan test tests/Feature/PlannedMeal/PlannedMealStoreTest.php
php artisan test --filter "stores a planned meal"

# Frontend checks
pnpm types        # TypeScript type check (root + api/ai-services-adonis)
pnpm lint         # ESLint with auto-fix
pnpm format       # Prettier

# Code quality
composer lint                        # Prettier PHP (120 columns), then Laravel Pint
composer lint:check                  # Check Pint only without writing files
pnpm format:php                      # Prettier PHP only, run composer lint before committing

# Code generation — run after changes
php artisan wayfinder:generate       # Regenerate resources/js/actions/ after route changes
php artisan typescript:transform     # Regenerate TS types after #[TypeScript] Data class changes
```

## Stack

- **Backend**: Laravel 12, PHP 8.2+, Inertia.js, Pest
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Radix UI, DaisyUI, pnpm
- **Auth**: Laravel Fortify
- **Permissions**: Spatie Laravel Permission (team-scoped roles)
- **Data/DTOs**: Spatie Laravel Data + TypeScript Transformer
- **Routes → TS**: Laravel Wayfinder
- **AI**: OpenAI PHP client — recipe generation uses `gpt-4o-mini`, meal plan generation uses `gemini-3-flash-preview` (both via `app('openai.client')`)

---

## Backend

### Request/Response pipeline

```
HTTP Request
  → Controller (thin: resolves deps, calls action, returns Inertia/redirect)
    → RequestData DTO (Spatie Data, validates via rules())
    → Action::execute(User, ...args) or Action::__invoke(...)
      → Model / DB / Service
    → ResourceData DTO (Spatie Data, passed to Inertia::render())
```

Controllers use the `HasAuthenticatedUser` trait — always call `$this->authenticatedUser()` instead of `auth()->user()`.

### Directory structure

```
app/
  Actions/
    PlannedMeal/   # PlannedMealStoreAction, PlannedMealDestroyAction, PlannedMealWeekQueryAction,
                   # PlannedMealUpdateAction, PlannedMealGeneratePlanAction
    Recipes/       # RecipeStoreAction, RecipeUpdateAction, RecipeDestroyAction,
                   # StarterRecipesGenerationAction, RecipeImageAIGenerationAction,
                   # RecipeUploadImageAction, RecipeImageDeleteAction,
                   # RecipeSyncIngredientsAction, RecipeSyncTagsAction,
                   # RecipeSyncMealTimesAction, RecipeSyncStepsAction,
                   # RecipeFiltersAction, RecipeSearchAction, ...
    Workspace/     # WorkspaceStoreAction, WorkspaceUpdateAction, WorkspaceDeleteAction,
                   # WorkspaceGetCurrentAction, WorkspaceInvitationStoreAction,
                   # WorkspaceInvitationAcceptAction, WorkspaceInvitationDeclineAction,
                   # WorkspaceMemberDeleteAction, WorkspaceMemberRoleUpdateAction
  Data/
    Requests/      # Incoming DTOs with rules() for validation
    Resources/     # Outgoing DTOs sent to Inertia (many marked #[TypeScript])
  Enums/
    Unit           # Ingredient units (ml, g, tsp, piece, etc.) — used by AI prompts
  Http/Controllers/
  Models/
  Observers/       # RecipeObserver (deletes image + planned meals on delete)
                   # PlannedMealObserver (syncs shopping lists)
  Policies/        # Bound via #[UsePolicy] attribute on models
  Services/
    TraceExternalCall
    WorkspacePermissionContext      # Manages Spatie permission scopes
```

### Models & domain

**Key relationships:**

```
User ──< Recipe (user_id, UUID PK)
          ├── BelongsToMany MealTime  (via recipe_meal_time)
          ├── BelongsToMany Ingredient (via recipe_ingredient, pivot: quantity, unit)
          ├── HasMany Step
          └── BelongsToMany Tag (via recipe_tag)

User >─< Workspace (via workspace_users, pivot: joined_at)
Workspace ──< PlannedMeal (workspace_id + user_id + recipe_id + meal_time_id + planned_date)
PlannedMeal ──< ShoppingListPlannedMealIngredient

Workspace ──< WorkspaceInvitation (expires_at, token)
```

**Backend naming (Laravel and AdonisJS)**

- Use the complete class name with a lowercase first letter for parameters, injected properties, callbacks and local objects. Keep the original word order. Write `WorkspaceMemberDeleteRequestData $workspaceMemberDeleteRequestData` and `recipeRepository: RecipeRepository`. Avoid `$deleteWorkspaceMemberRequestData`, `$data` and `repository` for these types.
- Use `User $user` for the authenticated user, including closure captures. Use `$targetUser` for the affected user and `$member` for the member being mapped. Give concurrent workspaces explicit roles such as `$currentWorkspace` and `$destinationWorkspace`.
- Retain framework names such as `Builder $query`, `Closure $next` and `ctx: HttpContext`. Use meaningful names for dates and collections. Preserve route bindings, public DTO fields, serialized jobs and mail properties. Check named arguments when changing PHP signatures.

**Conventions:**

- `Recipe` uses `HasUuids` (UUID primary key); all other models use auto-increment int IDs.
- Policies are bound with `#[UsePolicy(XxxPolicy::class)]` on the model, not in `AuthServiceProvider`.
- Observers are registered with `#[ObservedBy([XxxObserver::class])]` on the model.
- All datetime columns cast to `immutable_datetime`.

A `PlannedMeal` stores **both** `user_id` (who planned it) and `workspace_id` (the shared context). Storing a duplicate (same user + workspace + recipe + meal_time + date) increments `serving_size` instead of creating a new row.

### Workspaces & permissions

The session stores `current_workspace_id`. `WorkspaceGetCurrentAction` verifies membership and falls back only to the user's default personal workspace. Without that fallback it returns 403. The `workspace.context` middleware runs after authentication and before bindings for planning and shopping. Use `HasCurrentWorkspace` in controllers to access `$this->currentWorkspace()`. Send `X-Workspace-Id` on mutations to reject stale forms after a switch.

Use `WorkspacePermissionContext::run($user, $workspaceId, $operation)` for temporary scopes and `global.permissions` for administration. The service clears Spatie's `roles` and `permissions` relations on entry and restores the previous team in `finally`, clearing both relations again. `Workspace::readPermissions()` shares checks during a read-only batch. Never reuse that batch across a mutation. Workspace creation attaches the creator and grants the owner role.

Mutation Actions take the actor and target explicitly and authorize through `Gate::forUser()` or the actor's policy checks before writing. Keep each operation transactional. Controllers pass business messages through `flash.success` or `flash.error`. Handle validation separately and inspect `flash.error` before running success callbacks.

| Permission                        | owner | editor | viewer |
|-----------------------------------|-------|--------|--------|
| `workspace.view`                  | ✓     | ✓      | ✓      |
| `workspace.edit`                  | ✓     |        |        |
| `workspace.manage`                | ✓     |        |        |
| `workspace.planned-meal.store`    | ✓     | ✓      |        |
| `workspace.planned-meal.update`   | ✓     | ✓      |        |
| `workspace.planned-meal.view`     | ✓     | ✓      |        |
| `workspace.planned-meal.destroy`  | ✓     | ✓      |        |
| `planning.edit`                   | ✓     | ✓      |        |

Viewers read planning and shopping through `workspace.view`. They lack `workspace.planned-meal.view`. Generation and shopping changes use `planning.edit`. Default workspaces are protected. Only shared workspaces support invitations and member management. Owners cannot leave or be removed or demoted.

Direct scheduling and generation use only the actor's recipes. `POST /meal-planning/copy` takes source meal IDs and a destination date. The server verifies all sources and authors, preserves recipes, slots and portions, and attributes copies to the actor. A scheduled recipe and its image are readable while a common workspace still schedules it. Editing the recipe remains exclusive to its author. A meal's recipe is immutable. Changing portions, including by merging, requires ownership of both meal and recipe.

Use `eachById()` and individual model deletes when removing meals during generation, recipe deletion, departure, exclusion or conversion. Remove meals made by the departing member and meals using their recipes in that workspace. `PlannedMealObserver` owns shopping synchronization. Moving across weeks updates both lists. An empty list retains its weekly identity.

`workspace_data.workspaces_invitations` contains invitations received by email. Only recipients receive tokens. `workspace.pending_invitations` contains cancellable invitations without tokens for authorized owners. The authenticated email GET opens confirmation. Only POST accepts. Recipients can decline expired invitations.

Use `#[TypeScript]` Laravel Data permission DTOs with required snake_case booleans. Pass the actor to factories. Put shared decisions in `can.action_resource` and variable decisions in `resource.can.action`, such as `plannedMeal.can.update_serving_size`. Consume the whole `can` object through the feature's Inertia adapter. Keep permissions out of browser storage and Zustand. Roles are for badges and selection. Avoid deriving rights from roles or IDs in React.

Place `can` last in resource constructors, named arguments, Inertia props, frontend types, schemas, destructuring, JSX props and partial reload lists.

Each permission DTO builds its own flags in `fromModel()`. Controllers and resources call these factories. Keep authorization rules in policies and visibility filters where data is selected. Compute shared permissions once per collection and reuse the enclosing `readPermissions()` scope.

Use Pest `describe`, `beforeEach` and English `test` names with folder namespaces, `/** @var \Tests\TestCase $this */` and existing `setUp...Context()` helpers. Build DTOs with `::from()` and `->transform()`. Exercise Actions directly with `app(Action::class)->execute(...)`, assert rollback after refusals and verify full and partial Inertia responses.

### Spatie Laravel Data (DTOs)

- **Request DTOs** (`app/Data/Requests/`): extend `Data`, validate in `static rules(): array`.
- **Resource DTOs** (`app/Data/Resources/`): extend `Data`, provide `static fromModel(Model): self`. Pass to Inertia with `::collect()` for collections.
- `#[TypeScript]` triggers TS type generation. `#[Optional]` marks nullable props. `#[LiteralTypeScriptType('File|null')]` overrides the inferred type (used for `UploadedFile`).
- After modifying any `#[TypeScript]` class, run `php artisan typescript:transform`.

### AI features

`StarterRecipesGenerationAction` sends the starter payload through `StarterRecipesClient` and validates each generated recipe with `RecipeAIGeneratedStoreRequestData`. `RecipesGenerationAction` handles user-requested batches and `RecipePrefillAction` handles form previews.

The generation Action samples personal recipes and replaces only the actor’s meals in the requested workspace and date range.

### File storage

Recipe images use the `recipe_images` disk (`storage/app/private/recipe_images/`, local driver, served via `RecipeController::image()`). Image URLs include `?v={timestamp}` for cache-busting. Use `Storage::fake('recipe_images')` only in Feature or Integration tests.

---

## Frontend

### Structure

```
resources/js/
  actions/          # Auto-generated Wayfinder route helpers (DO NOT EDIT)
  routes/           # Domain re-exports of Wayfinder actions (import recipesRoute from '@/routes/recipes')
  pages/            # Inertia entry points — thin, each delegates to a feature adapter + view
  types/
    index.d.ts      # Manual types (SharedData, PaginatedCollection, PlannedMeal, Workspace, …)
    generated.d.ts  # Auto-generated from #[TypeScript] PHP classes (DO NOT EDIT)
    enum.ts         # TypeScript enums mirroring PHP enums
  app/
    features/       # Domain modules: recipes/, meal-planning/, workspaces/, shopping-lists/, admin/
    components/     # Shared UI components; ui/ sub-folder holds primitives (Button, Input, Dialog, …)
    hooks/          # Shared hooks (usePermissions, useAppForm, useWeekSelector, …)
    stores/         # Shared Zustand stores
    layouts/        # AppLayout, AuthLayout, AdminLayout, SettingsLayout
    lib/            # i18n setup (i18n.ts)
    data/           # Frontend data types/schemas grouped by domain
    locales/        # i18n translation files
```

### Feature module pattern

Every domain feature follows this structure:

```
app/features/recipes/
  inertia.adapter.tsx   # Extracts Inertia props → typed React context
  views/                # View components: index.recipes.view.tsx, create.recipes.view.tsx, …
  components/           # Feature-specific UI components
  hooks/                # Feature-specific hooks
  stores/               # Feature-specific Zustand stores
```

The **Inertia Adapter** extracts `usePage().props`, wraps them in a typed context via `createGenericContext<PageProps>()`, and exposes them via a domain hook (e.g. `useRecipesContextValue()`). The page file is just:

```tsx
export default function RecipesIndex() {
  return <RecipesInertiaAdapter><IndexRecipesView /></RecipesInertiaAdapter>;
}
```

Views consume context via `useRecipesContextValue()` and **never call `usePage()` directly**.

### Forms

Forms use **TanStack Form** via the custom `useAppForm` hook (`app/hooks/form-hook.ts`), which pre-wires all field components (`TextField`, `NumberField`, `SelectField`, `MultiSelectField`, `TextAreaField`, etc.) and `SubmitButton`. Always use `useAppForm` — never raw TanStack Form APIs.

### State, routing & i18n

- **State**: Zustand stores. Feature stores in `features/{domain}/stores/`, shared stores in `app/stores/`. Planning polls every three seconds for `plannedMeals`, `plannedMealImages`, `can` and `active_workspace_id`. Workspace details load lazily on full requests or explicit refresh.
- **Routing**: Import from `resources/js/routes/` (e.g. `import recipesRoute from '@/routes/recipes'`). Never hardcode URLs.
- **i18n**: `react-i18next` — use `useTranslation()` + `t('key')`. Translations in `app/locales/`.
- **Pagination**: Backend sends `Inertia::scroll()` responses; frontend uses Inertia's `<InfiniteScroll>` with `PaginatedCollection<T>` props.
- **Shared props** (`SharedData`): `auth.user`, `flash` (success/error/warning/message), `sidebarOpen` — available on every page via `usePage<SharedData>().props`.

---

## Testing

### Test types

Feature and Integration extend `Tests\TestCase` (SQLite in-memory, `RefreshDatabase`, seeds `RolesAndPermissionsSeeder` + `MealTimeSeeder` before every test).

| Suite | Layer | How to assert |
|---|---|---|
| `tests/Feature/` | HTTP | `actingAs($user)->post(route(...), $dto->transform())` → `assertSessionHas('success', ...)` |
| `tests/Integration/` | Action | `app(XxxAction::class)->execute(...)` → `assertDatabaseHas()` |
| `tests/Unit/` | In-memory models and services | No SQL or test doubles |

### Unit test rules

Use `Tests\UnitTestCase` for Unit. Never use mocks, partial mocks, fakes, stubs, spies, SQL, migrations, seeders, persistence or network calls. Use real objects, in-memory Eloquent collections and real callbacks. Freeze the clock for time boundaries. Avoid helpers that create database records.

Match the folder namespace. Group model and service tests with `describe('ClassName', ...)` and use independent English `test()` names, separate `expect()` assertions and no datasets. Use `beforeEach()` for shared setup and annotate `$this` with `/** @var \Tests\UnitTestCase $this */` when needed. Format PHP with Prettier then Pint.

For workspace-scoped Feature tests, pass `->withSession(['current_workspace_id' => $workspace->id])`.

### Fixtures

Four context traits (`HasUserContext`, `HasWorkspaceContext`, `HasRecipeContext`, `HasPlannedMealContext`) build a full fixture graph in `setUp()`:

| Property | Description |
|---|---|
| `$this->user` | Primary test user (owner of `defaultWorkspace`) |
| `$this->otherUser` / `$this->thirdUser` | Unrelated users |
| `$this->editorUser` | Has `editor` role in `sharedWorkspace` |
| `$this->viewerUser` | Has `viewer` role in `sharedWorkspace` |
| `$this->inviteeUser` / `$this->otherInviteeUser` | Users with pending invitations |
| `$this->defaultWorkspace` | `$this->user`'s personal default workspace |
| `$this->sharedWorkspace` | Shared workspace owned by `$this->user` (editor + viewer members) |
| `$this->personalWorkspace` | Additional personal workspace for `$this->user` |
| `$this->recipe` / `$this->otherRecipe` | Recipes belonging to `$this->user` |
| `$this->editorRecipe` / `$this->viewerRecipe` | Recipes belonging to editor/viewer users |
| `$this->mealTime` | First `MealTime` from the seeded list |
| `$this->userPlannedMealStoreRequestData` | Valid store DTO for `$this->user` |
| `$this->viewerPlannedMealStoreRequestData` | Store DTO using viewer's recipe |
| `$this->userPlannedMealUpdateRequestData` | Valid update DTO |
| `$this->sharedWorkspaceInvitation` | Active invitation for `$this->inviteeUser` |
| `$this->sharedWorkspaceExpiredInvitation` | Expired invitation |

**Global Pest helpers** (`tests/Pest.php`):

- `createUserWithWorkspace(array $attributes = []): User` — creates user + personal workspace
- `recipeResourceFor(User $user, array $attributes = []): RecipeResource` — full recipe with all relations
- `createRecipeFor(User $user, array $attributes = []): Recipe` — minimal recipe, no relations
