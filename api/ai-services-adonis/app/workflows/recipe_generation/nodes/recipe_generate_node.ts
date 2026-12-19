import type { GraphNode } from '@langchain/langgraph'
import { RecipeOpenRouterGenerator } from '../../../services/recipe_openrouter_generator.ts'
import { type RecipeGenerationState } from '../recipe_generation_state.ts'
import { inject } from '@adonisjs/core'

@inject()
export class RecipeGenerateNode {
  constructor(private readonly recipeGenerator: RecipeOpenRouterGenerator) {}

  execute: GraphNode<typeof RecipeGenerationState> = async (state) => {
    const recipe = await this.recipeGenerator.generate(state.input)

    return { output: { ...state.output, recipe } }
  }
}
