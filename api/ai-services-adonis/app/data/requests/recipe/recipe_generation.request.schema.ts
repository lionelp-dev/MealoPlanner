import { RECIPE_GENERATION_MAX_COUNT } from '../../../constants.ts'
import { mealTimeSchema } from './entities/meal_time.schema.ts'
import {
  normalizeLegacyDiet,
  recipeGenerationCriteriaSchema,
} from './recipe_generation_criteria.schema.ts'
import z from 'zod'

const requestSchema = recipeGenerationCriteriaSchema
  .extend({
    count: z
      .number()
      .int()
      .min(1)
      .max(RECIPE_GENERATION_MAX_COUNT)
      .default(RECIPE_GENERATION_MAX_COUNT),
    user_id: z.number().int().positive().optional(),
    selected_meal_times: z
      .array(mealTimeSchema)
      .max(4)
      .default([])
      .transform((values) => [...new Set(values)]),
  })
  .refine(
    ({ prompt, styles, diet, restrictions, effort }) => {
      // Preserve the original combined limit independently of the model's instructions.
      const preferences = [...styles, diet, ...restrictions, effort].filter(Boolean)
      const text = [prompt, preferences.length && `Préférences : ${preferences.join(', ')}.`]
        .filter(Boolean)
        .join('\n\n')
      return !text || (text.length >= 3 && text.length <= 5000)
    },
    {
      path: ['prompt'],
      message: 'La demande doit contenir entre 3 et 5 000 caractères, préférences comprises.',
    }
  )
  .transform(({ user_id, selected_meal_times, ...criteria }) => ({
    ...criteria,
    userId: user_id,
    selectedMealTimes: selected_meal_times,
  }))

export const recipeGenerationRequestSchema = z.preprocess(normalizeLegacyDiet, requestSchema)

export type RecipeGenerationRequest = z.output<typeof recipeGenerationRequestSchema>
export type RecipeGenerationInput = Omit<RecipeGenerationRequest, 'userId'>
