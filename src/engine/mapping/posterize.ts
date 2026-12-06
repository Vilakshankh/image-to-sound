import type { InstrumentId, NoteEvent, Role, SongKey } from '../../types'
import { deltaE, sampleColumns } from './grid'
import {
  beatsForColumn,
  capDensity,
  columnCount,
  midiFromRow,
  PITCH_BINS,
  quantizeMidi,
  scaleDegrees,
  velocityFromLuma,
} from './quantize'

export function mapPosterize(args: {
  image: ImageData
  bars: number
  key: SongKey
  role: Role
  instrument: InstrumentId
}): NoteEvent[] {
  const columns = columnCount(args.bars, 8)
  const samples = sampleColumns(args.image, columns)
  const notes: NoteEvent[] = []
  let start = 0

  const bassOnlyLower = args.instrument === 'upright-bass'
  const bassLike = args.role === 'bass'

  const flush = (end: number) => {
    const span = samples.slice(start, end).filter((col) => !col.silent)
    if (span.length === 0) return
    const peak = span.reduce((best, col) => (col.peakLuma > best.peakLuma ? col : best), span[0])
    let row = peak.peakRow
    if (bassOnlyLower) row = Math.max(row, Math.floor(PITCH_BINS * 0.5))
    else if (bassLike) row = Math.max(row, Math.floor(PITCH_BINS * 0.35))
    let midi = midiFromRow(row, PITCH_BINS, args.key)
    if (bassLike) midi = preferBassDegree(midi, args.key)
    const beats = beatsForColumn(start, columns, args.bars)
    const durationBeats = Math.max(0.5, beatsForColumn(end, columns, args.bars) - beats)
    const mean = span.reduce((s, col) => s + col.meanLuma, 0) / span.length
    notes.push({
      beats,
      durationBeats,
      midi,
      velocity: velocityFromLuma(mean),
      kind: bassLike ? 'note' : 'block',
    })
    if (!bassLike && peak.secondRow !== peak.peakRow) {
      notes.push({
        beats,
        durationBeats,
        midi: midiFromRow(peak.secondRow, PITCH_BINS, args.key),
        velocity: velocityFromLuma(mean * 0.85),
        kind: 'block',
      })
    }
  }

  for (let c = 1; c <= samples.length; c += 1) {
    const prev = samples[c - 1]
    const col = samples[c]
    const ended = c === samples.length
    const jump = col && prev && !col.silent && !prev.silent && deltaE(col, prev) > 28
    const silentBreak = col?.silent && !prev?.silent
    if (ended || jump || silentBreak) {
      flush(c)
      start = c
    }
  }
  return capDensity(notes)
}

function preferBassDegree(midi: number, key: SongKey): number {
  const scale = scaleDegrees(key)
  const root = scale[0]
  const fifth = scale[4] ?? 7
  const pc = ((midi - key.tonic) % 12 + 12) % 12
  const target = Math.abs(pc - root) <= Math.abs(pc - fifth) ? root : fifth
  return quantizeMidi(midi - pc + target, key)
}
