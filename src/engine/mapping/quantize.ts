import type { NoteEvent, SongKey } from '../../types'

const MAJOR = [0, 2, 4, 5, 7, 9, 11]
const MINOR = [0, 2, 3, 5, 7, 8, 10]

export const PITCH_BINS = 24
export const MIDI_LO = 36
export const MIDI_HI = 84

export function scaleDegrees(key: SongKey): number[] {
  return key.mode === 'minor' ? MINOR : MAJOR
}

export function quantizeMidi(midi: number, key: SongKey): number {
  const scale = scaleDegrees(key)
  const rounded = Math.round(midi)
  let best = rounded
  let bestDist = 99
  for (let n = rounded - 8; n <= rounded + 8; n += 1) {
    const pc = ((n - key.tonic) % 12 + 12) % 12
    if (!scale.includes(pc)) continue
    const dist = Math.abs(n - midi)
    if (dist < bestDist) {
      bestDist = dist
      best = n
    }
  }
  return Math.max(MIDI_LO, Math.min(MIDI_HI, best))
}

export function midiFromRow(row: number, rows: number, key: SongKey): number {
  const t = 1 - (row + 0.5) / Math.max(1, rows)
  const raw = MIDI_LO + t * (MIDI_HI - MIDI_LO)
  return quantizeMidi(raw, key)
}

export function velocityFromLuma(luma: number, invert = false): number {
  const t = Math.min(1, Math.max(0, luma / 255))
  const v = invert ? 1 - t : t
  return Math.round(48 + v * 64)
}

export function capDensity(notes: NoteEvent[], maxPerBeat = 4): NoteEvent[] {
  const groups = new Map<number, NoteEvent[]>()
  for (const note of notes) {
    const beat = Math.floor(note.beats)
    const list = groups.get(beat)
    if (list) list.push(note)
    else groups.set(beat, [note])
  }
  const kept: NoteEvent[] = []
  for (const list of groups.values()) {
    list.sort((a, b) => b.velocity - a.velocity)
    kept.push(...list.slice(0, maxPerBeat))
  }
  kept.sort((a, b) => a.beats - b.beats || b.midi - a.midi)
  return kept
}

export function columnCount(bars: number, subdiv = 16): number {
  return Math.max(1, Math.round(bars) * subdiv)
}

export function beatsForColumn(column: number, columns: number, bars: number): number {
  return (column / columns) * bars * 4
}
