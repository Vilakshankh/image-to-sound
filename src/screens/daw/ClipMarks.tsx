import { motion } from 'motion/react'
import { MIDI_HI, MIDI_LO } from '../../engine/mapping/quantize'
import type { NoteEvent } from '../../types'

export function ClipMarks({
  notes,
  bars,
}: {
  notes: NoteEvent[]
  bars: number
}) {
  const total = Math.max(1, bars * 4)
  const regenKey =
    notes.length === 0
      ? 'empty'
      : `${notes.length}:${notes[0].beats}:${notes[0].midi}:${notes[notes.length - 1].beats}:${notes[notes.length - 1].midi}`
  return (
    <div
      key={regenKey}
      className="pointer-events-none absolute inset-y-2.5 inset-x-0 border border-line bg-overlay/60"
    >
      {notes.map((note, index) => {
        const left = (note.beats / total) * 100
        const width = Math.max(0.45, (note.durationBeats / total) * 100)
        const delay = Math.min(index, 36) * 0.012
        if (note.kind === 'hit') {
          const band = note.midi <= 36 ? 2 : note.midi <= 40 ? 1 : 0
          const top = band === 0 ? 8 : band === 1 ? 22 : 36
          const height = band === 0 ? 14 : 18
          return (
            <motion.span
              key={`${note.beats}-${note.midi}-${index}`}
              className="absolute w-0.5 origin-center bg-ink"
              style={{ left: `${left}%`, top, height }}
              initial={{ opacity: 0, scaleY: 0.15 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={{ duration: 0.28, delay, ease: [0.22, 1, 0.36, 1] }}
            />
          )
        }
        const t = 1 - (note.midi - MIDI_LO) / Math.max(1, MIDI_HI - MIDI_LO)
        const top = 6 + t * 40
        const height = note.kind === 'block' ? 12 : 5
        return (
          <motion.span
            key={`${note.beats}-${note.midi}-${index}`}
            className="absolute origin-center bg-ink/80"
            style={{
              left: `${left}%`,
              width: `${width}%`,
              top,
              height,
            }}
            initial={{ opacity: 0, scaleY: 0.2 }}
            animate={{ opacity: 1, scaleY: 1 }}
            transition={{ duration: 0.3, delay, ease: [0.22, 1, 0.36, 1] }}
          />
        )
      })}
    </div>
  )
}
