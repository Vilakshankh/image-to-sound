import { TONIC_NAMES } from '../mappings'
import type { ImageAnalysis, Role, SongKey } from '../types'

export function whyForRole(
  role: Role,
  metrics: Pick<
    ImageAnalysis,
    'repetitionPx' | 'edgeDensity' | 'contrast' | 'meanLuma'
  >,
  kind: 'good' | 'ok' | 'weak' = 'ok',
): string {
  const strong = kind !== 'weak'
  switch (role) {
    case 'drums': {
      if (metrics.repetitionPx != null) {
        const n = Math.round(metrics.repetitionPx)
        return `this image repeats the same shape about every ${n} px, so it makes a steady beat.`
      }
      return strong
        ? 'high contrast can still mark hits, even without a clear repeat.'
        : 'this image has contrast but no clear repeat, so drums may feel scattered.'
    }
    case 'melody':
      return strong
        ? 'strong outlines, so edge detection can trace a lead line.'
        : 'softer outlines, so the lead line may wander or thin out.'
    case 'harmony':
      return strong
        ? 'soft, even tone, so long chords hold instead of busy notes.'
        : 'more detail than a wash of color, so chords may change more often.'
    case 'bass':
      return strong
        ? 'a few large color blocks, so the bass moves slowly.'
        : 'lots of small shapes, so the bass may jump around.'
    case 'texture':
      return strong
        ? 'grain / low detail, so this layer is atmosphere, not a tune.'
        : 'too much structure for a pad, so it may feel like a second melody.'
  }
}

export function whyForKey(
  key: SongKey,
  samples: Pick<ImageAnalysis, 'coolness' | 'meanLuma'>[],
): string {
  if (samples.length === 0) {
    return 'add images to suggest a key from color and brightness.'
  }
  const coolness =
    samples.reduce((sum, sample) => sum + sample.coolness, 0) / samples.length
  const luma =
    samples.reduce((sum, sample) => sum + sample.meanLuma, 0) / samples.length
  const temp = coolness > 0.55 ? 'cool' : 'warm'
  const tone = luma < 0.4 ? 'dark' : 'bright'
  return `your images are mostly ${temp} and ${tone}, which leans ${key.mode}. The main hue maps to ${TONIC_NAMES[key.tonic]}.`
}

export function shortFitReason(role: Role, scoreKind: 'good' | 'ok' | 'weak'): string {
  const good: Record<Role, string> = {
    drums: 'strong repetition',
    melody: 'standout outlines',
    harmony: 'soft, smooth tones',
    bass: 'large color blocks',
    texture: 'grain, low detail',
  }
  const weak: Record<Role, string> = {
    drums: 'little repetition',
    melody: 'softer edges',
    harmony: 'busy detail',
    bass: 'many small shapes',
    texture: 'too much structure',
  }
  if (scoreKind === 'weak') return weak[role]
  if (scoreKind === 'ok') return good[role]
  return good[role]
}
