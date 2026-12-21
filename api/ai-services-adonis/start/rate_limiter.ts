import limiter from '@adonisjs/limiter/services/main'

export const recipeGenerationThrottle = limiter.define('recipe_generation', ({ request }) => {
  const userId = request.input('user_id')
  return limiter
    .allowRequests(5)
    .every('1 minute')
    .usingKey(userId === undefined ? 'internal' : `user:${userId}`)
})
