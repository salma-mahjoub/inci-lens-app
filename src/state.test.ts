import { describe, expect, test } from 'vitest'
import { sampleAnalysis } from './service/fixtures'
import { reduce, type View } from './state'

const home: View = { name: 'home' }
const analysing: View = { name: 'analysing', photoUrl: 'blob:p', slow: false }

describe('reduce', () => {
  test('start goes from home to analysing', () => {
    expect(reduce(home, { type: 'start', photoUrl: 'blob:p' })).toEqual(analysing)
  })
  test('done with a found list goes to the result', () => {
    expect(reduce(analysing, { type: 'done', analysis: sampleAnalysis })).toEqual({
      name: 'result',
      photoUrl: 'blob:p',
      analysis: sampleAnalysis,
    })
  })
  test('done without a list goes to the no-list error', () => {
    const none = { ...sampleAnalysis, found: false }
    expect(reduce(analysing, { type: 'done', analysis: none })).toEqual({
      name: 'error',
      kind: 'noList',
    })
  })
  test('fail goes to the error of that kind', () => {
    expect(reduce(analysing, { type: 'fail', kind: 'busy' })).toEqual({
      name: 'error',
      kind: 'busy',
    })
  })
  test('reset goes back to home from anywhere', () => {
    expect(reduce({ name: 'error', kind: 'other' }, { type: 'reset' })).toEqual(home)
    expect(
      reduce({ name: 'result', photoUrl: 'x', analysis: sampleAnalysis }, { type: 'reset' }),
    ).toEqual(home)
  })
  test('slow only flips the flag while analysing', () => {
    expect(reduce(analysing, { type: 'slow' })).toEqual({ ...analysing, slow: true })
    expect(reduce(home, { type: 'slow' })).toEqual(home)
  })
  test('a late answer after leaving the analysis is ignored', () => {
    expect(reduce(home, { type: 'done', analysis: sampleAnalysis })).toEqual(home)
    expect(reduce(home, { type: 'fail', kind: 'other' })).toEqual(home)
  })
})
