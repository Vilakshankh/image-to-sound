import { MIDI_HI, MIDI_LO } from '../../engine/mapping/quantize'

const BLACK_PCS = new Set([1, 3, 6, 8, 10])

export const PIANO_LO = MIDI_LO
export const PIANO_HI = MIDI_HI

export function isBlackKey(midi: number): boolean {
  return BLACK_PCS.has(((midi % 12) + 12) % 12)
}

export function whiteKeysInRange(lo = PIANO_LO, hi = PIANO_HI): number[] {
  const keys: number[] = []
  for (let midi = lo; midi <= hi; midi += 1) {
    if (!isBlackKey(midi)) keys.push(midi)
  }
  return keys
}

export function blackKeysInRange(lo = PIANO_LO, hi = PIANO_HI): number[] {
  const keys: number[] = []
  for (let midi = lo; midi <= hi; midi += 1) {
    if (isBlackKey(midi)) keys.push(midi)
  }
  return keys
}

export function midiPitchT(midi: number, lo = PIANO_LO, hi = PIANO_HI): number {
  return 1 - (midi - lo) / Math.max(1, hi - lo)
}
