import { resolveRecipeBookPath } from '../app/utils/recipe_book_path.ts'
import app from '@adonisjs/core/services/app'
import env from '#start/env'
import { defineConfig } from '@adonisjs/lucid'
import type { ConnectionConfig } from '@adonisjs/lucid/types/database'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

const recipeBookDatabasePath = resolveRecipeBookPath(app)
mkdirSync(dirname(recipeBookDatabasePath), { recursive: true })

function sqliteConnection(filename: string) {
  // Knex forwards this option to better-sqlite3. Only CLI commands populate the catalog.
  return { filename, options: { readonly: app.getEnvironment() === 'web' } }
}

function createApplicationConnection(): ConnectionConfig {
  if (env.get('NODE_ENV') === 'development') {
    const path = env.get('SQLITE_DB')
    return {
      client: 'better-sqlite3',
      connection: sqliteConnection(path ? app.makePath(path) : ''),
      useNullAsDefault: true,
    }
  }

  return {
    client: 'pg',
    connection: {
      host: env.get('DB_HOST'),
      port: env.get('DB_PORT', 5432),
      user: env.get('DB_USERNAME'),
      password: env.get('DB_PASSWORD')?.release(),
      database: env.get('DB_DATABASE'),
      ssl: env.get('DB_SSL')
        ? {
            rejectUnauthorized: env.get('DB_SSL_REJECT_UNAUTHORIZED', true),
          }
        : undefined,
    },
    pool: { min: 0, max: 5 },
  }
}

const dbConfig = defineConfig({
  connection: 'recipe_book',
  connections: {
    application: createApplicationConnection(),
    recipe_book: {
      client: 'better-sqlite3' as const,
      connection: sqliteConnection(recipeBookDatabasePath),
      useNullAsDefault: true,
      migrations: {
        naturalSort: true,
        paths: ['database/catalog_migrations'],
      },
      // The recipe book must not overwrite application model schemas.
      schemaGeneration: { enabled: false },
    },
  },
})

export default dbConfig
