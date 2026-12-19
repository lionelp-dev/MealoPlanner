import type { RecipeNameResult } from '../data/resources/recipe/recipe_name_result.resource.schema.ts'
import { recipePrompt, recipeSystemPrompt } from '../prompts/recipe/recipe.prompt.ts'
import { TraceExternalCall } from './trace_external_call.ts'
import { createRecipeStoreRequestSchema } from '../data/requests/recipe/recipe_store.request.schema.ts'
import { createOpenRouterTextResponseSchema } from './openrouter_text_response_schema.ts'
import { INGREDIENT_CATEGORIES, MEAL_TIMES } from '../data/recipe_catalog.ts'
import { RecipeOpenRouterChatModelFactory } from './recipe_openrouter_chat_model_factory.ts'
import { inject } from '@adonisjs/core'

@inject()
export class RecipeOpenRouterGenerator {
  constructor(
    private readonly modelFactory: RecipeOpenRouterChatModelFactory,
    private readonly traceExternalCall: TraceExternalCall
  ) {}

  async generate(request: RecipeNameResult) {
    const mealTime = MEAL_TIMES.find(({ slug }) => slug === request.requiredMealTimeSlug)
    if (!mealTime) {
      throw new Error('Le moment de repas imposé est absent du catalogue.')
    }

    const schema = createRecipeStoreRequestSchema({
      ingredient_categories: INGREDIENT_CATEGORIES,
      meal_times: [mealTime],
      expected_name: request.name,
    })
    const response = await this.traceExternalCall.trace({
      service: 'OpenRouter',
      operation: 'recipe',
      execute: () =>
        this.modelFactory
          .create()
          .withStructuredOutput(schema, { method: 'jsonSchema', strict: true, includeRaw: true })
          .invoke([
            { role: 'system', content: recipeSystemPrompt(mealTime.slug) },
            { role: 'user', content: recipePrompt(request) },
          ]),
    })

    return createOpenRouterTextResponseSchema(schema).parse(response)
  }
}
