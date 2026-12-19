Une API REST développée avec AdonisJS, dédiée à la génération de recettes et de leurs visuels par intelligence artificielle. Elle s’appuie sur LangChain pour interagir avec des modèles d’IA et sur LangGraph pour orchestrer les traitements nécessaires à la déduplication des recettes ainsi qu’à la génération simultanée de plusieurs recettes et de leurs visuels. Elle permet également d’alimenter d’autres applications grâce à une bibliothèque de recettes préalablement générées, utilisable sans clé API OpenRouter.

### Fonctionnalités principales

- Génération de lots de recettes et de leurs visuels par IA.
- Orchestration et parallélisation des traitements avec LangGraph, Node.js.
- Déduplication des recettes à partir des données de l’application cliente.
- Bibliothèque de recettes fournie pour alimenter et tester d’autres applications sans clé OpenRouter.
- Génération et renouvellement de la bibliothèque via une commande CLI.

### Architecture du service

```mermaid
%%{init: {"flowchart": {"curve": "basis", "nodeSpacing": 35, "rankSpacing": 45, "wrappingWidth": 300}}}%%
flowchart LR
    API["API REST<br/>AdonisJS · Node.js"]
    Generate["Génération IA <br> Orchestration et traitements concurrents <br> LangGraph · LangChain · OpenRouter"]
    Read["Lecture aléatoire<br/>Sans IA"]
    Response["Réponse JSON<br/>Recettes et images"]
    BookDB[("Bibliothèque SQLite")]
    AppDB[("Historique utilisateur")]
    Seed["Seed bibliothèque<br/>CLI"]

    API ==>|"/recipes/generate"| Generate
    API ==>|"/recipes/book"| Read
    Generate ==> Response
    Read ==> Response

    Generate -.->|"Déduplication des recettes de l’utilisateur<br/>si user_id est fourni"| AppDB
    Read -.->|"Lecture"| BookDB
    Seed -.-> Generate
    Generate -.->|"Déduplication des recettes de la bibliothèque<br/>pendant le seed"| BookDB
    Seed -.->|"Recrée et remplit"| BookDB

    classDef boundary fill:#dbeafe,stroke:#2563eb,color:#172554,stroke-width:2px
    classDef processing fill:#f0fdf4,stroke:#16a34a,color:#14532d
    classDef infrastructure fill:#f1f5f9,stroke:#64748b,color:#334155
    class Response,AppDB boundary
    class API,Generate,Read,BookDB,Seed infrastructure
```

### Performances et optimisations

Mesures indicatives, variables selon les modèles et les conditions d'exécution.

| Mesure | 1 recette illustrée | 20 recettes illustrées en parallèle |
| --- | ---: | ---: |
| Durée totale | 14 s (13 957 ms) | **21 s** (20 566 ms) |
| Coût des textes (USD) | 0,0004 | 0,009 |
| Coût des images (USD) | 0,004 | 0,071 |

## Prérequis

- Node.js 24+
- pnpm 10.28.1
- OpenSSL pour générer le jeton
- curl pour les exemples de requêtes

## Installation

Installer les dépendances du service IA.

```bash
pnpm install
```

---

Créer le fichier d’environnement local sans remplacer un fichier existant.

```bash
cp -n .env.exemple .env
```

Générer la clé applicative AdonisJS.

```bash
node ace generate:key
```

Générer le jeton d’authentification de l’API.

```bash
openssl rand -hex 32
```

Ouvrir `.env`, coller le jeton généré après `AI_SERVICE_TOKEN=`, puis enregistrer le fichier.

```dotenv
AI_SERVICE_TOKEN=<jeton généré par OpenSSL>
```

---

Une bibliothèque SQLite de recettes préalablement générées permet de tester l’API sans clé OpenRouter.

---

La génération de recettes et de leurs visuels par intelligence artificielle nécessite une clé API [OpenRouter](https://openrouter.ai/) à renseigner dans le fichier `.env`. La clé doit avoir une limite de dépenses configurée et un solde disponible strictement supérieur à 1 USD.

```dotenv
OPENROUTER_API_KEY=...
```

## Démarrage

Lancer le service en développement.

```bash
pnpm dev
```

Vérifier la disponibilité du service depuis un autre terminal.

```bash
curl http://127.0.0.1:3333/health
```

## Utilisation

Se placer à la racine du service, dans le dossier contenant le fichier `.env`, puis charger le jeton d’authentification.

```bash
export AI_SERVICE_TOKEN="$(sed -n 's/^AI_SERVICE_TOKEN=//p' .env)"
```

Tester l’authentification auprès du service.

```bash
curl http://127.0.0.1:3333/internal/ping -H "Authorization: Bearer $AI_SERVICE_TOKEN"
```

### `POST /recipes/book`

Sélectionne aléatoirement des recettes et leurs visuels dans la bibliothèque SQLite, sans appel à OpenRouter.

```bash
curl http://127.0.0.1:3333/recipes/book \
  -H "Authorization: Bearer $AI_SERVICE_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"count": 5}'
```

| Champ | Obligatoire | Valeurs et contraintes |
| --- | --- | --- |
| `count` | Oui | De 1 à 20 inclus |
| `meal_time` | Non | `breakfast`, `lunch`, `diner` ou `snack` |

### `POST /recipes/generate`

Génère des recettes et leurs visuels par intelligence artificielle avec [OpenRouter](https://openrouter.ai/), selon les préférences renseignées.

```bash
curl http://127.0.0.1:3333/recipes/generate \
  -H "Authorization: Bearer $AI_SERVICE_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "count": 5,
    "prompt": "Des recettes rapides à préparer",
    "selected_meal_times": ["lunch", "diner"]
  }'
```

| Champ | Obligatoire | Valeurs et contraintes |
| --- | --- | --- |
| `count` | Non | Nombre de recettes à générer, de 1 à 20 inclus |
| `prompt` | Non | Demande libre |
| `selected_meal_times` | Non | Jusqu’à 4 valeurs parmi `breakfast`, `lunch`, `diner` et `snack` |

#### Limitation des requêtes

Chaque instance autorise 3 requêtes de génération par minute et par identifiant utilisateur. Les requêtes sans `user_id` partagent un quota distinct de 3 requêtes par minute.

## Codes HTTP

| Code | Signification |
| --- | --- |
| `200` | Requête traitée avec succès |
| `401` | Jeton d’authentification absent ou invalide |
| `422` | Paramètres de requête invalides |
| `429` | Limite de requêtes dépassée |
| `500` | Erreur interne du service |
| `503` | Budget insuffisant ou indisponible, capacité de génération atteinte, bibliothèque absente ou trop peu de recettes disponibles |
