import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import App from './App'
import About from './components/About'
import Analysing from './components/Analysing'
import ErrorView from './components/ErrorView'
import Result from './components/Result'
import { text, type Language } from './i18n/dictionary'
import { STORAGE_KEY } from './i18n/language'
import { sampleAnalysis } from './service/fixtures'
import type { ErrorKind } from './state'

const LANGUAGES: Language[] = ['en', 'fr']
const ERRORS: ErrorKind[] = ['noList', 'busy', 'limit', 'offline', 'other']

const inMain = (node: React.ReactNode) => <main>{node}</main>

describe.each(LANGUAGES)('accessibility (%s)', (language) => {
  beforeEach(() => {
    localStorage.setItem(STORAGE_KEY, language)
  })

  test('home screen has no violations', async () => {
    const { container } = render(<App />)
    expect(await axe(container)).toHaveNoViolations()
  })

  test('analysing screen has no violations', async () => {
    const { container } = render(
      inMain(<Analysing language={language} photoUrl="blob:p" slow={true} />),
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  test('result screen has no violations', async () => {
    const { container } = render(
      inMain(
        <Result
          analysis={sampleAnalysis}
          photoUrl="blob:p"
          language={language}
          onNewPhoto={() => {}}
        />,
      ),
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  test.each(ERRORS)('%s error screen has no violations', async (kind) => {
    const { container } = render(
      inMain(<ErrorView language={language} kind={kind} onRetry={() => {}} />),
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  test('the About dialog has no violations', async () => {
    const { container } = render(<About language={language} onClose={() => {}} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('keyboard and screen readers', () => {
  beforeEach(() => {
    localStorage.setItem(STORAGE_KEY, 'en')
  })

  test('the file inputs are opened by their visible buttons, from the keyboard', async () => {
    render(<App />)
    const click = vi.spyOn(HTMLInputElement.prototype, 'click')
    await userEvent.tab() // FR
    await userEvent.tab() // EN
    await userEvent.tab() // About
    await userEvent.tab() // Take a photo
    expect(screen.getByRole('button', { name: text.en.takePhoto })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(click).toHaveBeenCalledTimes(1)
    click.mockRestore()
  })

  test('the About dialog takes focus, closes with Escape and gives focus back', async () => {
    render(<App />)
    const opener = screen.getByRole('button', { name: text.en.about })
    await userEvent.click(opener)
    expect(screen.getByRole('dialog', { name: text.en.about })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: text.en.close })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })

  test('the analysing screen is announced politely', () => {
    render(inMain(<Analysing language="en" photoUrl="blob:p" slow={false} />))
    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(status).toHaveTextContent(text.en.analysingTitle)
  })

  test('the language switch says which language is on', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Français' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })
})
