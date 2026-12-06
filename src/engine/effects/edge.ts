import { createImageData, isSilent, lumaAt, param } from './pixels'

export function applyEdge(
  source: ImageData,
  params: Record<string, number>,
): ImageData {
  const { width, height, data } = source
  const out = createImageData(width, height)
  const dst = out.data
  const cutoff = (100 - param(params, 'sensitivity', 62)) / 100 * 2.4
  const thickness = Math.max(1, Math.round(param(params, 'thickness', 2)))
  const mag = new Float32Array(width * height)

  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x
      const p = i * 4
      if (isSilent(data, p)) continue
      const gx =
        -lumaAt(data, p - (width + 1) * 4) +
        lumaAt(data, p - (width - 1) * 4) -
        2 * lumaAt(data, p - 4) +
        2 * lumaAt(data, p + 4) -
        lumaAt(data, p + (width - 1) * 4) +
        lumaAt(data, p + (width + 1) * 4)
      const gy =
        -lumaAt(data, p - (width + 1) * 4) -
        2 * lumaAt(data, p - width * 4) -
        lumaAt(data, p - (width - 1) * 4) +
        lumaAt(data, p + (width - 1) * 4) +
        2 * lumaAt(data, p + width * 4) +
        lumaAt(data, p + (width + 1) * 4)
      mag[i] = Math.hypot(gx, gy) / 255
    }
  }

  if (thickness > 1) {
    const dilated = new Float32Array(mag)
    const radius = thickness - 1
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        let peak = 0
        for (let dy = -radius; dy <= radius; dy += 1) {
          const yy = y + dy
          if (yy < 0 || yy >= height) continue
          const v = mag[yy * width + x]
          if (v > peak) peak = v
        }
        dilated[y * width + x] = peak
      }
    }
    mag.set(dilated)
  }

  for (let i = 0; i < mag.length; i += 1) {
    const p = i * 4
    if (isSilent(data, p)) {
      dst[p + 3] = 0
      continue
    }
    const v = mag[i] >= cutoff ? Math.min(255, mag[i] * 180) : 0
    dst[p] = v
    dst[p + 1] = v
    dst[p + 2] = v
    dst[p + 3] = 255
  }
  return out
}
