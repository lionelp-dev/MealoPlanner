import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import env from '#start/env'
import { OpenRouterBudgetService } from '#services/openrouter_budget_service'

const ORIGINAL_OPENROUTER_KEY = env.get('OPENROUTER_API_KEY')

test.group('Budget OpenRouter', (group) => {
  const originalFetch = globalThis.fetch

  group.each.setup(() => {
    env.set('OPENROUTER_API_KEY', 'test-openrouter-key')
    return () => {
      globalThis.fetch = originalFetch
      env.set('OPENROUTER_API_KEY', ORIGINAL_OPENROUTER_KEY ?? '')
    }
  })

  test('refuse la génération sans clé API', async ({ assert }) => {
    const openrouterBudgetService = await app.container.make(OpenRouterBudgetService)

    env.set('OPENROUTER_API_KEY', '')

    assert.isFalse(await openrouterBudgetService.hasEnoughBudget())
  })

  const budgetCases = [
    {
      description: 'accepte un budget restant supérieur à 1 dollar',
      limit: 10,
      remaining: 1.01,
      expected: true,
    },
    {
      description: 'refuse un budget restant égal à 1 dollar',
      limit: 10,
      remaining: 1,
      expected: false,
    },
    {
      description: 'refuse un budget restant inférieur à 1 dollar',
      limit: 10,
      remaining: 0.5,
      expected: false,
    },
    { description: 'refuse une limite non définie', limit: null, remaining: 5, expected: false },
    {
      description: 'refuse un budget restant non défini',
      limit: 10,
      remaining: null,
      expected: false,
    },
  ] as const

  for (const { description, limit, remaining, expected } of budgetCases) {
    test(description, async ({ assert }) => {
      const openrouterBudgetService = await app.container.make(OpenRouterBudgetService)

      let requestUrl: string | undefined
      let requestOptions: RequestInit | undefined

      globalThis.fetch = async (input, init) => {
        requestUrl = String(input)
        requestOptions = init

        return Response.json({ data: { limit, limit_remaining: remaining } })
      }

      const result = await openrouterBudgetService.hasEnoughBudget()

      assert.exists(requestUrl)
      assert.match(requestUrl ?? '', /\/key$/)
      assert.equal(
        (requestOptions?.headers as Record<string, string> | undefined)?.Authorization,
        'Bearer test-openrouter-key'
      )
      assert.exists(requestOptions?.signal)
      assert.equal(result, expected)
    })
  }

  test('renvoie false en cas d’erreur HTTP, de réponse invalide ou de délai dépassé', async ({
    assert,
  }) => {
    const openrouterBudgetService = await app.container.make(OpenRouterBudgetService)

    const invalidResponses = [new Response('', { status: 500 }), new Response('invalid')]

    for (const response of invalidResponses) {
      globalThis.fetch = async () => response
      assert.isFalse(await openrouterBudgetService.hasEnoughBudget())
    }

    globalThis.fetch = async () => {
      throw new DOMException('timeout', 'TimeoutError')
    }
    assert.isFalse(await openrouterBudgetService.hasEnoughBudget())
  })
})
