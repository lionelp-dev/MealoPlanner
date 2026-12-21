import {
  queryParams,
  type RouteQueryOptions,
  type RouteDefinition,
  type RouteFormDefinition,
  applyUrlDefaults,
} from './../../wayfinder';

/**
 * @see \App\Http\Controllers\PlannedMealController::index
 * @see app/Http/Controllers/PlannedMealController.php:48
 * @route '/meal-planning'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
  url: index.url(options),
  method: 'get',
});

index.definition = {
  methods: ['get', 'head'],
  url: '/meal-planning',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\PlannedMealController::index
 * @see app/Http/Controllers/PlannedMealController.php:48
 * @route '/meal-planning'
 */
index.url = (options?: RouteQueryOptions) => {
  return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\PlannedMealController::index
 * @see app/Http/Controllers/PlannedMealController.php:48
 * @route '/meal-planning'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
  url: index.url(options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\PlannedMealController::index
 * @see app/Http/Controllers/PlannedMealController.php:48
 * @route '/meal-planning'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
  url: index.url(options),
  method: 'head',
});

/**
 * @see \App\Http\Controllers\PlannedMealController::index
 * @see app/Http/Controllers/PlannedMealController.php:48
 * @route '/meal-planning'
 */
const indexForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
  action: index.url(options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\PlannedMealController::index
 * @see app/Http/Controllers/PlannedMealController.php:48
 * @route '/meal-planning'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
  action: index.url(options),
  method: 'get',
});

/**
 * @see \App\Http\Controllers\PlannedMealController::index
 * @see app/Http/Controllers/PlannedMealController.php:48
 * @route '/meal-planning'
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
 * @see \App\Http\Controllers\PlannedMealController::store
 * @see app/Http/Controllers/PlannedMealController.php:105
 * @route '/meal-planning'
 */
export const store = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: store.url(options),
  method: 'post',
});

