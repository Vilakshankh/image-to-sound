import type { NoteEvent, Role, SongKey } from '../../types'
import { deltaE, sampleColumns } from './grid'
import {
  beatsForColumn,
  capDensity,
  columnCount,
  midiFromRow,
  PITCH_BINS,
  scaleDegrees,
  velocityFromLuma,
} from './quantize'

export function mapBlur(args: {
  image: ImageData
  bars: number
  key: SongKey
  role: Role
  amount: number
}): NoteEvent[] {
  const columns = columnCount(args.bars, 8)
  const samples = sampleColumns(args.image, columns)
  const threshold = 18 + (args.amount / 100) * 28
  const notes: NoteEvent[] = []
  let start = 0
  let last = samples[0]

  const flush = (end: number) => {
    const span = samples.slice(start, end).filter((col) => !col.silent)
    if (span.length === 0) return
    const mean = span.reduce((s, col) => s + col.meanLuma, 0) / span.length
    const peak = span.reduce((best, col) => (col.peakLuma > best.peakLuma ? col : best), span[0])
    const beats = beatsForColumn(start, columns, args.bars)
    const durationBeats = Math.max(0.5, beatsForColumn(end, columns, args.bars) - beats)
    const root = midiFromRow(peak.peakRow, PITCH_BINS, args.key)
    const chord =
      args.role === 'texture'
        ? [root]
        : triad(root, args.key, peak.secondRow !== peak.peakRow)
    for (const midi of chord) {
      notes.push({
        beats,
        durationBeats,
        midi,
        velocity: velocityFromLuma(mean),
        kind: 'block',
      })
    }
  }

  for (let c = 1; c <= samples.length; c += 1) {
    const col = samples[c]
    const ended = c === samples.length
    const silentBreak = col?.silent && !samples[c - 1]?.silent
    const colorBreak = col && last && !col.silent && !last.silent && deltaE(col, last) > threshold
    if (ended || silentBreak || colorBreak) {
      flush(c)
      start = c
    }
    if (col && !col.silent) last = col
  }
  return capDensity(notes)
}

function triad(root: number, key: SongKey, seventh: boolean): number[] {
  const scale = scaleDegrees(key)
  const pc = ((root - key.tonic) % 12 + 12) % 12
  let idx = scale.indexOf(pc)
  if (idx < 0) idx = 0
  const degree = (offset: number) => {
    const next = scale[(idx + offset) % scale.length]
    const oct = Math.floor((idx + offset) / scale.length)
    return root - pc + next + oct * 12
  }
  const notes = [root, degree(2), degree(4)]
  if (seventh) notes.push(degree(6))
  return notes
}
