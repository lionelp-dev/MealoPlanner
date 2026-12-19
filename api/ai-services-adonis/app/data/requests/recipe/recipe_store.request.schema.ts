import z from 'zod'
import { recipeIngredientRequestSchema } from './entities/recipe_ingredient.request.schema.ts'
import { stepRequestSchema } from './entities/step.request.schema.ts'
import { tagRequestSchema } from './entities/tag.request.schema.ts'
import type { IngredientCategory, MealTimeCatalogItem } from '../../recipe_catalog.ts'

export const createRecipeStoreRequestSchema = ({
  ingredient_categories,
  meal_times,
  expected_name,
}: {
  ingredient_categories: ReadonlyArray<IngredientCategory>
  meal_times: ReadonlyArray<MealTimeCatalogItem>
  expected_name?: string
}) => {
  const allowedCategoryIds: number[] = ingredient_categories.map((category) => category.id)
  const allowedMealTimes = meal_times.map((mealTime) =>
    z.object({ id: z.literal(mealTime.id), slug: z.literal(mealTime.slug) })
  )
  if (allowedMealTimes.length === 0) {
    throw new Error('Aucun moment de repas autorisé.')
  }
  const mealTimeSchema =
    allowedMealTimes.length === 1
      ? allowedMealTimes[0]!
      : z.union([allowedMealTimes[0]!, allowedMealTimes[1]!, ...allowedMealTimes.slice(2)])
  const maxMealTimeCount = allowedMealTimes.length === 1 ? 1 : 4

  return z.object({
    name: expected_name
      ? z.literal(expected_name, {
          error: 'Le nom doit correspondre exactement au nom demandé',
        })
      : z
          .string()
          .trim()
          .min(1, 'Le titre ne peut pas être vide')
          .max(255, 'Le titre ne doit pas dépasser 255 caractères'),
    description: z.string().trim().min(1, 'La description ne peut pas être vide'),
    serving_size: z
      .number()
      .int('Le nombre de portions doit être un entier')
      .min(1, 'Le nombre de portions doit être supérieur ou égal à 1')
      .max(50, 'Le nombre de portions ne doit pas dépasser 50'),
    preparation_time: z
      .number()
      .int('Le temps de préparation doit être un entier')
      .min(0, 'Le temps de préparation doit être supérieur ou égal à 0')
      .max(20160, 'Le temps de préparation ne doit pas dépasser 20160 minutes'),
    cooking_time: z
      .number()
      .int('Le temps de cuisson doit être un entier')
      .min(0, 'Le temps de cuisson doit être supérieur ou égal à 0')
      .max(20160, 'Le temps de cuisson ne doit pas dépasser 20160 minutes'),
    ingredients: z
      .array(
        recipeIngredientRequestSchema.extend({
          category_id: recipeIngredientRequestSchema.shape.category_id.refine(
            (value) => allowedCategoryIds.includes(value),
            {
              message: "Catégorie d'ingrédient invalide",
            }
          ),
        })
      )
      .min(1, 'Au moins un ingrédient est requis')
      .max(255, 'La recette ne doit pas dépasser 255 ingrédients'),
    steps: z
      .array(stepRequestSchema)
      .min(1, 'Au moins une étape est requise')
      .max(255, 'La recette ne doit pas dépasser 255 étapes'),
    tags: z
      .array(tagRequestSchema)
      .min(1, 'Au moins un tag est requis')
      .max(255, 'La recette ne doit pas dépasser 255 tags'),
    meal_times: z
      .array(mealTimeSchema)
      .min(1, 'Au moins un moment de repas est requis')
      .max(maxMealTimeCount, 'La recette ne doit pas dépasser 4 moments de repas'),
    image: z.null(),
    image_data_url: z.string().nullable().default(null),
  })
}
