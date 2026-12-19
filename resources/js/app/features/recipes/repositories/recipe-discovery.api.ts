import {
  recipeDiscoveryPageSchema,
  recipeDiscoveryJobStatusSchema,
} from '../schemas/recipe-discovery.schema';
import type {
  DiscoveredRecipe,
  RecipeDiscoveryFailure,
  RecipeDiscoveryCriteria,
} from '../types/recipe-discovery';
import recipes from '@/routes/recipes';
import generated from '@/routes/recipes/generated';
import generation from '@/routes/recipes/generation';
import { router } from '@inertiajs/react';

type VisitResult = { id: string } | { error: RecipeDiscoveryFailure };

function postDiscovery(
  url: string,
  payload: Parameters<typeof router.post>[1],
  field: 'discovery_job' | 'selected_recipe',
  options: {
    only: string[];
    reset?: string[];
    async?: boolean;
    preserveUrl?: boolean;
  },
  signal?: AbortSignal,
): Promise<VisitResult> {
  const generating = field === 'discovery_job';
  const failure: VisitResult = {
    error: { code: generating ? 'generation_failed' : 'save_failed' },
  };
  return new Promise<VisitResult>((resolve) => {
    let result: VisitResult = failure;
    let cancelVisit: (() => void) | undefined;
    router.post(url, payload, {
      ...options,
      preserveState: true,
      preserveScroll: true,
      onCancelToken: ({ cancel }) => {
        cancelVisit = cancel;
        if (signal?.aborted) cancel();
        else signal?.addEventListener('abort', cancel, { once: true });
      },
      onSuccess: ({ props }) => {
        const { data } = recipeDiscoveryPageSchema.safeParse(props);
        result = data?.discovery_error
          ? { error: { code: 'server_error', message: data.discovery_error } }
          : (data?.[field] ?? {
              error: {
                code: generating ? 'job_not_created' : 'save_not_confirmed',
              },
            });
      },
      onCancel: () => {
        result = {
          error: {
            code: generating ? 'generation_interrupted' : 'save_interrupted',
          },
        };
      },
      onFinish: () => {
        if (cancelVisit) signal?.removeEventListener('abort', cancelVisit);
        resolve(result);
      },
    });
  }).catch(() => failure);
}

function createJobPayload({ mealTimes, ...criteria }: RecipeDiscoveryCriteria) {
  return { ...criteria, meal_times: mealTimes };
}

export function requestRecipeDiscoveryJob(
  criteria: RecipeDiscoveryCriteria,
  signal: AbortSignal,
) {
  return postDiscovery(
    recipes.generate.url(),
    createJobPayload(criteria),
    'discovery_job',
    {
      async: true,
      preserveUrl: true,
      only: ['discovery_job', 'discovery_error'],
    },
    signal,
  );
}

function createRecipePayload(recipe: DiscoveredRecipe) {
  return { ...recipe, image: null };
}

export function saveDiscoveredRecipe(recipe: DiscoveredRecipe) {
  return postDiscovery(
    generated.store.url(),
    createRecipePayload(recipe),
    'selected_recipe',
    {
      only: ['recipes', 'selected_recipe', 'discovery_error'],
      reset: ['recipes'],
    },
  );
}

export async function fetchRecipeDiscoveryJobStatus(
  jobId: string,
  signal: AbortSignal,
) {
  try {
    const response = await fetch(generation.status.url(jobId), {
      headers: { Accept: 'application/json' },
      signal,
    });
    if (!response.ok) return null;
    return recipeDiscoveryJobStatusSchema.parse(await response.json());
  } catch {
    return null;
  }
}
