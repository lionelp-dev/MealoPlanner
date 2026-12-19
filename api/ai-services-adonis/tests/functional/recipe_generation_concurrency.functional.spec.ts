import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import limiter from '@adonisjs/limiter/services/main'
import env from '#start/env'
import { recipeGenerationConcurrency } from '#start/concurrency_limiter'
import { OpenRouterBudgetService } from '#services/openrouter_budget_service'
import { TraceExternalCall } from '#services/trace_external_call'
import { RecipeGenerationUseCase } from '../../app/use_cases/recipe_generation_use_case.js'
import {
  createGenerationRequest,
  TEST_AI_SERVICE_TOKEN,
} from '../helpers/create_generation_request.js'

const ORIGINAL_TOKEN = env.get('AI_SERVICE_TOKEN')

class FakeBudgetService extends OpenRouterBudgetService {
  override async hasEnoughBudget() {
    return true
  }
}

class FakeRecipeGenerationUseCase {
  executionCount = 0
  shouldFail = false
  // Par défaut, la génération continue immédiatement ; le test peut remplacer cette fonction pour la mettre en attente.
  onExecution: () => Promise<void> = async () => {}

  async execute() {
    this.executionCount++
    // Attend que le test autorise la génération à continuer, si une attente a été définie.
    await this.onExecution()
    if (this.shouldFail) throw new Error('Generation failed')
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

test.group('Concurrence de génération de recettes', (group) => {
  let fakeRecipeGenerationUseCase: FakeRecipeGenerationUseCase
  let releaseCallbacks: (() => void)[]

  group.each.setup(() => {
    env.set('AI_SERVICE_TOKEN', TEST_AI_SERVICE_TOKEN)
    fakeRecipeGenerationUseCase = new FakeRecipeGenerationUseCase()
    releaseCallbacks = []

    app.container.swap(OpenRouterBudgetService, async (resolver) => {
      return new FakeBudgetService(await resolver.make(TraceExternalCall))
    })
    app.container.swap(
      RecipeGenerationUseCase,
      () => fakeRecipeGenerationUseCase as unknown as RecipeGenerationUseCase
    )

    return async () => {
      for (const releaseCallback of releaseCallbacks) releaseCallback()
      try {
        await limiter.clear(['memory'])
      } finally {
        app.container.restore(OpenRouterBudgetService)
        app.container.restore(RecipeGenerationUseCase)
        env.set('AI_SERVICE_TOKEN', ORIGINAL_TOKEN)
      }
    }
  })

  function occupyGenerationSlots(count: number) {
    for (let i = 0; i < count; i++) {
      const releaseCallback = recipeGenerationConcurrency.tryAcquire()
      if (!releaseCallback) throw new Error('Une place de génération était déjà occupée')
      releaseCallbacks.push(releaseCallback)
    }
  }

  test('refuse une requête lorsque toutes les places sont occupées, puis accepte une nouvelle requête après libération', async ({
    client,
    assert,
  }) => {
    occupyGenerationSlots(env.get('RECIPE_GENERATION_MAX_CONCURRENT', 10) - 1)

    const generationStarted = Promise.withResolvers<void>()
    const allowGenerationToFinish = Promise.withResolvers<void>()
    fakeRecipeGenerationUseCase.onExecution = async () => {
      // La première requête arrive ici via execute() et réveille le test.
      generationStarted.resolve()
      await allowGenerationToFinish.promise
    }

    // Lance la requête sans attendre sa réponse : elle progresse pendant que le test attend.
    const firstGenerationRequest = createGenerationRequest(client, 1).then((response) => response)

    try {
      // Attend le signal envoyé par onExecution, puis teste une deuxième requête.
      await generationStarted.promise

      const blockedResponse = await createGenerationRequest(client, 2)
      blockedResponse.assertStatus(503)

      assert.equal(fakeRecipeGenerationUseCase.executionCount, 1)
    } finally {
      allowGenerationToFinish.resolve()
      const firstResponse = await firstGenerationRequest

      firstResponse.assertStatus(200)
    }

    const nextResponse = await createGenerationRequest(client, 3)
    nextResponse.assertStatus(200)
    assert.equal(fakeRecipeGenerationUseCase.executionCount, 2)
  })

  test('libère la place si la génération échoue', async ({ client }) => {
    occupyGenerationSlots(env.get('RECIPE_GENERATION_MAX_CONCURRENT', 10) - 1)
    fakeRecipeGenerationUseCase.shouldFail = true
    const failedResponse = await createGenerationRequest(client, 1)
    failedResponse.assertStatus(500)

    fakeRecipeGenerationUseCase.shouldFail = false
    const nextResponse = await createGenerationRequest(client, 2)
    nextResponse.assertStatus(200)
  })
})
