import { cloneImageData, isSilent, lumaAt, param } from './pixels'

export function applyThreshold(
  source: ImageData,
  params: Record<string, number>,
): ImageData {
  const out = cloneImageData(source)
  const level = param(params, 'level', 50) / 100 * 255
  const invert = param(params, 'invert', 0) >= 0.5
  const { data } = out
  for (let i = 0; i < data.length; i += 4) {
    if (isSilent(source.data, i)) {
      data[i + 3] = 0
      continue
    }
    const y = lumaAt(source.data, i)
    const ink = invert ? y > level : y < level
    const v = ink ? 255 : 0
    data[i] = v
    data[i + 1] = v
    data[i + 2] = v
    data[i + 3] = 255
  }
  return out
}
