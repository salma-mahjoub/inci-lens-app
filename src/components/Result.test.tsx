import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import { text } from '../i18n/dictionary'
import { sampleAnalysis } from '../service/fixtures'
import type { Analysis } from '../service/types'
import Result from './Result'

function show(analysis: Analysis, language: 'en' | 'fr' = 'en', onNewPhoto = () => {}) {
  return render(
    <Result analysis={analysis} photoUrl="blob:p" language={language} onNewPhoto={onNewPhoto} />,
  )
}

describe('Result', () => {
  test('shows one card per ingredient with the English roles', () => {
    show(sampleAnalysis)
    const cards = screen.getAllByRole('listitem').filter((li) => li.className === 'card')
    expect(cards).toHaveLength(3)
    expect(within(cards[0]).getByText('AQUA')).toBeInTheDocument()
    expect(within(cards[0]).getByText('dissolves other ingredients')).toBeInTheDocument()
    expect(within(cards[1]).getByText('makes the product foam')).toBeInTheDocument()
  })

  test('the same analysis shows the French roles in French', () => {
    show(sampleAnalysis, 'fr')
    expect(screen.getByText('dissout les autres ingrédients')).toBeInTheDocument()
    expect(screen.queryByText('dissolves other ingredients')).not.toBeInTheDocument()
  })

  test('counts the ingredients without a known function as recognised too', () => {
    show(sampleAnalysis)
    expect(screen.getByText('4 ingredients recognised')).toBeInTheDocument()
  })

  test('says so plainly when nothing was recognised, with no cards', () => {
    show({ ...sampleAnalysis, ingredients: [], no_function: [], unrecognised: 5 })
    expect(screen.getByText(text.en.noneRecognised)).toBeInTheDocument()
    expect(screen.queryByText('AQUA')).not.toBeInTheDocument()
  })

  test('lists ingredients without any function in one line, not as a card', () => {
    show(sampleAnalysis)
    const line = screen.getByText('No known function listed for: CAPRYLOYL GLYCERIN.')
    expect(line.closest('.card')).toBeNull()
  })

  test('notes unrecognised items without repeating them', () => {
    show({ ...sampleAnalysis, unrecognised: 3, text: 'ZZZ GARBLED' })
    expect(screen.getByText(text.en.unrecognisedNote)).toBeInTheDocument()
    expect(screen.getByText('ZZZ GARBLED').closest('details')).not.toHaveAttribute('open')
  })

  test('shows no unrecognised note when everything was recognised', () => {
    show({ ...sampleAnalysis, unrecognised: 0 })
    expect(screen.queryByText(text.en.unrecognisedNote)).not.toBeInTheDocument()
  })

  test('keeps the raw text inside a closed details', () => {
    const { container } = show(sampleAnalysis)
    const details = container.querySelector('details')!
    expect(details).not.toHaveAttribute('open')
    expect(within(details).getByText(sampleAnalysis.text)).toBeInTheDocument()
  })

  test('draws the box over the photo from the fractions', () => {
    const { container } = show({
      ...sampleAnalysis,
      box: { xmin: 0.2, ymin: 0.3, xmax: 0.7, ymax: 0.9 },
    })
    const box = container.querySelector('.list-box') as HTMLElement
    expect(box.style.left).toBe('20%')
    expect(box.style.top).toBe('30%')
    expect(box.style.width).toBe('50%')
    expect(box.style.height).toBe('60%')
  })

  test('draws no box when the service gave none', () => {
    const { container } = show({ ...sampleAnalysis, box: null })
    expect(container.querySelector('.list-box')).toBeNull()
  })

  test('shows the source, the limits and a New photo button', async () => {
    const onNewPhoto = vi.fn()
    show(sampleAnalysis, 'en', onNewPhoto)
    expect(screen.getByText(text.en.source)).toBeInTheDocument()
    expect(screen.getByText(text.en.limits)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: text.en.newPhoto }))
    expect(onNewPhoto).toHaveBeenCalledTimes(1)
  })
})
