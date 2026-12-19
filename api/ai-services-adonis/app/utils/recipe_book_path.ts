import type { ApplicationService } from '@adonisjs/core/types'
import env from '#start/env'

export function resolveRecipeBookPath(app: ApplicationService) {
  return app.makePath(env.get('RECIPE_BOOK_SQLITE_DB') || 'tmp/recipe_book.sqlite')
}
