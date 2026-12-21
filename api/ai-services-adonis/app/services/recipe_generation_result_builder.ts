import type { BatchCosts } from './generation_cost_aggregator.ts'
import type {
  Recipe,
  RecipeGenerationResponse,
} from '../data/resources/recipe/recipe.resource.schema.ts'
import type { RecipeGenerationGraph } from '../workflows/recipe_generation/recipe_generation_graph.ts'

type RecipeGenerationResults = Awaited<ReturnType<RecipeGenerationGraph['execute']>>

export class RecipeGenerationResultBuilder {
  build(
    recipeGenerationResults: RecipeGenerationResults,
    batchCosts: BatchCosts
  ): RecipeGenerationResponse {
    const recipes = this.collectRecipes(recipeGenerationResults)

    return {
      recipes,
      costs: batchCosts,
    }
  }

  private collectRecipes(recipeGenerationResults: RecipeGenerationResults): Recipe[] {
    const recipes: Recipe[] = []

    for (const [index, result] of recipeGenerationResults.entries()) {
      const request = index + 1

      if (result instanceof Error) {
        throw result
      }

      const recipe = result.recipe?.parsed
      if (!recipe) {
        throw new Error(`Recipe generation request ${request} completed without a recipe`)
      }

      if (!result.image) continue

      const image = result.image.data[0]
      recipes.push({
        ...recipe,
        image_data_url: `data:${image.media_type};base64,${image.b64_json}`,
      })
    }

    return recipes
  }
}
