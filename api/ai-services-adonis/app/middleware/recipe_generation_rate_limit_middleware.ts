import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { recipeGenerationThrottle } from '#start/rate_limiter'
import z from 'zod'

const userIdSchema = z.number().int().positive().optional()

export default class RecipeGenerationRateLimitMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const { request, response } = ctx

    const userId = userIdSchema.safeParse(request.input('user_id'))
    if (!userId.success) {
      return response.status(422).send({
        errors: { user_id: ['user_id doit être un entier strictement positif.'] },
      })
    }

    return recipeGenerationThrottle(ctx, next)
  }
}
