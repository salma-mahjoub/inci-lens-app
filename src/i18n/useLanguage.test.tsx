import { act, renderHook } from '@testing-library/react'
import { beforeEach, expect, test } from 'vitest'
import { STORAGE_KEY, useLanguage } from './language'

beforeEach(() => {
  localStorage.clear()
})

test('choosing a language saves it and sets the page language', () => {
  const { result } = renderHook(() => useLanguage())
  act(() => result.current.setLanguage('fr'))
  expect(result.current.language).toBe('fr')
  expect(localStorage.getItem(STORAGE_KEY)).toBe('fr')
  expect(document.documentElement.lang).toBe('fr')
})

test('a saved language is used at start', () => {
  localStorage.setItem(STORAGE_KEY, 'fr')
  const { result } = renderHook(() => useLanguage())
  expect(result.current.language).toBe('fr')
})
