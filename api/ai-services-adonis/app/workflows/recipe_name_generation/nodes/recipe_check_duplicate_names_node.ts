import { recipeNameRequestSchema } from '../../../data/requests/recipe/recipe_name_generation.request.schema.ts'
import type { GraphNode } from '@langchain/langgraph'
import { inject } from '@adonisjs/core'
import { type RecipeNameGenerationState } from '../recipe_name_generation_state.ts'
import { RecipeRepository } from '../../../repositories/recipe_repository.ts'

@inject()
export class RecipeCheckDuplicateNamesNode {
  constructor(private readonly recipeRepository: RecipeRepository) {}

  execute: GraphNode<typeof RecipeNameGenerationState> = async (state) => {
    if (state.workflow.generatedRecipeNames.length === 0) {
      throw new Error('Aucun nom de recette généré à vérifier.')
    }

    const generatedNames = state.workflow.generatedRecipeNames.map(
      (recipeNameResult) => recipeNameResult.name
    )
    const existingNames = await this.recipeRepository.findExistingRecipeNames(generatedNames)
    const existingNameSet = new Set(existingNames.map(RecipeRepository.normalizeRecipeName))
    const acceptedNameSet = new Set(
      state.output.acceptedRecipeNames.map((recipeNameResult) =>
        RecipeRepository.normalizeRecipeName(recipeNameResult.name)
      )
    )
    const acceptedRecipeNames = [...state.output.acceptedRecipeNames]
    const pendingRequests = [] as typeof state.input.pendingRequests
    const rejectedRecipeNames: string[] = []

    for (const recipeNameResult of state.workflow.generatedRecipeNames) {
      const normalizedName = RecipeRepository.normalizeRecipeName(recipeNameResult.name)

      if (existingNameSet.has(normalizedName) || acceptedNameSet.has(normalizedName)) {
        pendingRequests.push(recipeNameRequestSchema.parse(recipeNameResult))
        rejectedRecipeNames.push(recipeNameResult.name)
        continue
      }

      acceptedNameSet.add(normalizedName)
      acceptedRecipeNames.push(recipeNameResult)
    }

    return {
      input: { ...state.input, pendingRequests: pendingRequests },
      workflow: {
        ...state.workflow,
        generatedRecipeNames: [],
        excludedRecipeNames: [
          ...new Set([
            ...state.workflow.excludedRecipeNames,
            ...acceptedRecipeNames.map((recipeNameResult) => recipeNameResult.name),
            ...rejectedRecipeNames,
          ]),
        ],
      },
      output: { ...state.output, acceptedRecipeNames: acceptedRecipeNames },
    }
  }
}
