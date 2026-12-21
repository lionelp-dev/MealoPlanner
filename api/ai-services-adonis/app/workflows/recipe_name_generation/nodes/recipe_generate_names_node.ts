import type { GraphNode } from '@langchain/langgraph'
import { RecipeNameOpenRouterGenerator } from '../../../services/recipe_name_openrouter_generator.ts'
import { type RecipeNameGenerationState } from '../recipe_name_generation_state.ts'
import { inject } from '@adonisjs/core'

@inject()
export class RecipeGenerateNamesNode {
  constructor(private readonly recipeNameOpenRouterGenerator: RecipeNameOpenRouterGenerator) {}

  execute: GraphNode<typeof RecipeNameGenerationState> = async (state) => {
    if (state.input.pendingRequests.length === 0) {
      throw new Error('Aucun nom de recette ne manque dans le batch.')
    }

    const response = await this.recipeNameOpenRouterGenerator.generate({
      requests: state.input.pendingRequests,
      excludedNames: state.workflow.excludedRecipeNames,
    })

    const { names } = response.parsed

    if (names.length !== state.input.pendingRequests.length) {
      throw new Error('La génération de noms de recettes est incomplète.')
    }

    return {
      workflow: {
        ...state.workflow,
        generatedRecipeNames: state.input.pendingRequests.map((request, index) => ({
          ...request,
          name: names[index]!,
        })),
      },
      output: {
        ...state.output,
        modelResponses: [...state.output.modelResponses, response],
      },
    }
  }
}
