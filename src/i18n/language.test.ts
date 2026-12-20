import { describe, expect, test } from 'vitest'
import { detectLanguage } from './language'

describe('detectLanguage', () => {
  test('French browsers start in French', () => {
    expect(detectLanguage('fr-CA', null)).toBe('fr')
  })
  test('English browsers start in English', () => {
    expect(detectLanguage('en-US', null)).toBe('en')
  })
  test('any other language falls back to English', () => {
    expect(detectLanguage('de', null)).toBe('en')
  })
  test('a saved choice wins over the browser', () => {
    expect(detectLanguage('fr', 'en')).toBe('en')
  })
  test('an invalid saved value is ignored', () => {
    expect(detectLanguage('fr', 'xx')).toBe('fr')
  })
})
