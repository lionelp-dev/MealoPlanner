import {
  queryParams,
  type RouteQueryOptions,
  type RouteDefinition,
  type RouteFormDefinition,
  applyUrlDefaults,
} from './../../wayfinder';
import generated from './generated';
import generation from './generation';

/**
 * @see \App\Http\Controllers\RecipeController::index
 * @see app/Http/Controllers/RecipeController.php:44
 * @route '/recipes'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
  url: index.url(options),
  method: 'get',
});

index.definition = {
  methods: ['get', 'head'],
  url: '/recipes',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\RecipeController::index
 * @see app/Http/Controllers/RecipeController.php:44
 * @route '/recipes'
 */
index.url = (options?: RouteQueryOptions) => {
  return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\RecipeController::index
 * @see app/Http/Controllers/RecipeController.php:44
 * @route '/recipes'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
  url: index.url(options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipeController::index
 * @see app/Http/Controllers/RecipeController.php:44
 * @route '/recipes'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
  url: index.url(options),
  method: 'head',
});

/**
 * @see \App\Http\Controllers\RecipeController::index
 * @see app/Http/Controllers/RecipeController.php:44
 * @route '/recipes'
 */
const indexForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: index.url(options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipeController::index
 * @see app/Http/Controllers/RecipeController.php:44
 * @route '/recipes'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
  action: index.url(options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipeController::index
 * @see app/Http/Controllers/RecipeController.php:44
 * @route '/recipes'
 */
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
  action: index.url({
    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
      _method: 'HEAD',
      ...(options?.query ?? options?.mergeQuery ?? {}),
    },
  }),
  method: 'get',
});

index.form = indexForm;

/**
 * @see \App\Http\Controllers\RecipeController::create
 * @see app/Http/Controllers/RecipeController.php:85
 * @route '/recipes/create'
 */
export const create = (
  options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
  url: create.url(options),
  method: 'get',
});

create.definition = {
  methods: ['get', 'head'],
  url: '/recipes/create',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\RecipeController::create
 * @see app/Http/Controllers/RecipeController.php:85
 * @route '/recipes/create'
 */
create.url = (options?: RouteQueryOptions) => {
  return create.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\RecipeController::create
 * @see app/Http/Controllers/RecipeController.php:85
 * @route '/recipes/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
  url: create.url(options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipeController::create
 * @see app/Http/Controllers/RecipeController.php:85
 * @route '/recipes/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
  url: create.url(options),
  method: 'head',
});

/**
 * @see \App\Http\Controllers\RecipeController::create
 * @see app/Http/Controllers/RecipeController.php:85
 * @route '/recipes/create'
 */
const createForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: create.url(options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipeController::create
 * @see app/Http/Controllers/RecipeController.php:85
 * @route '/recipes/create'
 */
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
  action: create.url(options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipeController::create
 * @see app/Http/Controllers/RecipeController.php:85
 * @route '/recipes/create'
 */
createForm.head = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: create.url({
    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
      _method: 'HEAD',
      ...(options?.query ?? options?.mergeQuery ?? {}),
    },
  }),
  method: 'get',
});

create.form = createForm;

/**
 * @see \App\Http\Controllers\RecipeController::store
 * @see app/Http/Controllers/RecipeController.php:106
 * @route '/recipes'
 */
export const store = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: store.url(options),
  method: 'post',
});

store.definition = {
  methods: ['post'],
  url: '/recipes',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\RecipeController::store
 * @see app/Http/Controllers/RecipeController.php:106
 * @route '/recipes'
 */
store.url = (options?: RouteQueryOptions) => {
  return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\RecipeController::store
 * @see app/Http/Controllers/RecipeController.php:106
 * @route '/recipes'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
  url: store.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipeController::store
 * @see app/Http/Controllers/RecipeController.php:106
 * @route '/recipes'
 */
const storeForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: store.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipeController::store
 * @see app/Http/Controllers/RecipeController.php:106
 * @route '/recipes'
 */
storeForm.post = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: store.url(options),
  method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\RecipeController::edit
 * @see app/Http/Controllers/RecipeController.php:122
 * @route '/recipes/{recipe}/edit'
 */
export const edit = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
  url: edit.url(args, options),
  method: 'get',
});

