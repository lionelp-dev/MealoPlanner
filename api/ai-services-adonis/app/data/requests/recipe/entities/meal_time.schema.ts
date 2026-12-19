import z from 'zod'
import { MEAL_TIMES } from '../../../recipe_catalog.ts'

export const mealTimeSchema = z.enum(MEAL_TIMES.map(({ slug }) => slug))

export type MealTime = z.infer<typeof mealTimeSchema>
