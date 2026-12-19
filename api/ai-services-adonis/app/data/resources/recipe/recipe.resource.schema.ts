import type { BatchCosts } from '../../../services/generation_cost_aggregator.ts'
import z from 'zod'

const ingredientSchema = z.object({
  name: z.string(),
  quantity: z.number(),
  unit: z.string(),
  category_id: z.number().int(),
})

export const recipeSchema = z.object({
  name: z.string(),
  description: z.string(),
  serving_size: z.number().int(),
  preparation_time: z.number().int(),
  cooking_time: z.number().int(),
  meal_times: z.array(z.object({ id: z.number().int(), slug: z.string() })),
  ingredients: z.array(ingredientSchema),
  steps: z.array(z.object({ order: z.number().int(), description: z.string() })),
  tags: z.array(z.object({ name: z.string() })),
  image_data_url: z.string().nullable(),
})

export type Recipe = z.output<typeof recipeSchema>

export type RecipeGenerationResponse = {
  recipes: Recipe[]
  costs: BatchCosts
}
