import env from '#start/env'
import { RECIPE_GENERATION_IMAGE_TIMEOUT_MS } from '../app/constants.ts'

export default {
  apiKey: env.get('OPENROUTER_API_KEY'),
  baseUrl: env.get('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1').replace(/\/+$/, ''),
  image: {
    model: env.get('OPENROUTER_IMAGE_MODEL', 'openai/gpt-image-2'),
    timeoutMs: RECIPE_GENERATION_IMAGE_TIMEOUT_MS,
    size: env.get('OPENROUTER_IMAGE_SIZE', '1024x640'),
    quality: env.get('OPENROUTER_IMAGE_QUALITY', 'low'),
    output_format: env.get('OPENROUTER_IMAGE_OUTPUT_FORMAT', 'jpeg'),
    output_compression: env.get('OPENROUTER_IMAGE_OUTPUT_COMPRESSION', 75),
  },
}
