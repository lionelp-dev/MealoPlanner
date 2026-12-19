import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { recipeGenerationConcurrency } from '#start/concurrency_limiter'

export default class RecipeGenerationConcurrencyMiddleware {
  async handle({ response }: HttpContext, next: NextFn) {
    const releaseCallback = recipeGenerationConcurrency.tryAcquire()
    if (!releaseCallback) {
      return response.status(503).send({
        detail: 'Le service de génération est temporairement occupé.',
      })
    }

    try {
      return await next()
    } finally {
      releaseCallback()
    }
  }
}
