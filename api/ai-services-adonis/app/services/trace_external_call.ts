import { inject } from '@adonisjs/core'
import { Logger } from '@adonisjs/core/logger'

type ExternalCall<T> = {
  service: string
  operation: string
  execute: (setStatus: (status: number) => void) => Promise<T>
}

@inject()
export class TraceExternalCall {
  constructor(private readonly logger: Logger) {}

  async trace<T>({ service, operation, execute }: ExternalCall<T>): Promise<T> {
    const startedAt = performance.now()
    const details = { service, operation }

    let status: number | undefined

    try {
      const result = await execute((value) => {
        status = value
      })
      if (result instanceof Response) status = result.status
      const context = { ...details, status, durationMs: Math.round(performance.now() - startedAt) }

      if (status !== undefined && status >= 400) {
        this.logger.warn(context, 'External call completed')
      } else {
        this.logger.info(context, 'External call completed')
      }
      return result
    } catch (error) {
      this.logger.warn(
        {
          ...details,
          status,
          error: error instanceof Error ? error.name : 'Unknown error',
          durationMs: Math.round(performance.now() - startedAt),
        },
        'External call failed'
      )
      throw error
    }
  }
}
