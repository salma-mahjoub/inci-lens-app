import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import App from './App'
import { text } from './i18n/dictionary'
import { STORAGE_KEY } from './i18n/language'
import { ServiceError } from './service/errors'
import { sampleAnalysis } from './service/fixtures'
import type { Analysis, AnalysisService } from './service/types'

const photo = new File(['x'], 'label.jpg', { type: 'image/jpeg' })
const prepare = async (file: Blob) => file

function serviceReturning(result: () => Promise<Analysis>): AnalysisService {
  return { analyze: vi.fn(result) }
}

function renderApp(service: AnalysisService) {
  return render(<App service={service} prepare={prepare} />)
}

async function choosePhoto() {
  const input = screen.getByTestId('file-gallery')
  await userEvent.upload(input, photo)
}

beforeEach(() => {
  localStorage.setItem(STORAGE_KEY, 'en')
  window.history.replaceState(null, '')
})
afterEach(() => {
  localStorage.clear()
  vi.useRealTimers()
})

describe('App', () => {
  test('shows the app name and the hair-product promise on the home screen', () => {
    renderApp(serviceReturning(async () => sampleAnalysis))
    expect(screen.getByText('inci-lens')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: text.en.homeTitle })).toBeInTheDocument()
  })

  test('choosing a file shows the analysing screen', async () => {
    renderApp(serviceReturning(() => new Promise(() => {})))
    await choosePhoto()
    expect(await screen.findByText(text.en.analysingTitle)).toBeInTheDocument()
  })

  test('a valid analysis shows the result', async () => {
    renderApp(serviceReturning(async () => sampleAnalysis))
    await choosePhoto()
    expect(await screen.findByText('4 ingredients recognised')).toBeInTheDocument()
  })

  test('a busy service shows the busy screen', async () => {
    renderApp(
      serviceReturning(async () => {
        throw new ServiceError('busy')
      }),
    )
    await choosePhoto()
    expect(await screen.findByText(text.en.errBusyTitle)).toBeInTheDocument()
  })

  test('the daily limit shows its own screen', async () => {
    renderApp(
      serviceReturning(async () => {
        throw new ServiceError('limit')
      }),
    )
    await choosePhoto()
    expect(await screen.findByText(text.en.errLimitTitle)).toBeInTheDocument()
    expect(screen.getByText(text.en.errLimitBody)).toBeInTheDocument()
  })

  test('an analysis without a list shows the no-list screen', async () => {
    renderApp(serviceReturning(async () => ({ ...sampleAnalysis, found: false })))
    await choosePhoto()
    expect(await screen.findByText(text.en.errNoListTitle)).toBeInTheDocument()
  })

  test('a photo that cannot be prepared shows the generic error', async () => {
    render(
      <App
        service={serviceReturning(async () => sampleAnalysis)}
        prepare={async () => {
          throw new ServiceError('other')
        }}
      />,
    )
    await choosePhoto()
    expect(await screen.findByText(text.en.errOtherTitle)).toBeInTheDocument()
  })

  test('after 12 seconds of waiting the service is said to be waking up', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    renderApp(serviceReturning(() => new Promise(() => {})))
    fireEvent.change(screen.getByTestId('file-gallery'), { target: { files: [photo] } })
    await screen.findByText(text.en.analysingTitle)
    expect(screen.queryByText(text.en.waking)).not.toBeInTheDocument()
    await act(async () => {
      vi.advanceTimersByTime(12_100)
    })
    expect(screen.getByText(text.en.waking)).toBeInTheDocument()
  })

  test('the language buttons switch the home screen between English and French', async () => {
    renderApp(serviceReturning(async () => sampleAnalysis))
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByRole('heading', { name: text.fr.homeTitle })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(screen.getByRole('heading', { name: text.en.homeTitle })).toBeInTheDocument()
  })

  test('the Back button from the result returns to the home screen', async () => {
    renderApp(serviceReturning(async () => sampleAnalysis))
    await choosePhoto()
    await screen.findByText('4 ingredients recognised')
    act(() => {
      window.history.back()
    })
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: text.en.homeTitle })).toBeInTheDocument(),
    )
  })

  test('switching language on the result keeps it and calls the service only once', async () => {
    const service = serviceReturning(async () => sampleAnalysis)
    renderApp(service)
    await choosePhoto()
    await screen.findByText('4 ingredients recognised')
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByText('4 ingrédients reconnus')).toBeInTheDocument()
    expect(service.analyze).toHaveBeenCalledTimes(1)
  })

  test('the New photo button returns to the home screen', async () => {
    renderApp(serviceReturning(async () => sampleAnalysis))
    await choosePhoto()
    await screen.findByText('4 ingredients recognised')
    await userEvent.click(screen.getByRole('button', { name: text.en.newPhoto }))
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: text.en.homeTitle })).toBeInTheDocument(),
    )
  })

  test('Try again on an error returns to the home screen', async () => {
    renderApp(
      serviceReturning(async () => {
        throw new ServiceError('other')
      }),
    )
    await choosePhoto()
    await userEvent.click(await screen.findByRole('button', { name: text.en.tryAgain }))
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: text.en.homeTitle })).toBeInTheDocument(),
    )
  })

  test('the result has one history entry: a single Back returns home with nothing left', async () => {
    renderApp(serviceReturning(async () => sampleAnalysis))
    await choosePhoto()
    await screen.findByText('4 ingredients recognised')
    expect(window.history.state).toEqual({ view: 'app' })
    act(() => {
      window.history.back()
    })
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: text.en.homeTitle })).toBeInTheDocument(),
    )
    expect(window.history.state).toBeNull()
  })

  test('an error screen has the same single history entry', async () => {
    renderApp(serviceReturning(async () => ({ ...sampleAnalysis, found: false })))
    await choosePhoto()
    await screen.findByText(text.en.errNoListTitle)
    expect(window.history.state).toEqual({ view: 'app' })
    act(() => {
      window.history.back()
    })
    await waitFor(() => expect(window.history.state).toBeNull())
  })

  test('Back during the analysis cancels it and returns to the home screen', async () => {
    let signal: AbortSignal | undefined
    const service: AnalysisService = {
      analyze: vi.fn((_blob, abort) => {
        signal = abort
        return new Promise<Analysis>(() => {})
      }),
    }
    renderApp(service)
    await choosePhoto()
    await screen.findByText(text.en.analysingTitle)
    act(() => {
      window.history.back()
    })
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: text.en.homeTitle })).toBeInTheDocument(),
    )
    expect(signal?.aborted).toBe(true)
  })

  test('the waking-up line appears as soon as the service says the Space is asleep', async () => {
    const service: AnalysisService = {
      analyze: vi.fn((_blob, _signal, onWaking) => {
        onWaking?.()
        return new Promise<Analysis>(() => {})
      }),
    }
    renderApp(service)
    await choosePhoto()
    expect(await screen.findByText(text.en.waking)).toBeInTheDocument()
  })
})
