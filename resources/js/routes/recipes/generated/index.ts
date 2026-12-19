import {
  queryParams,
  type RouteQueryOptions,
  type RouteDefinition,
  type RouteFormDefinition,
} from './../../../wayfinder';

/**
 * @see \App\Http\Controllers\RecipesGenerationController::store
 * @see app/Http/Controllers/RecipesGenerationController.php:71
 * @route '/recipes/generated'
 */
export const store = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: store.url(options),
  method: 'post',
});

store.definition = {
  methods: ['post'],
  url: '/recipes/generated',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::store
 * @see app/Http/Controllers/RecipesGenerationController.php:71
 * @route '/recipes/generated'
 */
store.url = (options?: RouteQueryOptions) => {
  return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\RecipesGenerationController::store
 * @see app/Http/Controllers/RecipesGenerationController.php:71
 * @route '/recipes/generated'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
  url: store.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::store
 * @see app/Http/Controllers/RecipesGenerationController.php:71
 * @route '/recipes/generated'
 */
const storeForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: store.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::store
 * @see app/Http/Controllers/RecipesGenerationController.php:71
 * @route '/recipes/generated'
 */
storeForm.post = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: store.url(options),
  method: 'post',
});

store.form = storeForm;

const generated = {
  store: Object.assign(store, store),
};

export default generated;
