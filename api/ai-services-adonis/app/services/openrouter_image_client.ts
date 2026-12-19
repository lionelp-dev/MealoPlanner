import openrouter from '#config/openrouter'

export class OpenRouterImageClient {
  get isConfigured(): boolean {
    return Boolean(openrouter.apiKey)
  }

  async generate(prompt: string, setStatus?: (status: number) => void): Promise<unknown> {
    const { apiKey, baseUrl, image } = openrouter
    const { timeoutMs, ...parameters } = image
    const signal = AbortSignal.timeout(timeoutMs)

    try {
      const response = await fetch(`${baseUrl}/images`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        signal,
        body: JSON.stringify({ ...parameters, prompt, n: 1 }),
      })
      setStatus?.(response.status)
      if (!response.ok) {
        throw new Error(`Recipe image generation failed with status ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      if (signal.aborted) {
        throw new Error(`Recipe image generation timed out after ${timeoutMs}ms`, { cause: error })
      }
      throw error
    }
  }
}
