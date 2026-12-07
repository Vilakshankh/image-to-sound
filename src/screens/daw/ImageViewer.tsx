import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui/button'
import { bitmapFromUrl } from '../../engine/bitmap'
import { renderPreview } from '../../engine/effects/preview'
import type { EffectId, FitMode, Layer } from '../../types'
import { ROLE_LABELS } from '../../mappings'
import { containAspect } from '../input/framing'
import { Playhead } from './Playhead'

export function ImageViewer({
  layer,
  imageUrl,
  fit,
  aspect,
  effectEnabled,
  effectId,
  params,
  ratio,
  bar,
  onSeekRatio,
  onEffectEnabled,
}: {
  layer: Layer
  imageUrl?: string
  fit: FitMode
  aspect: number
  effectEnabled: boolean
  effectId: EffectId
  params: Record<string, number>
  ratio: number
  bar: number
  onSeekRatio: (ratio: number) => void
  onEffectEnabled: (enabled: boolean) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef(0)
  const [frame, setFrame] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    const update = () => {
      setFrame(containAspect(box.clientWidth, box.clientHeight, aspect))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(box)
    return () => observer.disconnect()
  }, [aspect])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !imageUrl || !layer.imageId || frame.width <= 0) return
    let cancelled = false
    const draw = async () => {
      const bitmap = await bitmapFromUrl(layer.imageId!, imageUrl)
      if (cancelled || !canvasRef.current) return
      renderPreview(
        canvasRef.current,
        bitmap,
        fit,
        effectEnabled ? { id: effectId, params } : null,
        aspect,
      )
    }
    const schedule = () => {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = requestAnimationFrame(() => {
        void draw()
      })
    }
    schedule()
    const observer = new ResizeObserver(schedule)
    observer.observe(canvas)
    return () => {
      cancelled = true
      cancelAnimationFrame(frameRef.current)
      observer.disconnect()
    }
  }, [
    imageUrl,
    layer.imageId,
    fit,
    aspect,
    effectEnabled,
    effectId,
    params,
    frame.width,
    frame.height,
  ])

  return (
    <section
      aria-label="Image viewer"
      className="flex h-[460px] min-w-0 flex-[999_1_560px] flex-col overflow-hidden border border-line bg-surface"
    >
      <div className="flex h-12 items-center justify-between gap-3 border-b border-line px-4">
        <div>
          <strong className="font-medium">{ROLE_LABELS[layer.role]}</strong>
          {layer.fileName ? (
            <span className="text-muted"> · {layer.fileName}</span>
          ) : null}
        </div>
        <div className="flex items-center gap-2 text-[13px] text-muted">
          Effect
          <span className="inline-flex border border-line">
            <Button
              variant={effectEnabled ? 'solid' : 'ghost'}
              className="h-8 px-3"
              aria-pressed={effectEnabled}
              onClick={() => onEffectEnabled(true)}
            >
              On
            </Button>
            <Button
              variant={!effectEnabled ? 'solid' : 'ghost'}
              className="h-8 px-3"
              aria-pressed={!effectEnabled}
              onClick={() => onEffectEnabled(false)}
            >
              Off
            </Button>
          </span>
        </div>
      </div>
      <div
        ref={boxRef}
        className="relative mx-3.5 my-3.5 flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-raised"
      >
        <div
          className="relative overflow-hidden bg-black"
          data-aspect={aspect}
          style={{
            width: frame.width,
            height: frame.height,
          }}
          onClick={(event) => {
            const box = event.currentTarget.getBoundingClientRect()
            if (box.width === 0) return
            onSeekRatio((event.clientX - box.left) / box.width)
          }}
        >
          {imageUrl ? (
            <canvas
              ref={canvasRef}
              className="block h-full w-full"
              aria-label="Layer image preview"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted">
              No image on this layer
            </div>
          )}
          <Playhead ratio={ratio} bar={bar} withTag />
        </div>
      </div>
      <p className="px-4 pb-3 text-xs text-muted">
        White line: where the song is in this image. It moves with the timeline
        playhead.
      </p>
    </section>
  )
}
