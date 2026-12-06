import { createImageData, isSilent, lumaAt, param } from './pixels'

const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
]

export function applyHalftone(
  source: ImageData,
  params: Record<string, number>,
): ImageData {
  const { width, height, data } = source
  const out = createImageData(width, height)
  const dst = out.data
  const dotSize = Math.max(1, param(params, 'dotSize', 6))
  const angle = (param(params, 'angle', 45) * Math.PI) / 180
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const cell = Math.max(1, dotSize)

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const p = (y * width + x) * 4
      if (isSilent(data, p)) {
        dst[p + 3] = 0
        continue
      }
      const rx = x * cos + y * sin
      const ry = -x * sin + y * cos
      const bx = Math.floor(((rx / cell) % 8 + 8) % 8)
      const by = Math.floor(((ry / cell) % 8 + 8) % 8)
      const threshold = ((BAYER[by][bx] + 0.5) / 64) * 255
      const yv = lumaAt(data, p)
      const ink = yv < threshold ? 255 : 0
      dst[p] = ink
      dst[p + 1] = ink
      dst[p + 2] = ink
      dst[p + 3] = 255
    }
  }
  return out
}
