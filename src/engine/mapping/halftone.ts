import type { InstrumentId, NoteEvent, Role, SongKey } from '../../types'
import { sampleColumns } from './grid'
import {
  beatsForColumn,
  capDensity,
  columnCount,
  midiFromRow,
  PITCH_BINS,
  velocityFromLuma,
} from './quantize'

export function mapHalftone(args: {
  image: ImageData
  bars: number
  key: SongKey
  role: Role
  instrument: InstrumentId
  dotSize: number
}): NoteEvent[] {
  const subdiv = args.dotSize <= 4 ? 32 : 16
  const columns = columnCount(args.bars, subdiv)
  const samples = sampleColumns(args.image, columns)
  const duration = subdiv === 32 ? 0.125 : 0.25
  const notes: NoteEvent[] = []
  const hats = args.role === 'drums' || args.instrument === 'hi-hats'

  for (let c = 0; c < samples.length; c += 1) {
    const col = samples[c]
    if (col.silent) continue
    const density = col.meanLuma / 255
    if (density < 0.12) continue
    const beats = beatsForColumn(c, columns, args.bars)
    const velocity = velocityFromLuma(col.meanLuma)
    if (hats) {
      notes.push({
        beats,
        durationBeats: duration,
        midi: velocity > 90 ? 46 : 42,
        velocity,
        kind: 'hit',
      })
      continue
    }
    notes.push({
      beats,
      durationBeats: duration,
      midi: midiFromRow(col.peakRow, PITCH_BINS, args.key),
      velocity,
      kind: 'note',
    })
    if (args.instrument === 'arp-synth' && density > 0.45) {
      notes.push({
        beats,
        durationBeats: duration,
        midi: midiFromRow(col.secondRow, PITCH_BINS, args.key),
        velocity: Math.round(velocity * 0.8),
        kind: 'note',
      })
    }
  }
  return capDensity(notes)
}
