import { describe, expect, test, vi } from 'vitest'
import { ServiceError } from './errors'
import { sampleAnalysis } from './fixtures'
import { withPatience } from './patient'
import type { AnalysisService } from './types'

const photo = new Blob(['x'])

/** A fake clock: sleeping moves time forward, nothing really waits. */
function clock() {
  let time = 0
  return { now: () => time, sleep: vi.fn(async (ms: number) => void (time += ms)) }
}

const busy = (retryable: boolean) => new ServiceError('busy', 'busy', retryable)

function failingThenOk(failures: number, error: ServiceError) {
  let calls = 0
  const service: AnalysisService = {
    analyze: vi.fn(async () => {
      calls += 1
      if (calls <= failures) throw error
      return sampleAnalysis
    }),
  }
  return service
}

describe('withPatience', () => {
  test('retries a busy service and returns the answer when it frees up', async () => {
    const inner = failingThenOk(2, busy(true))
    const { now, sleep } = clock()
    const patient = withPatience(inner, { totalMs: 30_000, intervalMs: 5_000, now, sleep })
    await expect(patient.analyze(photo)).resolves.toEqual(sampleAnalysis)
    expect(inner.analyze).toHaveBeenCalledTimes(3)
    expect(sleep).toHaveBeenCalledTimes(2)
  })

  test('says the service is waking up while it waits', async () => {
    const inner = failingThenOk(1, busy(true))
    const onWaking = vi.fn()
    const { now, sleep } = clock()
    await withPatience(inner, { now, sleep }).analyze(photo, undefined, onWaking)
    expect(onWaking).toHaveBeenCalled()
  })

  test('gives up with the busy error once 30 seconds have passed', async () => {
    const inner = failingThenOk(99, busy(true))
    const { now, sleep } = clock()
    const patient = withPatience(inner, { totalMs: 30_000, intervalMs: 5_000, now, sleep })
    await expect(patient.analyze(photo)).rejects.toMatchObject({ kind: 'busy' })
    expect(now()).toBeLessThanOrEqual(30_000)
    expect(now()).toBeGreaterThanOrEqual(25_000)
  })

  test('does not wait for a busy error that waiting cannot fix', async () => {
    const inner = failingThenOk(99, busy(false))
    const { now, sleep } = clock()
    await expect(withPatience(inner, { now, sleep }).analyze(photo)).rejects.toMatchObject({
      kind: 'busy',
    })
    expect(inner.analyze).toHaveBeenCalledTimes(1)
  })

  test('does not retry other errors', async () => {
    const inner = failingThenOk(99, new ServiceError('offline'))
    const { now, sleep } = clock()
    await expect(withPatience(inner, { now, sleep }).analyze(photo)).rejects.toMatchObject({
      kind: 'offline',
    })
    expect(inner.analyze).toHaveBeenCalledTimes(1)
  })

  test('stops waiting when the analysis is cancelled', async () => {
    const inner = failingThenOk(99, busy(true))
    const controller = new AbortController()
    const { now } = clock()
    const sleep = vi.fn(async () => controller.abort())
    const patient = withPatience(inner, { now, sleep })
    await expect(patient.analyze(photo, controller.signal)).rejects.toBeDefined()
    expect(inner.analyze).toHaveBeenCalledTimes(1)
  })
})
