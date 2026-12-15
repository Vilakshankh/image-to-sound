import { useEffect, useRef } from 'react'
import { bitmapFromUrl } from '../../engine/bitmap'
import { renderPreview } from '../../engine/effects/preview'
import type { EffectId, FitMode, Layer } from '../../types'

export function FocusImage({
  layer,
  imageUrl,
  fit,
  aspect,
  width,
  height,
}: {
  layer: Layer
  imageUrl?: string
  fit: FitMode
  aspect: number
  width: number
  height: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !imageUrl || !layer.imageId || width <= 0 || height <= 0) {
      return
    }
    let cancelled = false
    const draw = async () => {
      const bitmap = await bitmapFromUrl(layer.imageId!, imageUrl)
      if (cancelled || !canvasRef.current) return
      renderPreview(
        canvasRef.current,
        bitmap,
        fit,
        layer.effectEnabled
          ? { id: layer.effect as EffectId, params: layer.params }
          : null,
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
    layer.effectEnabled,
    layer.effect,
    layer.params,
    fit,
    aspect,
    width,
    height,
  ])

  return (
    <div
      className="relative overflow-hidden bg-black"
      style={{ width, height }}
    >
      {imageUrl ? (
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          aria-label="Melody image"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-muted">
          No image
        </div>
      )}
    </div>
  )
}
