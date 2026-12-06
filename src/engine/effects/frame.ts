import type { FitMode } from '../../types'
import { drawingContext } from './pixels'

export function destRect(
  srcW: number,
  srcH: number,
  destW: number,
  destH: number,
  fit: FitMode,
): { dx: number; dy: number; dw: number; dh: number } {
  if (fit === 'stretch' || srcW <= 0 || srcH <= 0) {
    return { dx: 0, dy: 0, dw: destW, dh: destH }
  }
  const scale =
    fit === 'crop'
      ? Math.max(destW / srcW, destH / srcH)
      : Math.min(destW / srcW, destH / srcH)
  const dw = srcW * scale
  const dh = srcH * scale
  return { dx: (destW - dw) / 2, dy: (destH - dh) / 2, dw, dh }
}

export function frameBitmap(
  bitmap: ImageBitmap,
  width: number,
  height: number,
  fit: FitMode,
): ImageData {
  const { ctx } = drawingContext(width, height)
  ctx.clearRect(0, 0, width, height)
  const rect = destRect(bitmap.width, bitmap.height, width, height, fit)
  ctx.drawImage(bitmap, rect.dx, rect.dy, rect.dw, rect.dh)
  return ctx.getImageData(0, 0, width, height)
}
