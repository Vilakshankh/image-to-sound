import type { EffectId } from '../../types'
import { applyBlur } from './blur'
import { applyEdge } from './edge'
import { applyHalftone } from './halftone'
import { applyHighpass } from './highpass'
import { applyPosterize } from './posterize'
import { applyThreshold } from './threshold'

export function applyEffect(
  id: EffectId,
  source: ImageData,
  params: Record<string, number>,
): ImageData {
  switch (id) {
    case 'threshold':
      return applyThreshold(source, params)
    case 'edge':
      return applyEdge(source, params)
    case 'blur':
      return applyBlur(source, params)
    case 'posterize':
      return applyPosterize(source, params)
    case 'halftone':
      return applyHalftone(source, params)
    case 'highpass':
      return applyHighpass(source, params)
  }
}
