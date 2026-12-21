import { inject } from '@adonisjs/core'
import { OpenRouterImageClient } from './openrouter_image_client.ts'
import { TraceExternalCall } from './trace_external_call.ts'
import { recipeImagePrompt } from '../prompts/recipe/image.prompt.ts'
import {
  openRouterImageResponseSchema,
  type OpenRouterImageResponse,
} from './openrouter_image_response_schema.ts'

@inject()
export class OpenRouterImageGenerator {
  constructor(
    private readonly openRouterImageClient: OpenRouterImageClient,
    private readonly traceExternalCall: TraceExternalCall
  ) {}

  async generateImage(name: string): Promise<OpenRouterImageResponse | null> {
    if (!this.openRouterImageClient.isConfigured) return null

    return this.traceExternalCall.trace({
      service: 'OpenRouter',
      operation: 'recipe image',
      execute: async (setStatus) => {
        const response = await this.openRouterImageClient.generate(
          recipeImagePrompt(name),
          setStatus
        )
        return openRouterImageResponseSchema.parse(response)
      },
    })
  }
}
