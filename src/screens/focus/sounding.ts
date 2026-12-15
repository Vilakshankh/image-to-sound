import type { NoteEvent } from '../../types'

export function secondsToBeats(seconds: number, bpm: number): number {
  if (bpm <= 0) return 0
  return seconds * (bpm / 60)
}

export function isSounding(note: NoteEvent, beats: number): boolean {
  const duration = Math.max(note.durationBeats, 1e-4)
  return beats >= note.beats && beats < note.beats + duration
}
