import { recipeNameResultSchema } from '../../data/resources/recipe/recipe_name_result.resource.schema.ts'
import { StateSchema } from '@langchain/langgraph'
import { createOpenRouterTextResponseSchema } from '../../services/openrouter_text_response_schema.ts'
import { recipeSchema } from '../../data/resources/recipe/recipe.resource.schema.ts'
import { openRouterImageResponseSchema } from '../../services/openrouter_image_response_schema.ts'
import z from 'zod'

export const RecipeGenerationState = new StateSchema({
  input: recipeNameResultSchema,
  output: z
    .object({
      recipe: createOpenRouterTextResponseSchema(recipeSchema).nullable().default(null),
      image: openRouterImageResponseSchema.nullable().default(null),
    })
    .default({ recipe: null, image: null }),
})
