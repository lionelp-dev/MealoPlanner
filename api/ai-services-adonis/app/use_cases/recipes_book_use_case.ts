import type { RecipeBookRequest } from '../data/requests/recipe/recipe_book.request.schema.ts'
import type { RecipeGenerationResponse } from '../data/resources/recipe/recipe.resource.schema.ts'
import { RecipeBookRepository } from '../repositories/recipe_book_repository.ts'
import { inject } from '@adonisjs/core'
import { GenerationCostAggregator } from '../services/generation_cost_aggregator.ts'

@inject()
export class RecipesBookUseCase {
  constructor(private readonly recipeBookRepository: RecipeBookRepository) {}

  async execute({ meal_time, count }: RecipeBookRequest): Promise<RecipeGenerationResponse> {
    const recipes = await this.recipeBookRepository.findRandomRecipes(count, meal_time)

    return {
      recipes,
      costs: new GenerationCostAggregator(['recipe_names', 'recipes', 'images']).build(),
    }
  }
}
