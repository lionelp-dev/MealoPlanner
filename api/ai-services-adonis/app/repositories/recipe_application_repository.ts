import db from '@adonisjs/lucid/services/db'
import { RecipeRepository } from './recipe_repository.ts'

type RecipeApplicationRepositoryOptions = {
  userId: number
}

export class RecipeApplicationRepository extends RecipeRepository {
  private readonly userId: number

  constructor({ userId }: RecipeApplicationRepositoryOptions) {
    super()
    this.userId = userId
  }

  protected async fetchRecipeNameRows(): Promise<{ name: string }[]> {
    return db.connection('application').from('recipes').where('user_id', this.userId).select('name')
  }
}
