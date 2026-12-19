import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import z from 'zod'
import { recipeBookRequestSchema } from '../data/requests/recipe/recipe_book.request.schema.ts'
import { RecipesBookUseCase } from '../use_cases/recipes_book_use_case.ts'

@inject()
export default class RecipesBookController {
  constructor(private readonly recipesBookUseCase: RecipesBookUseCase) {}

  async index({ request, response }: HttpContext) {
    const parsed = recipeBookRequestSchema.safeParse(request.all())
    if (!parsed.success) {
      return response.status(422).send({ errors: z.flattenError(parsed.error).fieldErrors })
    }
    return this.recipesBookUseCase.execute(parsed.data)
  }
}
