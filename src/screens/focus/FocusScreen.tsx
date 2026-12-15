import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Button } from '../../components/ui/button'
import { Playhead } from '../daw/Playhead'
import { useRemapNotes } from '../daw/useRemapNotes'
import { useStudio } from '../daw/useStudio'
import { aspectRatioValue, containAspect } from '../input/framing'
import { songDurationSeconds } from '../../lib/time'
import { useProjectStore } from '../../state/project-store'
import { hasMelody } from '../../types'
import { FocusImage } from './FocusImage'
import { PIANO_HEIGHT, Piano } from './Piano'
import { secondsToBeats, soundingMidis } from './sounding'

export function FocusScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const current = useProjectStore((state) => state.current)
  const status = useProjectStore((state) => state.status)
  const error = useProjectStore((state) => state.error)
  const imageUrls = useProjectStore((state) => state.imageUrls)
  const { remapAll } = useRemapNotes()
  const hostRef = useRef<HTMLDivElement>(null)
  const [host, setHost] = useState({ width: 0, height: 0 })

  useEffect(() => {
    if (!id) return
    void (async () => {
      const store = useProjectStore.getState()
      const project = await store.loadProject(id)
      if (!project) {
        navigate('/', { replace: true })
        return
      }
      if (!hasMelody(project)) {
        navigate(`/projects/${id}/layers`, { replace: true })
        return
      }
      store.selectRole('melody')
      void store.analyzeMissing()
    })()
  }, [id, navigate])

  const layer = current?.layers.melody ?? null
  const tracks = useMemo(
    () => (layer && layer.imageId ? [layer] : []),
    [layer],
  )
  const duration = current ? songDurationSeconds(current.bars, current.bpm) : 0
  const studio = useStudio(
    tracks,
    current?.bpm ?? 96,
    current?.bars ?? 16,
    duration,
  )
  const aspect = current
    ? aspectRatioValue(
        current.aspect,
        layer?.analysis
          ? { width: layer.analysis.width, height: layer.analysis.height }
          : undefined,
      )
    : 16 / 9
  const imageUrl = layer?.imageId ? imageUrls[layer.imageId] : undefined
  const mapKey = current
    ? [
        current.id,
        current.bars,
        current.fit,
        current.aspect,
        current.key.tonic,
        current.key.mode,
        layer?.imageId ?? '',
        layer?.analysis ? '1' : '0',
        layer?.instrument ?? '',
        layer?.effect ?? '',
      ].join(':')
    : ''

  useEffect(() => {
    if (!mapKey) return
    void remapAll()
  }, [mapKey, remapAll])

  useEffect(() => {
    const box = hostRef.current
    if (!box) return
    const update = () => {
      setHost({ width: box.clientWidth, height: box.clientHeight })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  const stage = useMemo(() => {
    const image = containAspect(
      host.width,
      Math.max(0, host.height - PIANO_HEIGHT),
      aspect,
    )
    if (image.width <= 0 || image.height <= 0) {
      return { width: 0, height: 0, imageHeight: 0 }
    }
    return {
      width: image.width,
      height: image.height + PIANO_HEIGHT,
      imageHeight: image.height,
    }
  }, [host.width, host.height, aspect])

  const togglePlay = studio.toggle
  const stop = studio.stop
  const leave = useCallback(() => {
    if (!id) return
    stop()
    navigate(`/projects/${id}/layers`)
  }, [id, navigate, stop])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (target?.isContentEditable) return
      if (event.code === 'Space') {
        event.preventDefault()
        togglePlay()
        return
      }
      if (event.key === 'Escape') {
        event.preventDefault()
        leave()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [togglePlay, leave])

  if (!id) {
    return (
      <div className="min-h-dvh bg-black px-6 py-10 text-ink">Missing project.</div>
    )
  }

  if (!current || current.id !== id || !layer?.imageId) {
    return (
      <div className="min-h-dvh bg-black px-6 py-10 text-muted">
        {status === 'ready' && error ? error : 'Loading focus…'}
      </div>
    )
  }

  const beats = secondsToBeats(studio.seconds, current.bpm)
  const lit = soundingMidis(layer.notes, beats)

  return (
    <div
      className="relative flex min-h-dvh flex-col bg-black text-ink"
      data-screen="focus"
      data-transport={studio.playing ? 'started' : 'stopped'}
      data-playhead-ratio={studio.ratio.toFixed(4)}
    >
      <h1 className="sr-only">Focus</h1>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between p-4">
        <Button
          variant="ghost"
          className="pointer-events-auto size-10 px-0 text-lg text-white"
          aria-label="Leave focus"
          onClick={leave}
        >
          ✕
        </Button>
        <Button
          variant="solid"
          className="pointer-events-auto size-10 px-0"
          aria-label={studio.playing ? 'Pause' : 'Play'}
          onClick={togglePlay}
        >
          {studio.playing ? (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <rect x="1" y="0" width="4" height="12" fill="currentColor" />
              <rect x="7" y="0" width="4" height="12" fill="currentColor" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M3 1l10 6-10 6z" fill="currentColor" />
            </svg>
          )}
        </Button>
      </div>

      <div ref={hostRef} className="flex min-h-0 flex-1 items-center justify-center p-6">
        {stage.width > 0 ? (
          <div
            className="relative"
            data-focus-stage=""
            style={{ width: stage.width, height: stage.height }}
            onClick={(event) => {
              const box = event.currentTarget.getBoundingClientRect()
              if (box.width === 0 || duration <= 0) return
              studio.seek(((event.clientX - box.left) / box.width) * duration)
            }}
          >
            <FocusImage
              layer={layer}
              imageUrl={imageUrl}
              fit={current.fit}
              aspect={aspect}
              width={stage.width}
              height={stage.imageHeight}
            />
            <Piano
              notes={layer.notes}
              bars={current.bars}
              lit={lit}
              width={stage.width}
            />
            <Playhead ratio={studio.ratio} bar={studio.bar} />
          </div>
        ) : null}
      </div>
    </div>
  )
}
