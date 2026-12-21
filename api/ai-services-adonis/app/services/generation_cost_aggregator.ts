import z from 'zod'

export const stepCostSchema = z.object({
  model: z.string().nullable(),
  cost: z.number().nullable(),
  total_tokens: z.number().nullable(),
})

export type StepCost = z.infer<typeof stepCostSchema>
export type BatchCosts = ReturnType<GenerationCostAggregator['build']>

export class GenerationCostAggregator {
  private readonly usages = new Map<string, StepCost[]>()

  constructor(steps: readonly string[] = []) {
    for (const step of steps) this.usages.set(step, [])
  }

  add(key: string, stepCost: StepCost): void {
    const group = this.usages.get(key)
    if (group) {
      group.push(stepCost)
    } else {
      this.usages.set(key, [stepCost])
    }
  }

  addMany(key: string, usages: readonly StepCost[]): void {
    for (const usage of usages) this.add(key, usage)
  }

  build(): {
    currency: 'USD'
    total_cost: number | null
    steps: Record<string, StepCost | undefined>
  } {
    const entries = [...this.usages].map(
      ([step, usages]) => [step, this.aggregateStep(usages)] as const
    )
    return {
      currency: 'USD',
      total_cost: this.sum(entries.map(([, usage]) => usage.cost)),
      steps: Object.fromEntries(entries),
    }
  }

  private aggregateStep(usages: StepCost[]): StepCost {
    const models = new Set(usages.map((usage) => usage.model))
    return {
      model: models.size === 1 ? usages[0]!.model : null,
      cost: this.sum(usages.map((usage) => usage.cost)),
      total_tokens: this.sum(usages.map((usage) => usage.total_tokens)),
    }
  }

  private sum(values: (number | null)[]): number | null {
    let total = 0
    for (const value of values) {
      if (value === null) return null
      total += value
    }
    return total
  }
}
