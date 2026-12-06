import { cloneImageData, isSilent, param } from './pixels'

export function applyPosterize(
  source: ImageData,
  params: Record<string, number>,
): ImageData {
  const out = cloneImageData(source)
  const levels = Math.max(2, Math.min(8, Math.round(param(params, 'levels', 4))))
  const steps = levels - 1
  const { data } = out
  for (let i = 0; i < data.length; i += 4) {
    if (isSilent(source.data, i)) {
      data[i + 3] = 0
      continue
    }
    data[i] = Math.round((data[i] / 255) * steps) * (255 / steps)
    data[i + 1] = Math.round((data[i + 1] / 255) * steps) * (255 / steps)
    data[i + 2] = Math.round((data[i + 2] / 255) * steps) * (255 / steps)
    data[i + 3] = 255
  }
  return out
}