edit.definition = {
  methods: ['get', 'head'],
  url: '/recipes/{recipe}/edit',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\RecipeController::edit
 * @see app/Http/Controllers/RecipeController.php:122
 * @route '/recipes/{recipe}/edit'
 */
edit.url = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
) => {
  if (typeof args === 'string' || typeof args === 'number') {
    args = { recipe: args };
  }

  if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
    args = { recipe: args.id };
  }

  if (Array.isArray(args)) {
    args = {
      recipe: args[0],
    };
  }

  args = applyUrlDefaults(args);

  const parsedArgs = {
    recipe: typeof args.recipe === 'object' ? args.recipe.id : args.recipe,
  };

  return (
    edit.definition.url
      .replace('{recipe}', parsedArgs.recipe.toString())
      .replace(/\/+$/, '') + queryParams(options)
  );
};

/**
 * @see \App\Http\Controllers\RecipeController::edit
 * @see app/Http/Controllers/RecipeController.php:122
 * @route '/recipes/{recipe}/edit'
 */
edit.get = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
  url: edit.url(args, options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipeController::edit
 * @see app/Http/Controllers/RecipeController.php:122
 * @route '/recipes/{recipe}/edit'
 */
edit.head = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
  url: edit.url(args, options),
  method: 'head',
});

/**
 * @see \App\Http\Controllers\RecipeController::edit
 * @see app/Http/Controllers/RecipeController.php:122
 * @route '/recipes/{recipe}/edit'
 */
const editForm = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: edit.url(args, options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipeController::edit
 * @see app/Http/Controllers/RecipeController.php:122
 * @route '/recipes/{recipe}/edit'
 */
editForm.get = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: edit.url(args, options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipeController::edit
 * @see app/Http/Controllers/RecipeController.php:122
 * @route '/recipes/{recipe}/edit'
 */
editForm.head = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: edit.url(args, {
    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
      _method: 'HEAD',
      ...(options?.query ?? options?.mergeQuery ?? {}),
    },
  }),
  method: 'get',
});

edit.form = editForm;

/**
 * @see \App\Http\Controllers\RecipeController::update
 * @see app/Http/Controllers/RecipeController.php:149
 * @route '/recipes/{recipe}'
 */
export const update = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteDefinition<'put'> => ({
  url: update.url(args, options),
  method: 'put',
});

update.definition = {
  methods: ['put', 'patch'],
  url: '/recipes/{recipe}',
} satisfies RouteDefinition<['put', 'patch']>;

/**
 * @see \App\Http\Controllers\RecipeController::update
 * @see app/Http/Controllers/RecipeController.php:149
 * @route '/recipes/{recipe}'
 */
update.url = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
) => {
  if (typeof args === 'string' || typeof args === 'number') {
    args = { recipe: args };
  }

  if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
    args = { recipe: args.id };
  }

  if (Array.isArray(args)) {
    args = {
      recipe: args[0],
    };
  }

  args = applyUrlDefaults(args);

  const parsedArgs = {
    recipe: typeof args.recipe === 'object' ? args.recipe.id : args.recipe,
  };

  return (
    update.definition.url
      .replace('{recipe}', parsedArgs.recipe.toString())
      .replace(/\/+$/, '') + queryParams(options)
  );
};

/**
 * @see \App\Http\Controllers\RecipeController::update
 * @see app/Http/Controllers/RecipeController.php:149
 * @route '/recipes/{recipe}'
 */
update.put = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteDefinition<'put'> => ({
  url: update.url(args, options),
  method: 'put',
});

/**
 * @see \App\Http\Controllers\RecipeController::update
 * @see app/Http/Controllers/RecipeController.php:149
 * @route '/recipes/{recipe}'
 */
update.patch = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
  url: update.url(args, options),
  method: 'patch',
});

/**
 * @see \App\Http\Controllers\RecipeController::update
 * @see app/Http/Controllers/RecipeController.php:149
 * @route '/recipes/{recipe}'
 */
