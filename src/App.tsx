import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import About from './components/About'
import Analysing from './components/Analysing'
import ErrorView from './components/ErrorView'
import Header from './components/Header'
import Home from './components/Home'
import Result from './components/Result'
import { useLanguage } from './i18n/language'
import { prepareImage } from './image/prepare'
import { getService, ServiceError, type AnalysisService } from './service'
import { reduce, type View } from './state'

const SLOW_AFTER_MS = 12_000

interface AppProps {
  service?: AnalysisService
  prepare?: (file: File) => Promise<Blob>
}

const HOME: View = { name: 'home' }

export default function App({ service, prepare = prepareImage }: AppProps) {
  const analysisService = useMemo(() => service ?? getService(), [service])
  const { language, setLanguage } = useLanguage()
  const [view, dispatch] = useReducer(reduce, HOME)
  const [aboutOpen, setAboutOpen] = useState(false)
  const running = useRef<AbortController | null>(null)

  // Every screen but home has one history entry, so Back (also the Android Back gesture of the
  // installed app) cancels the analysis or leaves the result, and returns to the home screen.
  useEffect(() => {
    const onPop = () => {
      running.current?.abort()
      dispatch({ type: 'reset' })
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // The photo preview lives as long as the analysis or the result that shows it.
  const photoUrl = 'photoUrl' in view ? view.photoUrl : null
  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl)
    }
  }, [photoUrl])

  const analyse = useCallback(
    async (file: File) => {
      running.current?.abort()
      const controller = new AbortController()
      running.current = controller
      window.history.pushState({ view: 'app' }, '')
      dispatch({ type: 'start', photoUrl: URL.createObjectURL(file) })
      const slowTimer = setTimeout(() => dispatch({ type: 'slow' }), SLOW_AFTER_MS)
      try {
        const analysis = await analysisService.analyze(await prepare(file), controller.signal, () =>
          dispatch({ type: 'slow' }),
        )
        if (controller.signal.aborted) return
        dispatch({ type: 'done', analysis })
      } catch (error) {
        if (controller.signal.aborted) return
        dispatch({ type: 'fail', kind: error instanceof ServiceError ? error.kind : 'other' })
      } finally {
        clearTimeout(slowTimer)
      }
    },
    [analysisService, prepare],
  )

  const backHome = useCallback(() => {
    running.current?.abort()
    if (window.history.state?.view === 'app') window.history.back()
    else dispatch({ type: 'reset' })
  }, [])

  return (
    <div className="app">
      <Header language={language} onLanguage={setLanguage} onAbout={() => setAboutOpen(true)} />
      <main>
        {view.name === 'home' && <Home language={language} onFile={analyse} />}
        {view.name === 'analysing' && (
          <Analysing language={language} photoUrl={view.photoUrl} slow={view.slow} />
        )}
        {view.name === 'result' && (
          <Result
            analysis={view.analysis}
            photoUrl={view.photoUrl}
            language={language}
            onNewPhoto={backHome}
          />
        )}
        {view.name === 'error' && (
          <ErrorView language={language} kind={view.kind} onRetry={backHome} />
        )}
      </main>
      {aboutOpen && <About language={language} onClose={() => setAboutOpen(false)} />}
    </div>
  )
}
