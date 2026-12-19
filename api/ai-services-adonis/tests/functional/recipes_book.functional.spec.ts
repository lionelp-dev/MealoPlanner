import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import env from '#start/env'
import { TEST_AI_SERVICE_TOKEN } from '../helpers/create_generation_request.js'

test.group('Catalogue de recettes', (group) => {
  group.setup(() => {
    const original = db.manager.get('recipe_book')!.config
    const token = env.get('AI_SERVICE_TOKEN')
    const key = env.get('OPENROUTER_API_KEY')
    env.set('AI_SERVICE_TOKEN', TEST_AI_SERVICE_TOKEN)
    env.set('OPENROUTER_API_KEY', undefined)
    db.manager.patch('recipe_book', {
      client: 'better-sqlite3',
      connection: { filename: app.makePath('tmp/recipe_book.sqlite') },
      useNullAsDefault: true,
    })
    return () => {
      db.manager.patch('recipe_book', original)
      env.set('AI_SERVICE_TOKEN', token)
      env.set('OPENROUTER_API_KEY', key)
    }
  })

  test('renvoie 503 quand le catalogue est insuffisant', async ({ client }) => {
    const connection = db.connection('recipe_book')
    await connection.rawQuery('CREATE TEMP TABLE recipes AS SELECT * FROM main.recipes WHERE 0')
    try {
      const result = await client
        .post('/recipes/book')
        .bearerToken(TEST_AI_SERVICE_TOKEN)
        .json({ count: 1 })
      result.assertStatus(503)
    } finally {
      await connection.rawQuery('DROP TABLE temp.recipes')
    }
  })
})
