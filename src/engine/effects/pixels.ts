export function cloneImageData(source: ImageData): ImageData {
  return new ImageData(
    new Uint8ClampedArray(source.data),
    source.width,
    source.height,
  )
}

export function createImageData(width: number, height: number): ImageData {
  return new ImageData(width, height)
}

export function lumaAt(data: Uint8ClampedArray, offset: number): number {
  return 0.2126 * data[offset] + 0.7152 * data[offset + 1] + 0.0722 * data[offset + 2]
}

export function isSilent(data: Uint8ClampedArray, offset: number): boolean {
  return data[offset + 3] < 8
}

export function copyPixel(
  src: Uint8ClampedArray,
  dst: Uint8ClampedArray,
  from: number,
  to: number,
): void {
  dst[to] = src[from]
  dst[to + 1] = src[from + 1]
  dst[to + 2] = src[from + 2]
  dst[to + 3] = src[from + 3]
}

export function param(params: Record<string, number>, key: string, fallback: number): number {
  const value = params[key]
  return Number.isFinite(value) ? value : fallback
}

export function drawingContext(
  width: number,
  height: number,
): { canvas: OffscreenCanvas | HTMLCanvasElement; ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D } {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height)
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) throw new Error('2D canvas unavailable')
    return { canvas, ctx }
  }
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('2D canvas unavailable')
  return { canvas, ctx }
}
