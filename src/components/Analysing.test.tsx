import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { text } from '../i18n/dictionary'
import Analysing from './Analysing'

describe('Analysing', () => {
  test('shows a progress bar and a scan line, both decorative', () => {
    const { container } = render(<Analysing language="en" photoUrl="blob:p" slow={false} />)
    expect(container.querySelector('.progress .progress-fill')).not.toBeNull()
    expect(container.querySelector('.scan')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('.progress')).toHaveAttribute('aria-hidden', 'true')
  })

  test('the announced status holds the title and the waking line, not the changing step', () => {
    render(<Analysing language="en" photoUrl="blob:p" slow={true} />)
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent(text.en.analysingTitle)
    expect(status).toHaveTextContent(text.en.waking)
    expect(status).not.toHaveTextContent(text.en.stepFind)
    expect(screen.getByText(new RegExp(text.en.stepFind))).toBeInTheDocument()
  })
})
