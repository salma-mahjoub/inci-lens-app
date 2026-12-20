import { describe, expect, test, vi } from 'vitest'
import { ServiceError } from './errors'
import { sampleAnalysis } from './fixtures'
import { createSpaceService } from './spaceService'

const photo = new Blob(['x'], { type: 'image/jpeg' })

function serviceWith(predict: (endpoint: string, payload: unknown[]) => Promise<unknown>) {
  const connect = vi.fn(async () => ({ predict }))
  return { service: createSpaceService('someone/some-space', connect as never), connect }
}

async function kindOf(promise: Promise<unknown>) {
  try {
    await promise
  } catch (error) {
    return (error as ServiceError).kind
  }
  return 'no error'
}

describe('createSpaceService', () => {
  test('calls /analyze with the photo and returns the validated analysis', async () => {
    const predict = vi.fn(async () => ({ data: [sampleAnalysis] }))
    const { service, connect } = serviceWith(predict)

    const analysis = await service.analyze(photo)

    expect(connect).toHaveBeenCalledWith(
      'someone/some-space',
      expect.objectContaining({ status_callback: expect.any(Function) }),
    )
    expect(predict).toHaveBeenCalledTimes(1)
    const [endpoint, payload] = predict.mock.calls[0] as unknown as [string, unknown[]]
    expect(endpoint).toBe('/analyze')
    expect(payload).toHaveLength(1)
    expect(analysis).toEqual(sampleAnalysis)
  })

  test('a GPU quota error means the daily limit is reached', async () => {
    const { service } = serviceWith(async () => {
      throw new Error('ZeroGPU quota exceeded: Space app has reached its GPU limit')
    })
    expect(await kindOf(service.analyze(photo))).toBe('limit')
  })

  test('the anonymous ZeroGPU runs limit means the daily limit is reached', async () => {
    const { service } = serviceWith(async () => {
      throw new Error('You have exceeded your ZeroGPU runs limit. Authenticate with a token.')
    })
    expect(await kindOf(service.analyze(photo))).toBe('limit')
  })

  test('a daily quota error is not worth retrying, a full queue is', async () => {
    const quota = serviceWith(async () => {
      throw new Error('You have exceeded your ZeroGPU runs limit')
    })
    const queue = serviceWith(async () => {
      throw new Error('Could not resolve app config. (received status 503)')
    })
    const retryable = async (promise: Promise<unknown>) => {
      try {
        await promise
      } catch (error) {
        return (error as ServiceError).retryable
      }
    }
    expect(await retryable(quota.service.analyze(photo))).toBe(false)
    expect(await retryable(queue.service.analyze(photo))).toBe(true)
  })

  test('errors that are plain objects with a message are read too', async () => {
    const { service } = serviceWith(async () => {
      throw { type: 'status', message: 'You have exceeded your GPU quota' }
    })
    expect(await kindOf(service.analyze(photo))).toBe('limit')
  })

  test('a failed fetch means offline', async () => {
    const { service } = serviceWith(async () => {
      throw new TypeError('Failed to fetch')
    })
    expect(await kindOf(service.analyze(photo))).toBe('offline')
  })

  test('no connection at all means offline', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    const { service } = serviceWith(async () => {
      throw new Error('whatever')
    })
    expect(await kindOf(service.analyze(photo))).toBe('offline')
    vi.restoreAllMocks()
  })

  test('a Space that cannot be reached yet is busy, not an unknown error', async () => {
    const { service } = serviceWith(async () => {
      throw new Error('Could not resolve app config. (received status 503)')
    })
    expect(await kindOf(service.analyze(photo))).toBe('busy')
  })

  test('Safari-style fetch failures are offline', async () => {
    const { service } = serviceWith(async () => {
      throw new TypeError('Load failed')
    })
    expect(await kindOf(service.analyze(photo))).toBe('offline')
  })

  test('a programming TypeError is not reported as offline', async () => {
    const { service } = serviceWith(async () => {
      throw new TypeError("Cannot read properties of undefined (reading 'x')")
    })
    expect(await kindOf(service.analyze(photo))).toBe('other')
  })

  test('a sleeping Space tells the caller it is waking up', async () => {
    const onWaking = vi.fn()
    const connect = vi.fn(
      async (_id: string, options: { status_callback: (s: unknown) => void }) => {
        options.status_callback({ status: 'sleeping' })
        return { predict: async () => ({ data: [sampleAnalysis] }) }
      },
    )
    const service = createSpaceService('a/b', connect as never)
    await service.analyze(photo, undefined, onWaking)
    expect(onWaking).toHaveBeenCalledTimes(1)
  })

  test('a running Space does not say it is waking up', async () => {
    const onWaking = vi.fn()
    const connect = vi.fn(
      async (_id: string, options: { status_callback: (s: unknown) => void }) => {
        options.status_callback({ status: 'running' })
        return { predict: async () => ({ data: [sampleAnalysis] }) }
      },
    )
    await createSpaceService('a/b', connect as never).analyze(photo, undefined, onWaking)
    expect(onWaking).not.toHaveBeenCalled()
  })

  test('any other error is other', async () => {
    const { service } = serviceWith(async () => {
      throw new Error('boom')
    })
    expect(await kindOf(service.analyze(photo))).toBe('other')
  })

  test('a malformed answer is other', async () => {
    const { service } = serviceWith(async () => ({ data: [{ hello: 'world' }] }))
    expect(await kindOf(service.analyze(photo))).toBe('other')
  })

  test('an answer without data is other', async () => {
    const { service } = serviceWith(async () => ({ data: [] }))
    expect(await kindOf(service.analyze(photo))).toBe('other')
  })
})
