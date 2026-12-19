import { rm, stat } from 'node:fs/promises'
import { BaseCommand } from '@adonisjs/core/ace'
import { Logger } from '@adonisjs/core/logger'
import logger from '@adonisjs/core/services/logger'
import type { CommandOptions } from '@adonisjs/core/types/ace'

const RECIPE_BOOK_SEED_PROMPT =
  'Propose des recettes variées, appétissantes et réalistes pour alimenter une bibliothèque de recettes.'
const RECIPE_BOOK_SEED_BATCH_COUNT = 10

export default class RecipesSeedBook extends BaseCommand {
  static commandName = 'recipes:seed-book'
  static aliases = ['recipes:catalog-seed']
  static description = 'Génère et enregistre des recettes dans la bibliothèque technique'
  static options: CommandOptions = { startApp: true }

  async run() {
    // Load application services only after Ace has booted the application.
    const [
      { default: db },
      { default: env },
      { INGREDIENT_CATEGORIES, MEAL_TIMES },
      { RecipeBookRepository },
      { RecipeRepository },
      { RecipeGenerationUseCase },
      { recipeGenerationRequestSchema },
    ] = await Promise.all([
      import('@adonisjs/lucid/services/db'),
      import('#start/env'),
      import('../app/data/recipe_catalog.ts'),
      import('../app/repositories/recipe_book_repository.ts'),
      import('../app/repositories/recipe_repository.ts'),
      import('../app/use_cases/recipe_generation_use_case.ts'),
      import('../app/data/requests/recipe/recipe_generation.request.schema.ts'),
    ])

    if (!env.get('OPENROUTER_API_KEY')) {
      throw new Error('OPENROUTER_API_KEY est requise pour remplir la bibliothèque.')
    }

    const recipeBookPath = env.get('RECIPE_BOOK_SQLITE_DB')
    if (!recipeBookPath) throw new Error('RECIPE_BOOK_SQLITE_DB est requise pour le seed.')
    const databasePath = this.app.makePath(recipeBookPath)
    const applicationPath = env.get('SQLITE_DB')
    if (applicationPath) {
      const sourcePath = this.app.makePath(applicationPath)
      const inspect = async (path: string) =>
        stat(path).catch((error: NodeJS.ErrnoException) => {
          if (error.code === 'ENOENT') return undefined
          throw error
        })
      const [source, target] = await Promise.all([inspect(sourcePath), inspect(databasePath)])
      if (
        sourcePath === databasePath ||
        (source && target && source.dev === target.dev && source.ino === target.ino)
      ) {
        throw new Error(
          'La bibliothèque technique doit être distincte de la base de l’application.'
        )
      }
    }
    await rm(databasePath, { force: true })

    try {
      const migration = await this.kernel.exec('migration:run', [
        '--connection=recipe_book',
        '--no-schema-generate',
        '--force',
      ])
      if (migration.exitCode) {
        throw migration.error ?? new Error('Impossible de préparer la bibliothèque.')
      }

      await db.connection('recipe_book').transaction(async (client) => {
        await client
          .insertQuery()
          .table('ingredient_categories')
          .insert(INGREDIENT_CATEGORIES.map(({ id, slug, name }) => ({ id, slug, name })))
        await client
          .insertQuery()
          .table('meal_times')
          .insert(MEAL_TIMES.map(({ id, slug, name }) => ({ id, slug, name })))
      })

      const recipeBookRepository = await this.app.container.make(RecipeBookRepository)
      const resolver = this.app.container.createResolver()
      resolver.bindValue(RecipeRepository, recipeBookRepository)
      resolver.bindValue(Logger, logger)
      const generationUseCase = await resolver.make(RecipeGenerationUseCase)

      const { userId, ...input } = recipeGenerationRequestSchema.parse({
        prompt: RECIPE_BOOK_SEED_PROMPT,
      })
      let hasRecipes = false
      for (let batch = 0; batch < RECIPE_BOOK_SEED_BATCH_COUNT; batch += 1) {
        this.logger.info(`Génération du lot ${batch + 1}/${RECIPE_BOOK_SEED_BATCH_COUNT}`)
        const result = await generationUseCase.execute(input)
        if (!result.recipes.length) continue

        await recipeBookRepository.write(result.recipes)
        hasRecipes = true
      }

      if (!hasRecipes) {
        throw new Error('Aucune recette avec image n’a pu être générée.')
      }
    } finally {
      await db.manager.close('recipe_book', true)
    }

    this.logger.success('La bibliothèque a été générée. Redémarrez le service.')
  }
}
