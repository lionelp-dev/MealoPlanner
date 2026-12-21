import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import limiter from '@adonisjs/limiter/services/main'
import env from '#start/env'
import { OpenRouterBudgetService } from '#services/openrouter_budget_service'
import { TraceExternalCall } from '#services/trace_external_call'
import { RecipeGenerationUseCase } from '../../app/use_cases/recipe_generation_use_case.js'
import type { RecipeGenerationRequest } from '../../app/data/requests/recipe/recipe_generation.request.schema.ts'
import {
  createGenerationRequest,
  TEST_AI_SERVICE_TOKEN,
} from '../helpers/create_generation_request.js'

class FakeBudgetService extends OpenRouterBudgetService {
  enoughBudget = true
  checks = 0

  override async hasEnoughBudget(): Promise<boolean> {
    this.checks++
    return this.enoughBudget
  }
}

class FakeRecipeGeneration {
  calls = 0
  lastRequest?: RecipeGenerationRequest

  async execute(recipeGenerationRequest: RecipeGenerationRequest) {
    this.calls++
    this.lastRequest = recipeGenerationRequest
    return {
      recipes: [],
      costs: {
        currency: 'USD' as const,
        total_cost: 0,
        steps: {
          recipe_names: { model: null, cost: 0, total_tokens: 0 },
          recipes: { model: null, cost: 0, total_tokens: 0 },
          images: { model: null, cost: 0, total_tokens: 0 },
        },
      },
    }
  }
}

test.group('Quota de requêtes de génération de recettes', (group) => {
  let fakeRecipeGeneration: FakeRecipeGeneration
  let fakeBudgetService: FakeBudgetService

  group.each.setup(async () => {
    const originalToken = env.get('AI_SERVICE_TOKEN')

    env.set('AI_SERVICE_TOKEN', TEST_AI_SERVICE_TOKEN)
    fakeRecipeGeneration = new FakeRecipeGeneration()
    fakeBudgetService = new FakeBudgetService(await app.container.make(TraceExternalCall))

    app.container.swap(OpenRouterBudgetService, () => fakeBudgetService)
    app.container.swap(
      RecipeGenerationUseCase,
      () => fakeRecipeGeneration as unknown as RecipeGenerationUseCase
    )

    return async () => {
      try {
        await limiter.clear(['memory'])
      } finally {
        app.container.restore(OpenRouterBudgetService)
        app.container.restore(RecipeGenerationUseCase)
        env.set('AI_SERVICE_TOKEN', originalToken)
      }
    }
  })

  test('autorise trois requêtes puis bloque la quatrième', async ({ client, assert }) => {
    for (let i = 0; i < 3; i++) {
      const response = await createGenerationRequest(client, 1)

      response.assertStatus(200)
    }

    const response = await createGenerationRequest(client, 1)

    response.assertStatus(429)
    assert.exists(response.header('retry-after'))
    assert.equal(fakeRecipeGeneration.calls, 3)
  })

  test('autorise la requête d’un utilisateur même si un autre a atteint son quota', async ({
    client,
  }) => {
    for (let i = 0; i < 3; i++) {
      const response = await createGenerationRequest(client, 1)

      response.assertStatus(200)
    }

    const blocked = await createGenerationRequest(client, 1)
    blocked.assertStatus(429)

    const otherUser = await createGenerationRequest(client, 2)
    otherUser.assertStatus(200)
  })

  test('valide l’utilisateur avant de vérifier le budget', async ({ client, assert }) => {
    const response = await createGenerationRequest(client, 0)

    response.assertStatus(422)
    response.assertBodyContains({
      errors: { user_id: ['user_id doit être un entier strictement positif.'] },
    })
    assert.equal(fakeBudgetService.checks, 0)
    assert.equal(fakeRecipeGeneration.calls, 0)
  })

  test('transmet user_id et exige sa présence en mode generate', async ({ client, assert }) => {
    const missing = await client
      .post('/recipes/generate')
      .header('Authorization', `Bearer ${TEST_AI_SERVICE_TOKEN}`)
      .json({ prompt: 'Une recette de pâtes' })
    missing.assertStatus(422)
    missing.assertBodyContains({
      errors: { user_id: ['user_id doit être un entier strictement positif.'] },
    })

    const valid = await createGenerationRequest(client, 42)
    valid.assertStatus(200)
    assert.equal(fakeRecipeGeneration.lastRequest?.userId, 42)
  })

  test('refuse la génération si le budget est insuffisant après le contrôle du quota', async ({
    client,
    assert,
  }) => {
    fakeBudgetService.enoughBudget = false

    for (let i = 0; i < 3; i++) {
      const response = await createGenerationRequest(client, 1)
      response.assertStatus(503)
    }

    const response = await createGenerationRequest(client, 1)
    response.assertStatus(429)
    assert.equal(fakeBudgetService.checks, 3)
    assert.equal(fakeRecipeGeneration.calls, 0)
  })
})