const updateForm = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: update.url(args, {
    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
      _method: 'PUT',
      ...(options?.query ?? options?.mergeQuery ?? {}),
    },
  }),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipeController::update
 * @see app/Http/Controllers/RecipeController.php:149
 * @route '/recipes/{recipe}'
 */
updateForm.put = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: update.url(args, {
    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
      _method: 'PUT',
      ...(options?.query ?? options?.mergeQuery ?? {}),
    },
  }),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipeController::update
 * @see app/Http/Controllers/RecipeController.php:149
 * @route '/recipes/{recipe}'
 */
updateForm.patch = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: update.url(args, {
    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
      _method: 'PATCH',
      ...(options?.query ?? options?.mergeQuery ?? {}),
    },
  }),
  method: 'post',
});

update.form = updateForm;

/**
 * @see \App\Http\Controllers\RecipeController::destroy
 * @see app/Http/Controllers/RecipeController.php:169
 * @route '/recipes'
 */
export const destroy = (
  options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
  url: destroy.url(options),
  method: 'delete',
});

destroy.definition = {
  methods: ['delete'],
  url: '/recipes',
} satisfies RouteDefinition<['delete']>;

/**
 * @see \App\Http\Controllers\RecipeController::destroy
 * @see app/Http/Controllers/RecipeController.php:169
 * @route '/recipes'
 */
destroy.url = (options?: RouteQueryOptions) => {
  return destroy.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\RecipeController::destroy
 * @see app/Http/Controllers/RecipeController.php:169
 * @route '/recipes'
 */
destroy.delete = (options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
  url: destroy.url(options),
  method: 'delete',
});

/**
 * @see \App\Http\Controllers\RecipeController::destroy
 * @see app/Http/Controllers/RecipeController.php:169
 * @route '/recipes'
 */
const destroyForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: destroy.url({
    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
      _method: 'DELETE',
      ...(options?.query ?? options?.mergeQuery ?? {}),
    },
  }),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipeController::destroy
 * @see app/Http/Controllers/RecipeController.php:169
 * @route '/recipes'
 */
destroyForm.delete = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: destroy.url({
    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
      _method: 'DELETE',
      ...(options?.query ?? options?.mergeQuery ?? {}),
    },
  }),
  method: 'post',
});

destroy.form = destroyForm;

/**
 * @see \App\Http\Controllers\RecipeController::image
 * @see app/Http/Controllers/RecipeController.php:183
 * @route '/recipes/{recipe}/image'
 */
export const image = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
  url: image.url(args, options),
  method: 'get',
});

image.definition = {
  methods: ['get', 'head'],
  url: '/recipes/{recipe}/image',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\RecipeController::image
 * @see app/Http/Controllers/RecipeController.php:183
 * @route '/recipes/{recipe}/image'
 */
image.url = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
) => {
  if (typeof args === 'string' || typeof args === 'number') {
    args = { recipe: args };
  }

  if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
    args = { recipe: args.id };
  }

  if (Array.isArray(args)) {
    args = {
      recipe: args[0],
    };
  }

  args = applyUrlDefaults(args);

  const parsedArgs = {
    recipe: typeof args.recipe === 'object' ? args.recipe.id : args.recipe,
  };

  return (
    image.definition.url
      .replace('{recipe}', parsedArgs.recipe.toString())
      .replace(/\/+$/, '') + queryParams(options)
  );
};

/**
 * @see \App\Http\Controllers\RecipeController::image
 * @see app/Http/Controllers/RecipeController.php:183
 * @route '/recipes/{recipe}/image'
 */
image.get = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
  url: image.url(args, options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipeController::image
 * @see app/Http/Controllers/RecipeController.php:183
 * @route '/recipes/{recipe}/image'
 */
image.head = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
  url: image.url(args, options),
  method: 'head',
});

/**
 * @see \App\Http\Controllers\RecipeController::image
 * @see app/Http/Controllers/RecipeController.php:183
 * @route '/recipes/{recipe}/image'
 */
