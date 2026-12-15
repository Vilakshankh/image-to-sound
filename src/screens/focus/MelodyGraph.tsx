import { MIDI_HI, MIDI_LO } from '../../engine/mapping/quantize'
import { cn } from '../../lib/cn'
import type { NoteEvent } from '../../types'
import { isSounding } from './sounding'

export const GRAPH_HEIGHT = 112

function pitchT(midi: number): number {
  return 1 - (midi - MIDI_LO) / Math.max(1, MIDI_HI - MIDI_LO)
}

export function MelodyGraph({
  notes,
  bars,
  beats,
  width,
}: {
  notes: NoteEvent[]
  bars: number
  beats: number
  width: number
}) {
  const totalBeats = Math.max(1, bars * 4)

  return (
    <div
      aria-label="Melody graph"
      data-melody-graph=""
      className="relative overflow-hidden border-t border-line bg-gray-950"
      style={{ width, height: GRAPH_HEIGHT }}
    >
      {notes.map((note, index) => {
        const left = (note.beats / totalBeats) * 100
        const widthPct = Math.max(0.35, (note.durationBeats / totalBeats) * 100)
        const top = 8 + pitchT(note.midi) * (GRAPH_HEIGHT - 20)
        const on = isSounding(note, beats)
        return (
          <span
            key={`${note.beats}-${note.midi}-${index}`}
            data-note-midi={note.midi}
            data-note-on={on ? 'true' : 'false'}
            className={cn(
              'absolute h-1.5 -translate-y-1/2 rounded-none',
              on ? 'bg-white' : 'bg-white/30',
            )}
            style={{
              left: `${left}%`,
              width: `${widthPct}%`,
              top,
            }}
          />
        )
      })}
    </div>
  )
}
