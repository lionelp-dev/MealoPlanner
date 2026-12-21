import type { RecipeGenerationInput } from '../data/requests/recipe/recipe_generation.request.schema.ts'
import type { RecipeGenerationResponse } from '../data/resources/recipe/recipe.resource.schema.ts'
import { RecipeGenerationGraph } from '../workflows/recipe_generation/recipe_generation_graph.ts'
import { RecipeNameGenerationGraph } from '../workflows/recipe_name_generation/recipe_name_generation_graph.ts'
import { RecipeGenerationResultBuilder } from '../services/recipe_generation_result_builder.ts'
import { GenerationCostAggregator } from '../services/generation_cost_aggregator.ts'
import { inject } from '@adonisjs/core'
import { textUsage } from '../services/openrouter_text_response_schema.ts'
import openrouter from '#config/openrouter'

@inject()
export class RecipeGenerationUseCase {
  constructor(
    private readonly recipeNameGenerationGraph: RecipeNameGenerationGraph,
    private readonly recipeGenerationGraph: RecipeGenerationGraph,
    private readonly recipeGenerationResultBuilder: RecipeGenerationResultBuilder
  ) {}

  async execute(recipeGenerationInput: RecipeGenerationInput): Promise<RecipeGenerationResponse> {
    const startedAt = performance.now()

    const { acceptedRecipeNames, modelResponses } =
      await this.recipeNameGenerationGraph.execute(recipeGenerationInput)

    if (acceptedRecipeNames.length !== recipeGenerationInput.count) {
      throw new Error('Le batch de noms de recettes est incomplet.')
    }

    const recipeGenerationResults = await this.recipeGenerationGraph.execute(acceptedRecipeNames)

    const generationCostAggregator = new GenerationCostAggregator([
      'recipe_names',
      'recipes',
      'images',
    ])

    for (const response of modelResponses) {
      generationCostAggregator.add('recipe_names', textUsage(response.raw.response_metadata))
    }

    for (const recipeResult of recipeGenerationResults) {
      if (recipeResult instanceof Error) continue

      if (recipeResult.recipe) {
        generationCostAggregator.add(
          'recipes',
          textUsage(recipeResult.recipe.raw.response_metadata)
        )
      }
      if (recipeResult.image) {
        generationCostAggregator.add('images', {
          model: openrouter.image.model,
          cost: recipeResult.image.usage.cost,
          total_tokens: recipeResult.image.usage.total_tokens,
        })
      }
    }

    const costs = generationCostAggregator.build()

    const result = {
      ...this.recipeGenerationResultBuilder.build(recipeGenerationResults, costs),
      durationMs: Math.round(performance.now() - startedAt),
    }

    return result
  }
}
