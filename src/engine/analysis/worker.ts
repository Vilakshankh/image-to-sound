import { scoreFit, type AnalysisMetrics } from './fit'
import type { AnalyzeRequest, AnalyzeResponse } from './messages'

const MAX_WIDTH = 512

self.addEventListener('message', (event: MessageEvent<AnalyzeRequest>) => {
  const { requestId, role, bitmap } = event.data
  try {
    const { data, width, height } = downscale(bitmap)
    bitmap.close()
    const metrics = computeMetrics(data, width, height)
    const analysis = scoreFit(role, metrics)
    const response: AnalyzeResponse = { requestId, analysis }
    self.postMessage(response)
  } catch (error) {
    const response: AnalyzeResponse = {
      requestId,
      error: error instanceof Error ? error.message : 'Analysis failed',
    }
    self.postMessage(response)
  }
})

function downscale(bitmap: ImageBitmap): {
  data: Uint8ClampedArray
  width: number
  height: number
} {
  const scale = Math.min(1, MAX_WIDTH / Math.max(1, bitmap.width))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = new OffscreenCanvas(width, height)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('OffscreenCanvas 2D unavailable')
  context.drawImage(bitmap, 0, 0, width, height)
  const image = context.getImageData(0, 0, width, height)
  return { data: image.data, width, height }
}

function lumaAt(data: Uint8ClampedArray, index: number): number {
  const r = data[index] / 255
  const g = data[index + 1] / 255
  const b = data[index + 2] / 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function computeMetrics(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): AnalysisMetrics {
  const count = width * height
  const luma = new Float64Array(count)
  let sum = 0
  let sumSq = 0
  let coolW = 0
  let coolAcc = 0
  let hueX = 0
  let hueY = 0
  const colors = new Set<number>()

  for (let i = 0; i < count; i += 1) {
    const p = i * 4
    const y = lumaAt(data, p)
    luma[i] = y
    sum += y
    sumSq += y * y
    const r = data[p] / 255
    const g = data[p + 1] / 255
    const b = data[p + 2] / 255
    const { h, s, v } = rgbToHsv(r, g, b)
    const weight = s * v
    if (weight > 0.05) {
      const rad = (h * Math.PI) / 180
      hueX += Math.cos(rad) * weight
      hueY += Math.sin(rad) * weight
      coolAcc += hueCoolness(h) * weight
      coolW += weight
    }
    const qr = data[p] >> 4
    const qg = data[p + 1] >> 4
    const qb = data[p + 2] >> 4
    colors.add((qr << 8) | (qg << 4) | qb)
  }

  const meanLuma = sum / count
  const variance = Math.max(0, sumSq / count - meanLuma * meanLuma)
  const contrast = Math.min(1, Math.sqrt(variance) / 0.35)
  const dominantHue =
    (((Math.atan2(hueY, hueX) * 180) / Math.PI + 360) % 360)
  const coolness = coolW > 0 ? coolAcc / coolW : 0.5
  const blockiness = Math.min(1, Math.max(0, 1 - colors.size / 72))

  const { edgeDensity, grain } = edgesAndGrain(luma, width, height)
  const { repetitionPx, repetitionStrength } = columnRepetition(
    luma,
    width,
    height,
  )

  return {
    width,
    height,
    repetitionPx,
    repetitionStrength,
    edgeDensity,
    contrast,
    meanLuma,
    dominantHue,
    coolness,
    blockiness,
    grain,
  }
}

function hueCoolness(hue: number): number {
  const distWarm = hueDistance(hue, 30)
  const distCool = hueDistance(hue, 210)
  return distWarm / Math.max(1e-6, distWarm + distCool)
}

function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % 360
  return d > 180 ? 360 - d : d
}

function rgbToHsv(r: number, g: number, b: number): {
  h: number
  s: number
  v: number
} {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  let h = 0
  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6)
    else if (max === g) h = 60 * ((b - r) / d + 2)
    else h = 60 * ((r - g) / d + 4)
  }
  if (h < 0) h += 360
  const s = max === 0 ? 0 : d / max
  return { h, s, v: max }
}

