# Référence API

[Retour au README](../README.md)

## `POST /recipes/book`

Sélectionne aléatoirement des recettes et leurs visuels dans la bibliothèque SQLite, sans appel à OpenRouter.

| Champ | Type | Obligatoire | Valeurs et contraintes |
| --- | --- | --- | --- |
| `count` | Entier | Oui | De 1 à 20 inclus |
| `meal_time` | Texte | Non | `breakfast`, `lunch`, `diner` ou `snack` |

## `POST /recipes/generate`

Génère des recettes et leurs visuels par intelligence artificielle selon les préférences renseignées.

Tous les paramètres sont facultatifs.

| Champ | Type | Défaut | Valeurs et contraintes |
| --- | --- | --- | --- |
| `user_id` | Entier | Absent | Identifiant utilisateur strictement positif |
| `count` | Entier | `20` | Nombre de recettes à générer, de 1 à 20 inclus |
| `prompt` | Texte ou `null` | `null` | Demande libre |
| `selected_meal_times` | Tableau de textes | `[]` | Jusqu’à 4 valeurs parmi `breakfast`, `lunch`, `diner` et `snack` |

### Déduplication des recettes

Le service détecte et régénère les noms en double dans chaque lot.

Avec `user_id`, il compare aussi les noms proposés à ceux des recettes enregistrées par l’utilisateur. Cette vérification nécessite un accès en lecture aux colonnes `user_id` et `name` de la table `recipes` de l’application cliente.

### Limitation des requêtes

Chaque instance autorise 3 requêtes de génération par minute et par identifiant utilisateur. Les requêtes sans `user_id` partagent un quota distinct de 3 requêtes par minute.

### Budget OpenRouter

La clé API OpenRouter doit avoir une limite de dépenses configurée et un solde disponible strictement supérieur à 1 USD.

## Codes HTTP

| Code | Signification |
| --- | --- |
| `200` | Requête traitée avec succès |
| `401` | Jeton d’authentification absent ou invalide |
| `422` | Paramètres de requête invalides |
| `429` | Limite de requêtes dépassée |
| `500` | Erreur interne du service |
| `503` | Budget insuffisant ou indisponible, capacité de génération atteinte, bibliothèque absente ou trop peu de recettes disponibles |

## Renouvellement de la bibliothèque

Générer une nouvelle bibliothèque de recettes et de visuels avec OpenRouter.

> **Attention** — Cette commande supprime et recrée le fichier indiqué par `RECIPE_BOOK_SQLITE_DB` et entraîne des frais de génération auprès d’OpenRouter.

```bash
node ace recipes:seed-book
```
