import { shortFitReason, whyForRole } from '../../lib/why'
import type { ImageAnalysis, Role, SongKey, Tonic } from '../../types'

export interface AnalysisMetrics {
  width: number
  height: number
  repetitionPx: number | null
  repetitionStrength: number
  edgeDensity: number
  contrast: number
  meanLuma: number
  dominantHue: number
  coolness: number
  blockiness: number
  grain: number
}

export function scoreFit(role: Role, metrics: AnalysisMetrics): ImageAnalysis {
  const score = fitScore(role, metrics)
  const kind = score >= 0.62 ? 'good' : score >= 0.38 ? 'ok' : 'weak'
  const prefix = kind === 'good' ? 'Good fit' : kind === 'ok' ? 'Okay fit' : 'Weak fit'
  return {
    width: metrics.width,
    height: metrics.height,
    repetitionPx: metrics.repetitionPx,
    edgeDensity: metrics.edgeDensity,
    contrast: metrics.contrast,
    meanLuma: metrics.meanLuma,
    dominantHue: metrics.dominantHue,
    coolness: metrics.coolness,
    fitScore: score,
    fitLabel: `${prefix}: ${shortFitReason(role, kind)}`,
    fitWhy: whyForRole(role, metrics, kind),
  }
}

export function suggestKey(
  samples: Pick<ImageAnalysis, 'coolness' | 'meanLuma' | 'dominantHue'>[],
): SongKey {
  if (samples.length === 0) {
    return { tonic: 0, mode: 'major' }
  }
  const coolness =
    samples.reduce((sum, sample) => sum + sample.coolness, 0) / samples.length
  const luma =
    samples.reduce((sum, sample) => sum + sample.meanLuma, 0) / samples.length
  const mode: SongKey['mode'] =
    coolness > 0.55 || luma < 0.4 ? 'minor' : 'major'
  const hue = circularMeanHue(samples.map((sample) => sample.dominantHue))
  const tonic = (Math.round(hue / 30) % 12) as Tonic
  return { tonic, mode }
}

function fitScore(role: Role, metrics: AnalysisMetrics): number {
  const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
  switch (role) {
    case 'drums':
      return clamp01(metrics.repetitionStrength * 0.65 + metrics.contrast * 0.35)
    case 'melody':
      return clamp01(metrics.edgeDensity * 2.2 + metrics.contrast * 0.25)
    case 'harmony':
      return clamp01((1 - metrics.edgeDensity) * 0.55 + (1 - metrics.contrast) * 0.45)
    case 'bass':
      return clamp01(metrics.blockiness * 0.7 + (1 - metrics.edgeDensity) * 0.3)
    case 'texture':
      return clamp01(metrics.grain * 0.55 + (1 - metrics.edgeDensity) * 0.45)
  }
}

function circularMeanHue(hues: number[]): number {
  if (hues.length === 0) return 0
  let x = 0
  let y = 0
  for (const hue of hues) {
    const rad = (hue * Math.PI) / 180
    x += Math.cos(rad)
    y += Math.sin(rad)
  }
  const angle = Math.atan2(y / hues.length, x / hues.length)
  return ((angle * 180) / Math.PI + 360) % 360
}
