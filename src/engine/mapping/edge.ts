import type { InstrumentId, NoteEvent, SongKey } from '../../types'
import { sampleColumns } from './grid'
import {
  beatsForColumn,
  capDensity,
  columnCount,
  midiFromRow,
  PITCH_BINS,
  velocityFromLuma,
} from './quantize'

export function mapEdge(args: {
  image: ImageData
  bars: number
  key: SongKey
  instrument: InstrumentId
}): NoteEvent[] {
  const subdiv = args.instrument === 'arp-synth' ? 32 : 16
  const columns = columnCount(args.bars, subdiv)
  const samples = sampleColumns(args.image, columns)
  const duration = args.instrument === 'arp-synth' ? 0.125 : 0.25
  const stack = args.instrument === 'arp-synth' ? 3 : args.instrument === 'violin' ? 2 : 1
  const notes: NoteEvent[] = []

  for (let c = 0; c < samples.length; c += 1) {
    const col = samples[c]
    if (col.silent || col.peakLuma < 18) continue
    const beats = beatsForColumn(c, columns, args.bars)
    const rows = [col.peakRow, col.secondRow, col.thirdRow].slice(0, stack)
    const seen = new Set<number>()
    for (const row of rows) {
      const midi = midiFromRow(row, PITCH_BINS, args.key)
      if (seen.has(midi)) continue
      seen.add(midi)
      notes.push({
        beats,
        durationBeats: duration,
        midi,
        velocity: velocityFromLuma(col.peakLuma),
        kind: 'note',
      })
    }
  }
  return capDensity(notes)
}
