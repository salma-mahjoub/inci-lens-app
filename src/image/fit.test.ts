import { describe, expect, test } from 'vitest'
import { fitWithin } from './fit'

describe('fitWithin', () => {
  test('shrinks a landscape photo to the longest side', () => {
    expect(fitWithin(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 })
  })
  test('shrinks a portrait photo to the longest side', () => {
    expect(fitWithin(3000, 4000, 1600)).toEqual({ width: 1200, height: 1600 })
  })
  test('never enlarges a small photo', () => {
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 })
  })
  test('keeps at least one pixel on the short side', () => {
    const { width, height } = fitWithin(1601, 1, 1600)
    expect(width).toBe(1600)
    expect(height).toBeGreaterThanOrEqual(1)
  })
  test('gives whole numbers', () => {
    const { width, height } = fitWithin(4032, 3024, 1600)
    expect(Number.isInteger(width) && Number.isInteger(height)).toBe(true)
  })
})
