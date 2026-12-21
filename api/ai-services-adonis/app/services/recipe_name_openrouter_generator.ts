import {
  RECIPE_NAMES_SYSTEM_PROMPT,
  recipeNamesPrompt,
} from '../prompts/recipe/recipe_names.prompt.ts'
import { TraceExternalCall } from './trace_external_call.ts'
import { createOpenRouterTextResponseSchema } from './openrouter_text_response_schema.ts'
import { recipeNameRequestSchema } from '../data/requests/recipe/recipe_name_generation.request.schema.ts'
import { RecipeOpenRouterChatModelFactory } from './recipe_openrouter_chat_model_factory.ts'
import { inject } from '@adonisjs/core'
import z from 'zod'

export const recipeNameGenerationInputSchema = z.object({
  requests: z.array(recipeNameRequestSchema),
  excludedNames: z.array(z.string()),
})

export type RecipeNameGenerationInput = z.infer<typeof recipeNameGenerationInputSchema>

export const createRecipeNamesOutputSchema = (expectedCount: number) =>
  z.object({ names: z.array(z.string().trim().min(1).max(255)).length(expectedCount) })

@inject()
export class RecipeNameOpenRouterGenerator {
  constructor(
    private readonly recipeOpenRouterChatModelFactory: RecipeOpenRouterChatModelFactory,
    private readonly traceExternalCall: TraceExternalCall
  ) {}

  async generate({ requests, excludedNames }: RecipeNameGenerationInput) {
    if (requests.length === 0) return { raw: {}, parsed: { names: [] } }

    const schema = createRecipeNamesOutputSchema(requests.length)

    const response = await this.traceExternalCall.trace({
      service: 'OpenRouter',
      operation: 'recipe names',
      execute: () =>
        this.recipeOpenRouterChatModelFactory
          .create()
          .withStructuredOutput(schema, {
            method: 'jsonSchema',
            strict: true,
            includeRaw: true,
          })
          .invoke([
            { role: 'system', content: RECIPE_NAMES_SYSTEM_PROMPT },
            { role: 'user', content: recipeNamesPrompt(requests, excludedNames) },
          ]),
    })
    return createOpenRouterTextResponseSchema(schema).parse(response)
  }
}
