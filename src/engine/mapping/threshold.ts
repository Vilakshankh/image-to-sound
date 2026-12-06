import type { ImageAnalysis, InstrumentId, NoteEvent, Role, SongKey } from '../../types'
import { sampleColumns } from './grid'
import {
  beatsForColumn,
  capDensity,
  columnCount,
  midiFromRow,
  PITCH_BINS,
  velocityFromLuma,
} from './quantize'
const DRUM_MIDI = {
  kick: 36,
  snare: 38,
  hat: 42,
  openHat: 46,
  rim: 37,
  shaker: 70,
} as const

export function mapThreshold(args: {
  image: ImageData
  bars: number
  key: SongKey
  role: Role
  instrument: InstrumentId
  analysis: ImageAnalysis | null
}): NoteEvent[] {
  const columns = columnCount(args.bars)
  const samples = sampleColumns(args.image, columns)
  const notes: NoteEvent[] = []
  const prev = [false, false, false]

  for (let c = 0; c < samples.length; c += 1) {
    const col = samples[c]
    if (col.silent) {
      prev[0] = prev[1] = prev[2] = false
      continue
    }
    const beats = snapBeat(
      beatsForColumn(c, columns, args.bars),
      args.analysis,
      args.bars,
    )
    for (let band = 0; band < 3; band += 1) {
      const ink = col.thirds[band] > 40
      if (ink && !prev[band]) {
        notes.push(hitForBand(band, beats, col.thirds[band], args.role, args.instrument, args.key))
      }
      prev[band] = ink
    }
  }
  return capDensity(notes)
}

function snapBeat(beats: number, analysis: ImageAnalysis | null, bars: number): number {
  if (!analysis?.repetitionPx || !analysis.width) return beats
  const period = (analysis.repetitionPx / analysis.width) * bars * 4
  if (period < 0.25 || period > 8) return beats
  return Math.round(beats / period) * period
}

function hitForBand(
  band: number,
  beats: number,
  luma: number,
  role: Role,
  instrument: InstrumentId,
  key: SongKey,
): NoteEvent {
  const velocity = velocityFromLuma(luma, true)
  if (role === 'drums') {
    let midi: number =
      band === 0 ? DRUM_MIDI.kick : band === 1 ? DRUM_MIDI.snare : DRUM_MIDI.hat
    if (instrument === 'hi-hats') {
      midi = velocity > 88 ? DRUM_MIDI.openHat : DRUM_MIDI.hat
    } else if (instrument === 'percussion') {
      midi = band === 0 ? DRUM_MIDI.rim : band === 1 ? DRUM_MIDI.snare : DRUM_MIDI.shaker
    }
    return { beats, durationBeats: 0.25, midi, velocity, kind: 'hit' }
  }
  const row = band === 0 ? PITCH_BINS - 3 : band === 1 ? PITCH_BINS / 2 : 2
  return {
    beats,
    durationBeats: 0.25,
    midi: midiFromRow(row, PITCH_BINS, key),
    velocity,
    kind: 'note',
  }
}
