
Une application web qui facilite l’organisation des repas au quotidien en permettant de découvrir des recettes grâce à de l’IA générative, de planifier ses repas, seul ou à plusieurs, et de générer les listes de courses correspondantes.

### Fonctionnalités principales

- Gestion et découverte de recettes grâce à de l’IA générative.
- Planification des repas manuellement ou à l’aide d’un algorithme.
- Génération de listes de courses à partir des repas planifiés.
- Organisation des plannings et des listes de courses au sein d’espaces personnels ou partagés.
<br/>

![Interface de Mealo Planner](./docs/images/mealo-presentation.gif)

### Environnement technique

| Domaine | Technologies |
| --- | --- |
| **Frontend** | React, TypeScript, Inertia.js, Tailwind CSS, Zustand, Zod |
| **Backend** | PHP, Laravel, Node.js, AdonisJS, Zod |
| **Intelligence artificielle** | Laravel AI SDK, LangChain, LangGraph, OpenRouter |
| **Bases de données** | SQLite, PostgreSQL |
| **Tests** | Pest, PHPUnit |
| **Qualité du code** | PHPStan, ESLint, Prettier |
| **Infrastructure** | Docker, GitHub Actions |

### Architecture de l’application

```mermaid
flowchart LR
    A["Frontend<br/>React · TypeScript"]
    B["Backend<br/>Laravel"]
    C[("Base de données<br/>SQLite · PostgreSQL")]
    D["API REST<br/>AdonisJS"]
    E["Orchestration IA<br/>LangGraph · LangChain"]
    F["OpenRouter"]
    G[("Catalogue de recettes<br/>SQLite")]

    A <-->|Inertia.js| B
    B <--> C
    B <-->|HTTP| D
    D -->|generate| E
    E <--> F
    D -->|read| G
```

### Principaux enjeux techniques

**Gestion des espaces collaboratifs**

Mise en place d’une architecture multi-tenant permettant d’isoler les données de chaque espace de travail et de gérer les invitations, les rôles et les permissions de ses membres.

**Génération de recettes par intelligence artificielle**

Développement d’une API REST avec AdonisJS, LangChain et LangGraph pour orchestrer et paralléliser les traitements nécessaires à la génération de plusieurs recettes et de leurs visuels, ainsi qu’à leur déduplication.

Génération de 20 recettes illustrées en environ 21 secondes, contre 14 secondes pour une seule.

[Consulter le projet dédié à l’API de génération de recettes](https://github.com/lionelp-dev/AIRecipesGenerationNodeJS)

**Planification algorithmique des repas**

Conception d’un algorithme de planification déterministe permettant de sélectionner les recettes en tenant compte des ingrédients qu’elles ont en commun afin d’optimiser les listes de courses.

**Cohérence des données entre le frontend et le backend**

Utilisation de DTO avec Spatie Laravel Data et génération automatique des types TypeScript afin de limiter la duplication des définitions et de maintenir la cohérence des données entre PHP et TypeScript.

**Tests et qualité du code**

- Tests unitaires, d'intégrations et fonctionnels avec Pest et PHPUnit.
- Analyse statique du code PHP avec PHPStan au niveau 10.
- Intégration continue avec GitHub Actions.

429 tests automatisés avec Pest et PHPUnit, représentant 2 027 assertions.

| Tests unitaires | Tests d’intégration | Tests fonctionnels |
|---:|---:|---:|
| 70 |  107 | 252 |

Couverture du code

| Lignes | Branches | Fonctions et méthodes |
|---:|---:|---:|
| 80,41 % | 83,69 % | 72,62 % |

### Prérequis

- PHP 8.2+ ;
- Composer ;
- Node.js 24+ ;
- pnpm 10 ;
- SQLite.

### Installation

Installer les dépendances backend :

```bash
composer install
```

Installer les dépendances frontend et du service IA :

```bash
pnpm install
```

Créer les fichiers d'environnement locaux sans remplacer les fichiers existants :

```bash
cp -n .env.exemple .env
cp -n api/ai-services-adonis/.env.exemple api/ai-services-adonis/.env
```

Générer la clé applicative Laravel :

```bash
php artisan key:generate
```

Générer la clé applicative du service IA :

```bash
(cd api/ai-services-adonis && node ace generate:key)
```

Générer le jeton qui authentifie les requêtes de Laravel auprès du service IA :

```bash
php artisan ai-services-key:generate
```

Renseigner les mots de passe utilisés par les utilisateurs créés par les seeders :

```dotenv
ADMIN_PASSWORD=...
USERS_DEV_PASSWORD=...
USERS_TEST_PASSWORD=...
```

Créer la base de données SQLite :

```bash
touch database/database.sqlite
```

Appliquer les migrations :

```bash
php artisan migrate --seed
```

Par défaut, la fonctionnalité de découverte de recettes utilise un catalogue local afin de permettre à chacun de tester l’application sans clé API OpenRouter.
Si vous disposez d’une clé API [OpenRouter](https://openrouter.ai/), vous pouvez activer la génération de recettes par IA en modifiant les deux fichiers suivants.

```dotenv
# .env (à la racine du projet)
RECIPE_DISCOVERY_SOURCE=generate
OPENROUTER_API_KEY=...
```

```dotenv
# api/ai-services-adonis/.env
OPENROUTER_API_KEY=...
```

### Démarrage

Lancer l'application en développement :

```bash
composer dev
```
