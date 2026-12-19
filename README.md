
Une application web qui facilite l’organisation des repas au quotidien en permettant de découvrir des recettes grâce à de l’IA générative, de planifier ses repas, seul ou à plusieurs, et de générer les listes de courses correspondantes.

## Fonctionnalités principales

- Gestion et découverte de recettes grâce à de l’IA générative.
- Planification des repas manuellement ou à l’aide d’un algorithme.
- Génération de listes de courses à partir des repas planifiés.
- Organisation des plannings et des listes de courses au sein d’espaces personnels ou partagés.
<br/>

![Interface de Mealo Planner](./docs/images/mealo-presentation.gif)

## Prérequis

- PHP 8.2+ ;
- Composer ;
- Node.js 24+ ;
- pnpm 10 ;
- SQLite.

## Installation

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

## Démarrage

Lancer l'application en développement :

```bash
composer dev
```
