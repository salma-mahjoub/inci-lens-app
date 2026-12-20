import { expect, test } from 'vitest'
import { plural, text } from './dictionary'

test('FR and EN dictionaries have exactly the same keys', () => {
  expect(Object.keys(text.fr).sort()).toEqual(Object.keys(text.en).sort())
})

test('no text is empty', () => {
  for (const language of ['fr', 'en'] as const) {
    for (const value of Object.values(text[language])) expect(value.trim()).not.toBe('')
  }
})

test('plural picks the singular for one and the plural otherwise', () => {
  expect(plural('en', 1, 'countOne', 'countOther', {})).toBe('1 ingredient recognised')
  expect(plural('fr', 12, 'countOne', 'countOther', {})).toBe('12 ingrédients reconnus')
})
