import { RecipeRepository } from './recipe_repository.ts'

export class NullRecipeRepository extends RecipeRepository {
  protected async fetchRecipeNameRows(): Promise<{ name: string }[]> {
    return []
  }
}
