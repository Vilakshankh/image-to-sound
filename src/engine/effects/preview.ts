import type { EffectId, FitMode } from '../../types'
import { applyEffect } from './apply'
import { frameBitmap } from './frame'
import { drawingContext } from './pixels'

const MAX_PREVIEW_WIDTH = 960

export function renderPreview(
  canvas: HTMLCanvasElement,
  bitmap: ImageBitmap,
  fit: FitMode,
  effect: { id: EffectId; params: Record<string, number> } | null,
  aspect?: number,
): void {
  const displayW = Math.max(1, canvas.clientWidth)
  const displayH = Math.max(1, canvas.clientHeight)
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = Math.round(displayW * dpr)
  canvas.height = Math.round(displayH * dpr)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, displayW, displayH)

  const ratio =
    aspect && aspect > 0 ? aspect : displayW / Math.max(1, displayH)
  const workW = Math.min(MAX_PREVIEW_WIDTH, displayW)
  const workH = Math.max(1, Math.round(workW / Math.max(0.25, ratio)))
  const framed = frameBitmap(bitmap, workW, workH, fit)
  const pixels = effect ? applyEffect(effect.id, framed, effect.params) : framed
  const { canvas: off, ctx: offCtx } = drawingContext(workW, workH)
  offCtx.putImageData(pixels, 0, 0)
  ctx.imageSmoothingEnabled = true
  ctx.drawImage(off, 0, 0, displayW, displayH)
}
