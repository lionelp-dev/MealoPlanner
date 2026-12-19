import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

const RecipesBookController = () => import('#controllers/recipes_book_controller')
const RecipesGenerationController = () => import('#controllers/recipes_generation_controller')

router.get('/health', () => {
  return { status: 'ok' }
})

router
  .group(() => {
    router.get('/internal/ping', () => {
      return {
        status: 'ok',
        message: 'Authenticated request',
      }
    })
    router.post('/recipes/book', [RecipesBookController, 'index']).as('recipes.book')
    router
      .post('/recipes/generate', [RecipesGenerationController, 'generate'])
      .as('recipes.generate')
      .use(middleware.recipeGenerationRateLimit())
      .use(middleware.recipeGenerationBudget())
      .use(middleware.recipeGenerationConcurrency())
  })
  .use(middleware.serviceToken())
