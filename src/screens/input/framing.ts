import type { AspectId, FitMode } from '../../types'

export function aspectRatioValue(
  aspect: AspectId,
  firstNatural?: { width: number; height: number },
): number {
  switch (aspect) {
    case '4:3':
      return 4 / 3
    case '1:1':
      return 1
    case '3:1':
      return 3
    case 'match-first':
      if (firstNatural && firstNatural.height > 0) {
        return firstNatural.width / firstNatural.height
      }
      return 16 / 9
    default:
      return 16 / 9
  }
}

export function objectFitFor(fit: FitMode): 'cover' | 'contain' | 'fill' {
  if (fit === 'crop') return 'cover'
  if (fit === 'fit') return 'contain'
  return 'fill'
}

export function containAspect(
  boxW: number,
  boxH: number,
  aspect: number,
): { width: number; height: number } {
  if (boxW <= 0 || boxH <= 0 || aspect <= 0) return { width: 0, height: 0 }
  if (boxW / boxH > aspect) {
    return { width: boxH * aspect, height: boxH }
  }
  return { width: boxW, height: boxW / aspect }
}
