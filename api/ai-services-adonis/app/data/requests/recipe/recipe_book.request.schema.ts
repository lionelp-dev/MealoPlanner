import { mealTimeSchema } from './entities/meal_time.schema.ts'
import { RECIPE_BOOK_MAX_COUNT } from '../../../constants.ts'
import z from 'zod'

export const recipeBookRequestSchema = z.object({
  meal_time: mealTimeSchema.optional(),
  count: z.number().int().min(1).max(RECIPE_BOOK_MAX_COUNT),
})

export type RecipeBookRequest = z.output<typeof recipeBookRequestSchema>
