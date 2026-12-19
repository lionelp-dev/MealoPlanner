import { mealTimeSchema } from './meal_time.schema.ts'
import z from 'zod'

export const mealTimeRequestSchema = z.object({
  id: z.number().int().positive(),
  slug: z.string().trim().pipe(mealTimeSchema),
})
