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
  return (
    <div className="pointer-events-none absolute inset-y-2.5 inset-x-0 border border-line bg-overlay/60">
      {notes.map((note, index) => {
        const left = (note.beats / total) * 100
        const width = Math.max(0.45, (note.durationBeats / total) * 100)
        if (note.kind === 'hit') {
          const band = note.midi <= 36 ? 2 : note.midi <= 40 ? 1 : 0
          const top = band === 0 ? 8 : band === 1 ? 22 : 36
          const height = band === 0 ? 14 : 18
          return (
            <span
              key={`${note.beats}-${note.midi}-${index}`}
              className="absolute w-0.5 bg-ink"
              style={{ left: `${left}%`, top, height }}
            />
          )
        }
        const t = 1 - (note.midi - MIDI_LO) / Math.max(1, MIDI_HI - MIDI_LO)
        const top = 6 + t * 40
        const height = note.kind === 'block' ? 12 : 5
        return (
          <span
            key={`${note.beats}-${note.midi}-${index}`}
            className="absolute bg-ink/80"
            style={{
              left: `${left}%`,
              width: `${width}%`,
              top,
              height,
            }}
          />
        )
      })}
    </div>
  )
}
