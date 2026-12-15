import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '../../components/ui/button'
import { Playhead } from '../daw/Playhead'
import { aspectRatioValue, containAspect } from '../input/framing'
import type { ProjectSession } from '../play/useProjectSession'
import { FocusToggle } from '../play/FocusToggle'
import { FocusImage } from './FocusImage'
import { GRAPH_HEIGHT, MelodyGraph } from './MelodyGraph'
import { secondsToBeats } from './sounding'

export function FocusScreen({
  session,
  onFocusModeChange,
}: {
  session: ProjectSession
  onFocusModeChange: (on: boolean) => void
}) {
  const navigate = useNavigate()
  const hostRef = useRef<HTMLDivElement>(null)
  const [host, setHost] = useState({ width: 0, height: 0 })
  const { current, layer, imageUrl, studio, duration, id } = session
  const aspect = current
    ? aspectRatioValue(
        current.aspect,
        layer?.analysis
          ? { width: layer.analysis.width, height: layer.analysis.height }
          : undefined,
      )
    : session.aspect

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
      Math.max(0, host.height - GRAPH_HEIGHT),
      aspect,
    )
    if (image.width <= 0 || image.height <= 0) {
      return { width: 0, height: 0, imageHeight: 0 }
    }
    return {
      width: image.width,
      height: image.height + GRAPH_HEIGHT,
      imageHeight: image.height,
    }
  }, [host.width, host.height, aspect])

  const stop = studio.stop
  const leave = useCallback(() => {
    if (!id) return
    stop()
    navigate(`/projects/${id}/layers`)
  }, [id, navigate, stop])

  if (!current || !layer) return null

  const beats = secondsToBeats(studio.seconds, current.bpm)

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
        <div className="pointer-events-auto flex items-center gap-2">
          <FocusToggle on={true} onChange={onFocusModeChange} />
          <Button
            variant="solid"
            className="size-10 px-0"
            aria-label={studio.playing ? 'Pause' : 'Play'}
            onClick={studio.toggle}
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
            <MelodyGraph
              notes={layer.notes}
              bars={current.bars}
              beats={beats}
              width={stage.width}
            />
            <Playhead ratio={studio.ratio} bar={studio.bar} />
          </div>
        ) : null}
      </div>
    </div>
  )
}
