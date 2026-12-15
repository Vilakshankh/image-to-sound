import type { NoteEvent } from '../../types'

export function secondsToBeats(seconds: number, bpm: number): number {
  if (bpm <= 0) return 0
  return seconds * (bpm / 60)
}

export function isSounding(
  note: NoteEvent,
  beats: number,
  minDurationBeats = 0.2,
): boolean {
  const duration = Math.max(note.durationBeats, minDurationBeats)
  return beats >= note.beats && beats < note.beats + duration
}

export function soundingMidis(notes: NoteEvent[], beats: number): number[] {
  const midis = new Set<number>()
  for (const note of notes) {
    if (isSounding(note, beats)) midis.add(note.midi)
  }
  return [...midis]
}
