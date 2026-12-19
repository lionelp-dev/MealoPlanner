import { z } from 'zod';

const resourceSchema = z.object({ id: z.string().min(1) });

export const recipeDiscoveryPageSchema = z.object({
  discovery_error: z.string().nullish(),
  discovery_job: resourceSchema.nullish(),
  selected_recipe: resourceSchema.nullish(),
});

export const discoveredRecipeSchema = z.object({
  name: z.string(),
  description: z.string(),
  serving_size: z.number().int(),
  preparation_time: z.number().int(),
  cooking_time: z.number().int(),
  meal_times: z.array(z.object({ id: z.number().int(), slug: z.string() })),
  ingredients: z.array(
    z.object({
      name: z.string(),
      quantity: z.number(),
      unit: z.string(),
      category_id: z.number().int(),
    }),
  ),
  steps: z.array(
    z.object({ order: z.number().int(), description: z.string() }),
  ),
  tags: z.array(z.object({ name: z.string() })),
  image_data_url: z.string().min(1),
});

export const recipeDiscoveryPoolSchema = z.object({
  recipes: z.array(discoveredRecipeSchema),
});

export const recipeDiscoveryJobStatusSchema = z.discriminatedUnion('status', [
  z.object({ status: z.enum(['queued', 'processing']) }),
  z.object({
    status: z.literal('completed'),
    pool: recipeDiscoveryPoolSchema.optional(),
  }),
  z.object({ status: z.literal('failed'), error: z.string().optional() }),
]);
