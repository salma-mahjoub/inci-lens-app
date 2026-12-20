import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { FADE_MS, hideSplash, MIN_SHOWN_MS, splashDelay } from './splash'

describe('splashDelay', () => {
  test('keeps the splash for the minimum time counted from the page start', () => {
    expect(splashDelay(300)).toBe(MIN_SHOWN_MS - 300)
  })
  test('adds no wait when loading already took longer', () => {
    expect(splashDelay(MIN_SHOWN_MS + 500)).toBe(0)
  })
  test('the minimum is long enough to read the name and short enough not to annoy', () => {
    expect(MIN_SHOWN_MS).toBeGreaterThanOrEqual(1200)
    expect(MIN_SHOWN_MS).toBeLessThanOrEqual(2000)
  })
})

describe('hideSplash', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    document.body.innerHTML = '<div id="splash" class="splash"></div>'
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  test('fades the splash out after the minimum time, then removes it', () => {
    hideSplash(document, 400)
    const splash = () => document.getElementById('splash')
    vi.advanceTimersByTime(MIN_SHOWN_MS - 400 - 1)
    expect(splash()).not.toHaveClass('hide')
    vi.advanceTimersByTime(2)
    expect(splash()).toHaveClass('hide')
    vi.advanceTimersByTime(FADE_MS)
    expect(splash()).toBeNull()
  })

  test('does nothing when there is no splash', () => {
    document.body.innerHTML = ''
    expect(() => hideSplash(document, 0)).not.toThrow()
  })
})
