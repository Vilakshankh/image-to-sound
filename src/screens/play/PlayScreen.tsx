import { useCallback, useEffect } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router'
import { DawScreen } from '../daw/DawScreen'
import { FocusScreen } from '../focus/FocusScreen'
import { useProjectSession } from './useProjectSession'

export function StudioRedirect() {
  const { id } = useParams()
  if (!id) return <Navigate to="/" replace />
  return <Navigate to={`/projects/${id}?focus=off`} replace />
}

export function PlayScreen() {
  const [params, setParams] = useSearchParams()
  const session = useProjectSession()
  const focus = params.get('focus') !== 'off'

  const setFocus = useCallback(
    (on: boolean) => {
      const next = new URLSearchParams(params)
      if (on) next.delete('focus')
      else next.set('focus', 'off')
      setParams(next, { replace: true })
    },
    [params, setParams],
  )

  const togglePlay = session.studio.toggle
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (target?.isContentEditable) return
      if (target?.closest('[role="slider"]')) return
      if (event.code === 'Space') {
        event.preventDefault()
        togglePlay()
        return
      }
      if (event.key === 'Escape' && focus) {
        event.preventDefault()
        setFocus(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [togglePlay, focus, setFocus])

  if (session.missing) {
    return (
      <div className="min-h-dvh bg-page px-6 py-10 text-ink">Missing project.</div>
    )
  }

  if (!session.ready || !session.current || !session.layer) {
    return (
      <div className="min-h-dvh bg-page px-6 py-10 text-muted">
        {session.status === 'ready' && session.error
          ? session.error
          : 'Loading…'}
      </div>
    )
  }

  if (focus) {
    return <FocusScreen session={session} onFocusModeChange={setFocus} />
  }
  return <DawScreen session={session} onFocusModeChange={setFocus} />
}