const imageForm = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: image.url(args, options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipeController::image
 * @see app/Http/Controllers/RecipeController.php:183
 * @route '/recipes/{recipe}/image'
 */
imageForm.get = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: image.url(args, options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\RecipeController::image
 * @see app/Http/Controllers/RecipeController.php:183
 * @route '/recipes/{recipe}/image'
 */
imageForm.head = (
  args:
    | { recipe: string | { id: string } }
    | [recipe: string | { id: string }]
    | string
    | { id: string },
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: image.url(args, {
    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
      _method: 'HEAD',
      ...(options?.query ?? options?.mergeQuery ?? {}),
    },
  }),
  method: 'get',
});

image.form = imageForm;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generate
 * @see app/Http/Controllers/RecipesGenerationController.php:31
 * @route '/recipes/generate'
 */
export const generate = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: generate.url(options),
  method: 'post',
});

generate.definition = {
  methods: ['post'],
  url: '/recipes/generate',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generate
 * @see app/Http/Controllers/RecipesGenerationController.php:31
 * @route '/recipes/generate'
 */
generate.url = (options?: RouteQueryOptions) => {
  return generate.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generate
 * @see app/Http/Controllers/RecipesGenerationController.php:31
 * @route '/recipes/generate'
 */
generate.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
  url: generate.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generate
 * @see app/Http/Controllers/RecipesGenerationController.php:31
 * @route '/recipes/generate'
 */
const generateForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: generate.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generate
 * @see app/Http/Controllers/RecipesGenerationController.php:31
 * @route '/recipes/generate'
 */
generateForm.post = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: generate.url(options),
  method: 'post',
});

generate.form = generateForm;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateImage
 * @see app/Http/Controllers/RecipesGenerationController.php:108
 * @route '/recipes/generate-image'
 */
export const generateImage = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: generateImage.url(options),
  method: 'post',
});

generateImage.definition = {
  methods: ['post'],
  url: '/recipes/generate-image',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateImage
 * @see app/Http/Controllers/RecipesGenerationController.php:108
 * @route '/recipes/generate-image'
 */
generateImage.url = (options?: RouteQueryOptions) => {
  return generateImage.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateImage
 * @see app/Http/Controllers/RecipesGenerationController.php:108
 * @route '/recipes/generate-image'
 */
generateImage.post = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: generateImage.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateImage
 * @see app/Http/Controllers/RecipesGenerationController.php:108
 * @route '/recipes/generate-image'
 */
const generateImageForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: generateImage.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generateImage
 * @see app/Http/Controllers/RecipesGenerationController.php:108
 * @route '/recipes/generate-image'
 */
generateImageForm.post = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: generateImage.url(options),
  method: 'post',
});

generateImage.form = generateImageForm;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generatePreview
 * @see app/Http/Controllers/RecipesGenerationController.php:89
 * @route '/recipes/generate-preview'
 */
export const generatePreview = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: generatePreview.url(options),
  method: 'post',
});

generatePreview.definition = {
  methods: ['post'],
  url: '/recipes/generate-preview',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generatePreview
 * @see app/Http/Controllers/RecipesGenerationController.php:89
 * @route '/recipes/generate-preview'
 */
generatePreview.url = (options?: RouteQueryOptions) => {
  return generatePreview.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generatePreview
 * @see app/Http/Controllers/RecipesGenerationController.php:89
 * @route '/recipes/generate-preview'
 */
generatePreview.post = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: generatePreview.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generatePreview
 * @see app/Http/Controllers/RecipesGenerationController.php:89
 * @route '/recipes/generate-preview'
 */
const generatePreviewForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: generatePreview.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\RecipesGenerationController::generatePreview
 * @see app/Http/Controllers/RecipesGenerationController.php:89
 * @route '/recipes/generate-preview'
 */
generatePreviewForm.post = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: generatePreview.url(options),
  method: 'post',
});

generatePreview.form = generatePreviewForm;

const recipes = {
  index: Object.assign(index, index),
  create: Object.assign(create, create),
  store: Object.assign(store, store),
  edit: Object.assign(edit, edit),
  update: Object.assign(update, update),
  destroy: Object.assign(destroy, destroy),
  image: Object.assign(image, image),
  generate: Object.assign(generate, generate),
  generateImage: Object.assign(generateImage, generateImage),
  generatePreview: Object.assign(generatePreview, generatePreview),
  generated: Object.assign(generated, generated),
  generation: Object.assign(generation, generation),
};

export default recipes;
