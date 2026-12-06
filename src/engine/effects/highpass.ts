import { createImageData, isSilent, param } from './pixels'
import { applyBlur } from './blur'

export function applyHighpass(
  source: ImageData,
  params: Record<string, number>,
): ImageData {
  const radius = Math.max(1, param(params, 'radius', 3))
  const amount = param(params, 'amount', 50) / 50
  const blurred = applyBlur(source, { amount: Math.min(100, radius * 8), direction: 0 })
  const { width, height, data } = source
  const out = createImageData(width, height)
  const dst = out.data
  const blur = blurred.data
  for (let i = 0; i < data.length; i += 4) {
    if (isSilent(data, i)) {
      dst[i + 3] = 0
      continue
    }
    dst[i] = clamp(data[i] + (data[i] - blur[i]) * amount)
    dst[i + 1] = clamp(data[i + 1] + (data[i + 1] - blur[i + 1]) * amount)
    dst[i + 2] = clamp(data[i + 2] + (data[i + 2] - blur[i + 2]) * amount)
    dst[i + 3] = 255
  }
  return out
}

function clamp(value: number): number {
  return Math.max(0, Math.min(255, value))
}
