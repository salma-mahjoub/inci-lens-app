import { ServiceError } from './errors'
import type { AnalysisService } from './types'

interface Patience {
  totalMs?: number
  intervalMs?: number
  now?: () => number
  sleep?: (ms: number, signal?: AbortSignal) => Promise<void>
}

const realSleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })

/**
 * Waits and tries again while the service is busy for a passing reason (full queue, starting up),
 * and only gives the busy error after `totalMs` (30 s). A daily quota is not retried.
 */
export function withPatience(
  service: AnalysisService,
  { totalMs = 30_000, intervalMs = 5_000, now = Date.now, sleep = realSleep }: Patience = {},
): AnalysisService {
  return {
    async analyze(photo, signal, onWaking) {
      const started = now()
      for (;;) {
        try {
          return await service.analyze(photo, signal, onWaking)
        } catch (error) {
          const canWait =
            error instanceof ServiceError &&
            error.kind === 'busy' &&
            error.retryable &&
            !signal?.aborted &&
            now() - started + intervalMs < totalMs
          if (!canWait) throw error
          onWaking?.()
          await sleep(intervalMs, signal)
          signal?.throwIfAborted()
        }
      }
    },
  }
}
