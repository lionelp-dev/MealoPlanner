import type { RecipeNameResult } from '../../data/resources/recipe/recipe_name_result.resource.schema.ts'
import type { MealTime } from '../../data/requests/recipe/entities/meal_time.schema.ts'
import { INGREDIENT_CATEGORIES } from '../../data/recipe_catalog.ts'
import { recipeCriteriaPrompt, RECIPE_CRITERIA_RULES } from './recipe_criteria.prompt.ts'

export function recipePrompt(recipeNameResult: RecipeNameResult) {
  return [
    `Nom imposé : ${JSON.stringify(recipeNameResult.name)}`,
    `Moment de repas obligatoire : ${recipeNameResult.requiredMealTimeSlug}`,
    recipeCriteriaPrompt(recipeNameResult),
  ].join('\n')
}

const categories = INGREDIENT_CATEGORIES.map(({ id, name }) => `${id}: ${name}`).join(', ')

export function recipeSystemPrompt(mealTime: MealTime) {
  return `Tu es un chef cuisinier expert. Génère une recette complète et réaliste pour le nom fourni.
Respecte strictement le schéma. Le nom doit correspondre exactement au nom demandé.
${RECIPE_CRITERIA_RULES}
Rédige en français. Utilise tous les ingrédients listés dans les étapes et uniquement ceux-ci.
Vérifie la cohérence des quantités, des portions et des temps de préparation et de cuisson.
Catégories autorisées : ${categories}.
Moments de repas autorisés : ${mealTime}.
Les moments de repas sont une contrainte métier, jamais une simple étiquette : la recette doit concrètement convenir à au moins l’un de ceux autorisés. Adapte le type de plat, les ingrédients et les portions, puis n’associe que les moments pour lesquels elle est réellement adaptée.
L'image et image_data_url doivent être null.`
}
