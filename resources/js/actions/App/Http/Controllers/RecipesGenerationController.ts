import {
  queryParams,
  type RouteQueryOptions,
  type RouteDefinition,
  type RouteFormDefinition,
  applyUrlDefaults,
} from './../../../../wayfinder';

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipes
 * @see app/Http/Controllers/RecipesGenerationController.php:31
 * @route '/recipes/generate'
 */
export const generateRecipes = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: generateRecipes.url(options),
  method: 'post',
});

generateRecipes.definition = {
  methods: ['post'],
  url: '/recipes/generate',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipes
 * @see app/Http/Controllers/RecipesGenerationController.php:31
 * @route '/recipes/generate'
 */
generateRecipes.url = (options?: RouteQueryOptions) => {
  return generateRecipes.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipes
 * @see app/Http/Controllers/RecipesGenerationController.php:31
 * @route '/recipes/generate'
 */
generateRecipes.post = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: generateRecipes.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipes
 * @see app/Http/Controllers/RecipesGenerationController.php:31
 * @route '/recipes/generate'
 */
const generateRecipesForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: generateRecipes.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipes
 * @see app/Http/Controllers/RecipesGenerationController.php:31
 * @route '/recipes/generate'
 */
generateRecipesForm.post = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: generateRecipes.url(options),
  method: 'post',
});

generateRecipes.form = generateRecipesForm;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipeImage
 * @see app/Http/Controllers/RecipesGenerationController.php:108
 * @route '/recipes/generate-image'
 */
export const generateRecipeImage = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: generateRecipeImage.url(options),
  method: 'post',
});

generateRecipeImage.definition = {
  methods: ['post'],
  url: '/recipes/generate-image',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipeImage
 * @see app/Http/Controllers/RecipesGenerationController.php:108
 * @route '/recipes/generate-image'
 */
generateRecipeImage.url = (options?: RouteQueryOptions) => {
  return generateRecipeImage.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipeImage
 * @see app/Http/Controllers/RecipesGenerationController.php:108
 * @route '/recipes/generate-image'
 */
generateRecipeImage.post = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: generateRecipeImage.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipeImage
 * @see app/Http/Controllers/RecipesGenerationController.php:108
 * @route '/recipes/generate-image'
 */
const generateRecipeImageForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: generateRecipeImage.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipeImage
 * @see app/Http/Controllers/RecipesGenerationController.php:108
 * @route '/recipes/generate-image'
 */
generateRecipeImageForm.post = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: generateRecipeImage.url(options),
  method: 'post',
});

generateRecipeImage.form = generateRecipeImageForm;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipePreview
 * @see app/Http/Controllers/RecipesGenerationController.php:89
 * @route '/recipes/generate-preview'
 */
export const generateRecipePreview = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: generateRecipePreview.url(options),
  method: 'post',
});

generateRecipePreview.definition = {
  methods: ['post'],
  url: '/recipes/generate-preview',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipePreview
 * @see app/Http/Controllers/RecipesGenerationController.php:89
 * @route '/recipes/generate-preview'
 */
generateRecipePreview.url = (options?: RouteQueryOptions) => {
  return generateRecipePreview.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipePreview
 * @see app/Http/Controllers/RecipesGenerationController.php:89
 * @route '/recipes/generate-preview'
 */
generateRecipePreview.post = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: generateRecipePreview.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipePreview
 * @see app/Http/Controllers/RecipesGenerationController.php:89
 * @route '/recipes/generate-preview'
 */
const generateRecipePreviewForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: generateRecipePreview.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateRecipePreview
 * @see app/Http/Controllers/RecipesGenerationController.php:89
 * @route '/recipes/generate-preview'
 */
generateRecipePreviewForm.post = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: generateRecipePreview.url(options),
  method: 'post',
});

generateRecipePreview.form = generateRecipePreviewForm;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::saveGeneratedRecipe
 * @see app/Http/Controllers/RecipesGenerationController.php:71
 * @route '/recipes/generated'
 */
export const saveGeneratedRecipe = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: saveGeneratedRecipe.url(options),
  method: 'post',
});

