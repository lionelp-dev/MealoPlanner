import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { OpenRouterBudgetService } from '#services/openrouter_budget_service'

@inject()
export default class RecipeGenerationBudgetMiddleware {
  constructor(private readonly budget: OpenRouterBudgetService) {}

  async handle({ response }: HttpContext, next: NextFn) {
    const hasEnoughBudget = await this.budget.hasEnoughBudget()

    if (!hasEnoughBudget) {
      return response.status(503).send({ detail: 'Budget OpenRouter insuffisant ou indisponible.' })
    }

    return next()
  }
}
