import { ServiceError } from './errors'
import { sampleAnalysis } from './fixtures'
import type { Analysis, AnalysisService } from './types'

const NOT_FOUND: Analysis = {
  ...sampleAnalysis,
  found: false,
  score: 0,
  box: null,
  ingredients: [],
  no_function: [],
  unrecognised: 0,
  text: '',
}

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })

/**
 * A service that needs no network. `?mock=empty|busy|offline|error` in the address picks a
 * failure, for demos and tests.
 */
export function createMockService(delayMs = 4000, search = () => location.search): AnalysisService {
  return {
    async analyze(_photo, signal) {
      await wait(delayMs, signal)
      switch (new URLSearchParams(search()).get('mock')) {
        case 'empty':
          return NOT_FOUND
        case 'busy':
          throw new ServiceError('busy')
        case 'limit':
          throw new ServiceError('limit')
        case 'offline':
          throw new ServiceError('offline')
        case 'error':
          throw new ServiceError('other')
        default:
          return sampleAnalysis
      }
    },
  }
}
