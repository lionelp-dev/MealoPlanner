import {
  queryParams,
  type RouteQueryOptions,
  type RouteDefinition,
  type RouteFormDefinition,
  applyUrlDefaults,
} from './../../../wayfinder';

/**
 * @see \App\Http\Controllers\RecipesGenerationController::status
 * @see app/Http/Controllers/RecipesGenerationController.php:58
 * @route '/recipes/generations/{recipesGenerationId}/status'
 */
export const status = (
  args:
    | { recipesGenerationId: string | number }
    | [recipesGenerationId: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
  url: status.url(args, options),
  method: 'get',
});

status.definition = {
  methods: ['get', 'head'],
  url: '/recipes/generations/{recipesGenerationId}/status',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::status
 * @see app/Http/Controllers/RecipesGenerationController.php:58
 * @route '/recipes/generations/{recipesGenerationId}/status'
 */
status.url = (
  args:
    | { recipesGenerationId: string | number }
    | [recipesGenerationId: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
) => {
  if (typeof args === 'string' || typeof args === 'number') {
    args = { recipesGenerationId: args };
  }

  if (Array.isArray(args)) {
    args = {
      recipesGenerationId: args[0],
    };
  }

  args = applyUrlDefaults(args);

  const parsedArgs = {
    recipesGenerationId: args.recipesGenerationId,
  };

  return (
    status.definition.url
      .replace(
        '{recipesGenerationId}',
        parsedArgs.recipesGenerationId.toString(),
      )
      .replace(/\/+$/, '') + queryParams(options)
  );
};

/**
 * @see \App\Http\Controllers\RecipesGenerationController::status
 * @see app/Http/Controllers/RecipesGenerationController.php:58
 * @route '/recipes/generations/{recipesGenerationId}/status'
 */
status.get = (
  args:
    | { recipesGenerationId: string | number }
    | [recipesGenerationId: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
  url: status.url(args, options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::status
 * @see app/Http/Controllers/RecipesGenerationController.php:58
 * @route '/recipes/generations/{recipesGenerationId}/status'
 */
status.head = (
  args:
    | { recipesGenerationId: string | number }
    | [recipesGenerationId: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
  url: status.url(args, options),
  method: 'head',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::status
 * @see app/Http/Controllers/RecipesGenerationController.php:58
 * @route '/recipes/generations/{recipesGenerationId}/status'
 */
const statusForm = (
  args:
    | { recipesGenerationId: string | number }
    | [recipesGenerationId: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: status.url(args, options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::status
 * @see app/Http/Controllers/RecipesGenerationController.php:58
 * @route '/recipes/generations/{recipesGenerationId}/status'
 */
statusForm.get = (
  args:
    | { recipesGenerationId: string | number }
    | [recipesGenerationId: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: status.url(args, options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::status
 * @see app/Http/Controllers/RecipesGenerationController.php:58
 * @route '/recipes/generations/{recipesGenerationId}/status'
 */
statusForm.head = (
  args:
    | { recipesGenerationId: string | number }
    | [recipesGenerationId: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: status.url(args, {
    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
      _method: 'HEAD',
      ...(options?.query ?? options?.mergeQuery ?? {}),
    },
  }),
  method: 'get',
});

status.form = statusForm;

const generation = {
  status: Object.assign(status, status),
};

export default generation;
