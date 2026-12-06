import { createImageData, isSilent, param } from './pixels'

export function applyBlur(
  source: ImageData,
  params: Record<string, number>,
): ImageData {
  const amount = param(params, 'amount', 40)
  const direction = param(params, 'direction', 0)
  const radius = Math.max(0, Math.round((amount / 100) * 18))
  if (radius === 0) return new ImageData(new Uint8ClampedArray(source.data), source.width, source.height)
  return directionalBlur(source, radius, direction)
}

function directionalBlur(
  source: ImageData,
  radius: number,
  directionDeg: number,
): ImageData {
  const { width, height, data } = source
  const out = createImageData(width, height)
  const dst = out.data
  const rad = (directionDeg * Math.PI) / 180
  const ux = Math.cos(rad)
  const uy = Math.sin(rad)

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const p = (y * width + x) * 4
      if (isSilent(data, p)) {
        dst[p + 3] = 0
        continue
      }
      let r = 0
      let g = 0
      let b = 0
      let n = 0
      for (let s = -radius; s <= radius; s += 1) {
        const xx = Math.round(x + ux * s)
        const yy = Math.round(y + uy * s)
        if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue
        const q = (yy * width + xx) * 4
        if (isSilent(data, q)) continue
        r += data[q]
        g += data[q + 1]
        b += data[q + 2]
        n += 1
      }
      if (n === 0) n = 1
      dst[p] = r / n
      dst[p + 1] = g / n
      dst[p + 2] = b / n
      dst[p + 3] = 255
    }
  }
  return out
}
