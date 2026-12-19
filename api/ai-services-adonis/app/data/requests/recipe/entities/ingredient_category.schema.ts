import z from 'zod'
import { INGREDIENT_CATEGORIES } from '../../../recipe_catalog.ts'

const categoryIds = new Set<number>(INGREDIENT_CATEGORIES.map(({ id }) => id))

export const ingredientCategoryIdSchema = z
  .number()
  .int()
  .positive()
  .refine((id) => categoryIds.has(id), { message: "Catégorie d'ingrédient invalide" })
