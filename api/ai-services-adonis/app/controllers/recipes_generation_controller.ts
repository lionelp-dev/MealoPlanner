import { recipeGenerationRequestSchema } from '../data/requests/recipe/recipe_generation.request.schema.ts'
import { RecipeGenerationUseCase } from '../use_cases/recipe_generation_use_case.ts'
import { RecipeRepository } from '../repositories/recipe_repository.ts'
import { RecipeApplicationRepository } from '../repositories/recipe_application_repository.ts'
import { NullRecipeRepository } from '../repositories/null_recipe_repository.ts'
import type { HttpContext } from '@adonisjs/core/http'
import z from 'zod'

export default class RecipesGenerationController {
  async generate({ request, response, containerResolver }: HttpContext) {
    const parsed = recipeGenerationRequestSchema.safeParse(request.all())

    if (!parsed.success) {
      return response.status(422).send({ errors: z.flattenError(parsed.error).fieldErrors })
    }

    const { userId, ...input } = parsed.data
    const recipeRepository =
      userId === undefined
        ? new NullRecipeRepository()
        : new RecipeApplicationRepository({ userId })

    containerResolver.bindValue(RecipeRepository, recipeRepository)
    const recipeGenerationUseCase = await containerResolver.make(RecipeGenerationUseCase)
    return recipeGenerationUseCase.execute(input)
  }
}
