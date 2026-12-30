import z from 'zod'

export const stepRequestSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "La description de l'étape ne peut pas être vide")
    .max(1000),
  order: z.number().min(0, "L'ordre doit être supérieur ou égal à 0"),
})
