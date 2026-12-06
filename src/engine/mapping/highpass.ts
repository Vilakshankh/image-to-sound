import type { NoteEvent, Role, SongKey } from '../../types'
import { sampleColumns } from './grid'
import {
  beatsForColumn,
  capDensity,
  columnCount,
  midiFromRow,
  PITCH_BINS,
  velocityFromLuma,
} from './quantize'

export function mapHighpass(args: {
  image: ImageData
  bars: number
  key: SongKey
  role: Role
  amount: number
  radius: number
}): NoteEvent[] {
  const columns = columnCount(args.bars, args.amount > 65 ? 32 : 16)
  const samples = sampleColumns(args.image, columns)
  const cutoff = 18 + (100 - args.amount) * 0.25
  const notes: NoteEvent[] = []
  const pad = args.role === 'texture'
  let padStart = -1

  const flushPad = (end: number) => {
    if (padStart < 0) return
    const beats = beatsForColumn(padStart, columns, args.bars)
    const durationBeats = Math.max(1, beatsForColumn(end, columns, args.bars) - beats)
    const span = samples.slice(padStart, end).filter((col) => !col.silent)
    if (span.length === 0) {
      padStart = -1
      return
    }
    const peak = span.reduce((best, col) => (col.energy > best.energy ? col : best), span[0])
    notes.push({
      beats,
      durationBeats,
      midi: midiFromRow(peak.peakRow, PITCH_BINS, args.key),
      velocity: velocityFromLuma(Math.sqrt(peak.energy)),
      kind: 'block',
    })
    padStart = -1
  }

  for (let c = 0; c <= samples.length; c += 1) {
    const col = samples[c]
    const active = col && !col.silent && Math.sqrt(col.energy) > cutoff
    if (pad) {
      if (active && padStart < 0) padStart = c
      if (!active) flushPad(c)
      continue
    }
    if (!active || !col) continue
    const spread = Math.max(0, Math.round((args.radius - 1) / 4))
    for (let k = 0; k <= spread; k += 1) {
      notes.push({
        beats: beatsForColumn(c, columns, args.bars) + k * 0.125,
        durationBeats: 0.125,
        midi: midiFromRow(k === 0 ? col.peakRow : col.secondRow, PITCH_BINS, args.key),
        velocity: velocityFromLuma(Math.sqrt(col.energy) * (1 - k * 0.2)),
        kind: 'note',
      })
    }
  }
  return capDensity(notes)
}
