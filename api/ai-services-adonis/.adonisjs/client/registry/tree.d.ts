/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  recipes: {
    book: typeof routes['recipes.book']
    generate: typeof routes['recipes.generate']
  }
}