function edgesAndGrain(
  luma: Float64Array,
  width: number,
  height: number,
): { edgeDensity: number; grain: number } {
  let edge = 0
  let edgeN = 0
  let grain = 0
  let grainN = 0
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x
      const gx =
        -luma[i - width - 1] +
        luma[i - width + 1] -
        2 * luma[i - 1] +
        2 * luma[i + 1] -
        luma[i + width - 1] +
        luma[i + width + 1]
      const gy =
        -luma[i - width - 1] -
        2 * luma[i - width] -
        luma[i - width + 1] +
        luma[i + width - 1] +
        2 * luma[i + width] +
        luma[i + width + 1]
      const mag = Math.hypot(gx, gy)
      edge += mag
      edgeN += 1
      const lap =
        4 * luma[i] -
        luma[i - 1] -
        luma[i + 1] -
        luma[i - width] -
        luma[i + width]
      grain += lap * lap
      grainN += 1
    }
  }
  const edgeDensity = Math.min(1, edge / Math.max(1, edgeN) / 2.2)
  const grainNorm = Math.min(1, Math.sqrt(grain / Math.max(1, grainN)) / 0.22)
  return { edgeDensity, grain: grainNorm }
}

function columnRepetition(
  luma: Float64Array,
  width: number,
  height: number,
): { repetitionPx: number | null; repetitionStrength: number } {
  const columns = new Float64Array(width)
  for (let x = 0; x < width; x += 1) {
    let sum = 0
    for (let y = 0; y < height; y += 1) sum += luma[y * width + x]
    columns[x] = sum / height
  }
  const mean = columns.reduce((s, v) => s + v, 0) / width
  const n = nextPow2(width)
  const re = new Float64Array(n)
  const im = new Float64Array(n)
  for (let i = 0; i < width; i += 1) re[i] = columns[i] - mean
  fftRadix2(re, im)

  let peak = 0
  let peakBin = 0
  let powerSum = 0
  const bins = n / 2
  for (let k = 1; k < bins; k += 1) {
    const p = re[k] * re[k] + im[k] * im[k]
    powerSum += p
    if (p > peak) {
      peak = p
      peakBin = k
    }
  }
  const avg = powerSum / Math.max(1, bins - 1)
  const strength = avg > 0 ? Math.min(1, peak / avg / 18) : 0
  const period = peakBin > 0 ? n / peakBin : 0
  const useful = strength >= 0.18 && period >= 4 && period <= width / 2
  return {
    repetitionPx: useful ? period : null,
    repetitionStrength: useful ? strength : strength * 0.35,
  }
}

function nextPow2(value: number): number {
  let n = 1
  while (n < value) n <<= 1
  return n
}

function fftRadix2(re: Float64Array, im: Float64Array): void {
  const n = re.length
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j ^= bit
    if (i < j) {
      const tr = re[i]
      re[i] = re[j]
      re[j] = tr
      const ti = im[i]
      im[i] = im[j]
      im[j] = ti
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len
    const wlenRe = Math.cos(ang)
    const wlenIm = Math.sin(ang)
    for (let i = 0; i < n; i += len) {
      let wRe = 1
      let wIm = 0
      const half = len >> 1
      for (let j = 0; j < half; j += 1) {
        const ur = re[i + j]
        const ui = im[i + j]
        const vr = re[i + j + half] * wRe - im[i + j + half] * wIm
        const vi = re[i + j + half] * wIm + im[i + j + half] * wRe
        re[i + j] = ur + vr
        im[i + j] = ui + vi
        re[i + j + half] = ur - vr
        im[i + j + half] = ui - vi
        const nextRe = wRe * wlenRe - wIm * wlenIm
        wIm = wRe * wlenIm + wIm * wlenRe
        wRe = nextRe
      }
    }
  }
}
