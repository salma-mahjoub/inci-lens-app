import { Client, handle_file } from '@gradio/client'
import { ServiceError } from './errors'
import type { AnalysisService } from './types'
import { validateAnalysis } from './validate'

interface Connection {
  predict(endpoint: string, payload: unknown[]): Promise<{ data: unknown[] }>
}
interface ConnectOptions {
  /** Without it the client does not wait for a sleeping Space to wake up. */
  status_callback: (status: { status?: string }) => void
}
type Connect = (spaceId: string, options: ConnectOptions) => Promise<Connection>

const defaultConnect: Connect = (spaceId, options) =>
  Client.connect(spaceId, options as never) as unknown as Promise<Connection>

const FETCH_FAILURE = /failed to fetch|load failed|networkerror|network request failed/i

function messageOf(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message)
  }
  return String(error)
}

function toServiceError(error: unknown): ServiceError {
  if (error instanceof ServiceError) return error
  const message = messageOf(error)
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return new ServiceError('offline', message)
  }
  if (FETCH_FAILURE.test(message)) {
    return new ServiceError('offline', message)
  }
  if (/quota|gpu limit|runs limit/i.test(message)) return new ServiceError('busy', message, false)
  if (/queue is full|too many requests|could not resolve app config/i.test(message)) {
    return new ServiceError('busy', message, true)
  }
  return new ServiceError('other', message)
}

/** The analysis service backed by the `/analyze` endpoint of a Hugging Face Space. */
export function createSpaceService(
  spaceId: string,
  connect: Connect = defaultConnect,
): AnalysisService {
  return {
    async analyze(photo, signal, onWaking) {
      try {
        const app = await connect(spaceId, {
          status_callback: (space) => {
            if (space.status && space.status !== 'running') onWaking?.()
          },
        })
        const result = await app.predict('/analyze', [handle_file(photo)])
        signal?.throwIfAborted()
        if (!Array.isArray(result?.data) || result.data.length === 0) {
          throw new ServiceError('other', 'The service returned no data')
        }
        return validateAnalysis(result.data[0])
      } catch (error) {
        if (signal?.aborted) throw error
        throw toServiceError(error)
      }
    },
  }
}
