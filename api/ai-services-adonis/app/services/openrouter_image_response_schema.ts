import z from 'zod'

export const openRouterImageResponseSchema = z.object({
  data: z
    .array(
      z.object({
        b64_json: z.string().min(1),
        media_type: z.string().startsWith('image/'),
      })
    )
    .min(1),
  usage: z.object({
    total_tokens: z.number(),
    cost: z.number(),
  }),
})

export type OpenRouterImageResponse = z.infer<typeof openRouterImageResponseSchema>
