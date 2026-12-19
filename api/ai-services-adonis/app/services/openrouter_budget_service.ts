import env from '#start/env'
import { inject } from '@adonisjs/core'
import z from 'zod'
import { TraceExternalCall } from './trace_external_call.ts'

const keyResponseSchema = z.object({
  data: z.object({
    limit: z.number(),
    limit_remaining: z.number(),
  }),
})

@inject()
export class OpenRouterBudgetService {
  constructor(private readonly traceExternalCall: TraceExternalCall) {}

  async hasEnoughBudget(): Promise<boolean> {
    const apiKey = env.get('OPENROUTER_API_KEY')
    if (!apiKey) return false

    try {
      const baseUrl = env
        .get('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1')
        .replace(/\/+$/, '')
      const response = await this.traceExternalCall.trace({
        service: 'OpenRouter',
        operation: 'budget',
        execute: () =>
          fetch(`${baseUrl}/key`, {
            headers: { Authorization: `Bearer ${apiKey}` },
            signal: AbortSignal.timeout(5000),
          }),
      })
      if (!response.ok) return false
      const parsed = keyResponseSchema.safeParse(await response.json())
      return parsed.success && parsed.data.data.limit_remaining > 1
    } catch {
      return false
    }
  }
}
