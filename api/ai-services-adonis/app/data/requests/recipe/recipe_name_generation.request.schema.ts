import type z from 'zod'
import { mealTimeSchema } from './entities/meal_time.schema.ts'
import { recipeGenerationCriteriaSchema } from './recipe_generation_criteria.schema.ts'

export const recipeNameRequestSchema = recipeGenerationCriteriaSchema.extend({
  requiredMealTimeSlug: mealTimeSchema,
})

export type RecipeNameRequest = z.output<typeof recipeNameRequestSchema>