store.definition = {
  methods: ['post'],
  url: '/meal-planning',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\PlannedMealController::store
 * @see app/Http/Controllers/PlannedMealController.php:105
 * @route '/meal-planning'
 */
store.url = (options?: RouteQueryOptions) => {
  return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\PlannedMealController::store
 * @see app/Http/Controllers/PlannedMealController.php:105
 * @route '/meal-planning'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
  url: store.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\PlannedMealController::store
 * @see app/Http/Controllers/PlannedMealController.php:105
 * @route '/meal-planning'
 */
const storeForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: store.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\PlannedMealController::store
 * @see app/Http/Controllers/PlannedMealController.php:105
 * @route '/meal-planning'
 */
storeForm.post = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: store.url(options),
  method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\PlannedMealController::update
 * @see app/Http/Controllers/PlannedMealController.php:131
 * @route '/meal-planning/{planned_meal}'
 */
export const update = (
  args:
    | { planned_meal: string | number }
    | [planned_meal: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteDefinition<'put'> => ({
  url: update.url(args, options),
  method: 'put',
});

update.definition = {
  methods: ['put', 'patch'],
  url: '/meal-planning/{planned_meal}',
} satisfies RouteDefinition<['put', 'patch']>;

/**
 * @see \App\Http\Controllers\PlannedMealController::update
 * @see app/Http/Controllers/PlannedMealController.php:131
 * @route '/meal-planning/{planned_meal}'
 */
update.url = (
  args:
    | { planned_meal: string | number }
    | [planned_meal: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
) => {
  if (typeof args === 'string' || typeof args === 'number') {
    args = { planned_meal: args };
  }

  if (Array.isArray(args)) {
    args = {
      planned_meal: args[0],
    };
  }

  args = applyUrlDefaults(args);

  const parsedArgs = {
    planned_meal: args.planned_meal,
  };

  return (
    update.definition.url
      .replace('{planned_meal}', parsedArgs.planned_meal.toString())
      .replace(/\/+$/, '') + queryParams(options)
  );
};

/**
 * @see \App\Http\Controllers\PlannedMealController::update
 * @see app/Http/Controllers/PlannedMealController.php:131
 * @route '/meal-planning/{planned_meal}'
 */
update.put = (
  args:
    | { planned_meal: string | number }
    | [planned_meal: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteDefinition<'put'> => ({
  url: update.url(args, options),
  method: 'put',
});

/**
 * @see \App\Http\Controllers\PlannedMealController::update
 * @see app/Http/Controllers/PlannedMealController.php:131
 * @route '/meal-planning/{planned_meal}'
 */
update.patch = (
  args:
    | { planned_meal: string | number }
    | [planned_meal: string | number]
    | string
    | number,
  options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
  url: update.url(args, options),
  method: 'patch',
});

/**
 * @see \App\Http\Controllers\PlannedMealController::update
 * @see app/Http/Controllers/PlannedMealController.php:131
 * @route '/meal-planning/{planned_meal}'
 */
const updateForm = (
  args:
    | { planned_meal: string | number }
    | [planned_meal: string | number]
    | string
    | number,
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
 * @see \App\Http\Controllers\PlannedMealController::update
 * @see app/Http/Controllers/PlannedMealController.php:131
 * @route '/meal-planning/{planned_meal}'
 */
updateForm.put = (
  args:
    | { planned_meal: string | number }
    | [planned_meal: string | number]
    | string
    | number,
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
 * @see \App\Http\Controllers\PlannedMealController::update
 * @see app/Http/Controllers/PlannedMealController.php:131
 * @route '/meal-planning/{planned_meal}'
 */
updateForm.patch = (
  args:
    | { planned_meal: string | number }
    | [planned_meal: string | number]
    | string
    | number,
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
 * @see \App\Http\Controllers\PlannedMealController::copy
 * @see app/Http/Controllers/PlannedMealController.php:120
 * @route '/meal-planning/copy'
 */
export const copy = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
  url: copy.url(options),
  method: 'post',
});

copy.definition = {
  methods: ['post'],
  url: '/meal-planning/copy',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\PlannedMealController::copy
 * @see app/Http/Controllers/PlannedMealController.php:120
 * @route '/meal-planning/copy'
 */
copy.url = (options?: RouteQueryOptions) => {
  return copy.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\PlannedMealController::copy
 * @see app/Http/Controllers/PlannedMealController.php:120
 * @route '/meal-planning/copy'
 */
copy.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
  url: copy.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\PlannedMealController::copy
 * @see app/Http/Controllers/PlannedMealController.php:120
 * @route '/meal-planning/copy'
 */
const copyForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: copy.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\PlannedMealController::copy
 * @see app/Http/Controllers/PlannedMealController.php:120
 * @route '/meal-planning/copy'
 */
copyForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
  action: copy.url(options),
  method: 'post',
});

copy.form = copyForm;

/**
 * @see \App\Http\Controllers\PlannedMealController::destroy
 * @see app/Http/Controllers/PlannedMealController.php:149
 * @route '/meal-planning'
 */
export const destroy = (
  options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
  url: destroy.url(options),
  method: 'delete',
});

destroy.definition = {
  methods: ['delete'],
  url: '/meal-planning',
} satisfies RouteDefinition<['delete']>;

/**
 * @see \App\Http\Controllers\PlannedMealController::destroy
 * @see app/Http/Controllers/PlannedMealController.php:149
 * @route '/meal-planning'
 */
destroy.url = (options?: RouteQueryOptions) => {
  return destroy.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\PlannedMealController::destroy
 * @see app/Http/Controllers/PlannedMealController.php:149
 * @route '/meal-planning'
 */
destroy.delete = (options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
  url: destroy.url(options),
  method: 'delete',
});

/**
 * @see \App\Http\Controllers\PlannedMealController::destroy
 * @see app/Http/Controllers/PlannedMealController.php:149
 * @route '/meal-planning'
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
 * @see \App\Http\Controllers\PlannedMealController::destroy
 * @see app/Http/Controllers/PlannedMealController.php:149
 * @route '/meal-planning'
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
 * @see \App\Http\Controllers\PlannedMealController::generate
 * @see app/Http/Controllers/PlannedMealController.php:168
 * @route '/meal-planning/generate'
 */
export const generate = (
  options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
  url: generate.url(options),
  method: 'post',
});

generate.definition = {
  methods: ['post'],
  url: '/meal-planning/generate',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\PlannedMealController::generate
 * @see app/Http/Controllers/PlannedMealController.php:168
 * @route '/meal-planning/generate'
 */
generate.url = (options?: RouteQueryOptions) => {
  return generate.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\PlannedMealController::generate
 * @see app/Http/Controllers/PlannedMealController.php:168
 * @route '/meal-planning/generate'
 */
generate.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
  url: generate.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\PlannedMealController::generate
 * @see app/Http/Controllers/PlannedMealController.php:168
 * @route '/meal-planning/generate'
 */
const generateForm = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: generate.url(options),
  method: 'post',
});

/**
 * @see \App\Http\Controllers\PlannedMealController::generate
 * @see app/Http/Controllers/PlannedMealController.php:168
 * @route '/meal-planning/generate'
 */
generateForm.post = (
  options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
  action: generate.url(options),
  method: 'post',
});

generate.form = generateForm;

const mealPlanning = {
  index: Object.assign(index, index),
  store: Object.assign(store, store),
  update: Object.assign(update, update),
  copy: Object.assign(copy, copy),
  destroy: Object.assign(destroy, destroy),
  generate: Object.assign(generate, generate),
};

export default mealPlanning;