saveGeneratedRecipe.definition = {
  methods: ['post'],
  url: '/recipes/generated',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::saveGeneratedRecipe
 * @see app/Http/Controllers/RecipesGenerationController.php:71
 * @route '/recipes/generated'
 */
saveGeneratedRecipe.url = (options?: RouteQueryOptions) => {
  return saveGeneratedRecipe.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\RecipesGenerationController::saveGeneratedRecipe
 * @see app/Http/Controllers/RecipesGenerationController.php:71
 * @route '/recipes/generated'
 */
saveGeneratedRecipe.post = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: saveGeneratedRecipe.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::saveGeneratedRecipe
 * @see app/Http/Controllers/RecipesGenerationController.php:71
 * @route '/recipes/generated'
 */
const saveGeneratedRecipeForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: saveGeneratedRecipe.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::saveGeneratedRecipe
 * @see app/Http/Controllers/RecipesGenerationController.php:71
 * @route '/recipes/generated'
 */
saveGeneratedRecipeForm.post = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: saveGeneratedRecipe.url(options),
  method: 'post',
});

saveGeneratedRecipe.form = saveGeneratedRecipeForm;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::getGenerationStatus
 * @see app/Http/Controllers/RecipesGenerationController.php:58
 * @route '/recipes/generations/{recipesGenerationId}/status'
 */
export const getGenerationStatus = (
  args:
    | { recipesGenerationId: string | number }
    | [recipesGenerationId: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
  url: getGenerationStatus.url(args, options),
  method: 'get',
});

getGenerationStatus.definition = {
  methods: ['get', 'head'],
  url: '/recipes/generations/{recipesGenerationId}/status',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::getGenerationStatus
 * @see app/Http/Controllers/RecipesGenerationController.php:58
 * @route '/recipes/generations/{recipesGenerationId}/status'
 */
getGenerationStatus.url = (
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
    getGenerationStatus.definition.url
      .replace(
        '{recipesGenerationId}',
        parsedArgs.recipesGenerationId.toString(),
      )
      .replace(/\/+$/, '') + queryParams(options)
  );
};

/**
 * @see \App\Http\Controllers\RecipesGenerationController::getGenerationStatus
 * @see app/Http/Controllers/RecipesGenerationController.php:58
 * @route '/recipes/generations/{recipesGenerationId}/status'
 */
getGenerationStatus.get = (
  args:
    | { recipesGenerationId: string | number }
    | [recipesGenerationId: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
  url: getGenerationStatus.url(args, options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::getGenerationStatus
 * @see app/Http/Controllers/RecipesGenerationController.php:58
 * @route '/recipes/generations/{recipesGenerationId}/status'
 */
getGenerationStatus.head = (
  args:
    | { recipesGenerationId: string | number }
    | [recipesGenerationId: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
  url: getGenerationStatus.url(args, options),
  method: 'head',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::getGenerationStatus
 * @see app/Http/Controllers/RecipesGenerationController.php:58
 * @route '/recipes/generations/{recipesGenerationId}/status'
 */
const getGenerationStatusForm = (
  args:
    | { recipesGenerationId: string | number }
    | [recipesGenerationId: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: getGenerationStatus.url(args, options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::getGenerationStatus
 * @see app/Http/Controllers/RecipesGenerationController.php:58
 * @route '/recipes/generations/{recipesGenerationId}/status'
 */
getGenerationStatusForm.get = (
  args:
    | { recipesGenerationId: string | number }
    | [recipesGenerationId: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: getGenerationStatus.url(args, options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::getGenerationStatus
 * @see app/Http/Controllers/RecipesGenerationController.php:58
 * @route '/recipes/generations/{recipesGenerationId}/status'
 */
getGenerationStatusForm.head = (
  args:
    | { recipesGenerationId: string | number }
    | [recipesGenerationId: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: getGenerationStatus.url(args, {
    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
      _method: 'HEAD',
      ...(options?.query ?? options?.mergeQuery ?? {}),
    },
  }),
  method: 'get',
});

getGenerationStatus.form = getGenerationStatusForm;

const RecipesGenerationController = {
  generateRecipes,
  generateRecipeImage,
  generateRecipePreview,
  saveGeneratedRecipe,
  getGenerationStatus,
};

export default RecipesGenerationController;
