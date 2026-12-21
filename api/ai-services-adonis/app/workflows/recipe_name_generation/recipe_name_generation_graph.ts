import { END, START, StateGraph } from '@langchain/langgraph'
import { inject } from '@adonisjs/core'
import type { RecipeGenerationInput } from '../../data/requests/recipe/recipe_generation.request.schema.ts'
import { RecipeNameRequestFactory } from '../../services/recipe_name_request_factory.ts'
import { RecipeCheckDuplicateNamesNode } from './nodes/recipe_check_duplicate_names_node.ts'
import { RecipeGenerateNamesNode } from './nodes/recipe_generate_names_node.ts'
import { RecipeNameGenerationState } from './recipe_name_generation_state.ts'

@inject()
export class RecipeNameGenerationGraph {
  constructor(
    private readonly recipeNameRequestFactory: RecipeNameRequestFactory,
    private readonly recipeGenerateNamesNode: RecipeGenerateNamesNode,
    private readonly recipeCheckDuplicateNamesNode: RecipeCheckDuplicateNamesNode
  ) {}

  async execute(recipeGenerationInput: RecipeGenerationInput) {
    const state = await new StateGraph({
      state: RecipeNameGenerationState,
    })
      .addNode('recipe_generate_names', this.recipeGenerateNamesNode.execute)
      .addNode('recipe_check_duplicate_names', this.recipeCheckDuplicateNamesNode.execute)
      .addEdge(START, 'recipe_generate_names')
      .addEdge('recipe_generate_names', 'recipe_check_duplicate_names')
      .addConditionalEdges(
        'recipe_check_duplicate_names',
        (currentState) =>
          currentState.output.acceptedRecipeNames.length === recipeGenerationInput.count
            ? END
            : 'recipe_generate_names',
        ['recipe_generate_names', END]
      )
      .compile()
      .invoke({
        input: {
          pendingRequests: this.recipeNameRequestFactory.create(recipeGenerationInput),
        },
      })
    return state.output
  }
}
