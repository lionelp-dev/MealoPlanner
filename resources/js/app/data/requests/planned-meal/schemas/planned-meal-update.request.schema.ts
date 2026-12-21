import type { PlannedMealUpdateRequestData } from '@/types/generated';
import z from 'zod';

export const plannedMealUpdateRequestSchema = z.object({
  planned_date: z.iso.date(),
  meal_time_id: z.number().int().positive(),
  serving_size: z.number().int().min(1).max(255).optional(),
}) satisfies z.ZodType<PlannedMealUpdateRequestData>;
