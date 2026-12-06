import type {
  EffectId,
  FitMode,
  ImageAnalysis,
  InstrumentId,
  NoteEvent,
  Role,
  SongKey,
} from '../../types'
import { applyEffect } from '../effects/apply'
import { frameBitmap } from '../effects/frame'
import { mapBlur } from './blur'
import { mapEdge } from './edge'
import { mapHalftone } from './halftone'
import { mapHighpass } from './highpass'
import { mapPosterize } from './posterize'
import { mapThreshold } from './threshold'
import { PITCH_BINS } from './quantize'

const MAP_HEIGHT = PITCH_BINS * 4

export function mapBitmapToNotes(args: {
  bitmap: ImageBitmap
  bars: number
  key: SongKey
  fit: FitMode
  aspect: number
  role: Role
  instrument: InstrumentId
  effect: EffectId
  params: Record<string, number>
  analysis: ImageAnalysis | null
}): NoteEvent[] {
  const workW = Math.max(64, args.bars * 16)
  const workH = Math.max(MAP_HEIGHT, Math.round(workW / Math.max(0.25, args.aspect)))
  const framed = frameBitmap(args.bitmap, workW, workH, args.fit)
  const effected = applyEffect(args.effect, framed, args.params)
  return mapEffectedImage({
    image: effected,
    bars: args.bars,
    key: args.key,
    role: args.role,
    instrument: args.instrument,
    effect: args.effect,
    params: args.params,
    analysis: args.analysis,
  })
}

export function mapEffectedImage(args: {
  image: ImageData
  bars: number
  key: SongKey
  role: Role
  instrument: InstrumentId
  effect: EffectId
  params: Record<string, number>
  analysis: ImageAnalysis | null
}): NoteEvent[] {
  switch (args.effect) {
    case 'threshold':
      return mapThreshold(args)
    case 'edge':
      return mapEdge(args)
    case 'blur':
      return mapBlur({ ...args, amount: args.params.amount ?? 40 })
    case 'posterize':
      return mapPosterize(args)
    case 'halftone':
      return mapHalftone({ ...args, dotSize: args.params.dotSize ?? 6 })
    case 'highpass':
      return mapHighpass({
        ...args,
        amount: args.params.amount ?? 50,
        radius: args.params.radius ?? 3,
      })
  }
}
