import { cn } from '../../lib/cn'
import type { NoteEvent } from '../../types'
import {
  blackKeysInRange,
  midiPitchT,
  whiteKeysInRange,
} from './keys'

const WHITES = whiteKeysInRange()
const BLACKS = blackKeysInRange()

export const PIANO_HEIGHT = 156
const ROLL_HEIGHT = 72
const KEY_HEIGHT = PIANO_HEIGHT - ROLL_HEIGHT

export function Piano({
  notes,
  bars,
  lit,
  width,
}: {
  notes: NoteEvent[]
  bars: number
  lit: readonly number[]
  width: number
}) {
  const totalBeats = Math.max(1, bars * 4)
  const litSet = new Set(lit)
  const whiteWidth = 100 / Math.max(1, WHITES.length)
  const blackWidth = whiteWidth * 0.58

  return (
    <div
      aria-label="Piano"
      data-piano=""
      data-lit-midis={lit.join(',')}
      className="relative overflow-hidden border-t border-line bg-black"
      style={{ width, height: PIANO_HEIGHT }}
    >
      <div
        className="relative bg-gray-950"
        style={{ height: ROLL_HEIGHT }}
        data-piano-roll=""
      >
        {notes.map((note, index) => {
          const left = (note.beats / totalBeats) * 100
          const widthPct = Math.max(
            0.35,
            (note.durationBeats / totalBeats) * 100,
          )
          const t = midiPitchT(note.midi)
          const top = 4 + t * (ROLL_HEIGHT - 16)
          const on = litSet.has(note.midi)
          return (
            <span
              key={`${note.beats}-${note.midi}-${index}`}
              data-note-midi={note.midi}
              className={cn(
                'absolute h-[7px] -translate-y-1/2 rounded-none',
                on ? 'bg-white' : 'bg-white/45',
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
      <div
        className="relative border-t border-line bg-black"
        style={{ height: KEY_HEIGHT }}
        data-piano-keys=""
      >
        <div className="absolute inset-0 flex">
          {WHITES.map((midi) => {
            const on = litSet.has(midi)
            return (
              <div
                key={midi}
                data-midi={midi}
                data-lit={on ? 'true' : 'false'}
                className={cn(
                  'h-full flex-1 border-r border-gray-700 last:border-r-0',
                  on ? 'bg-white' : 'bg-gray-300',
                )}
              />
            )
          })}
        </div>
        {BLACKS.map((midi) => {
          const previousWhites = WHITES.filter((white) => white < midi).length
          const left = previousWhites * whiteWidth - blackWidth / 2
          const on = litSet.has(midi)
          return (
            <div
              key={midi}
              data-midi={midi}
              data-lit={on ? 'true' : 'false'}
              className={cn(
                'absolute top-0 border border-black',
                on ? 'bg-white' : 'bg-black',
              )}
              style={{
                left: `${left}%`,
                width: `${blackWidth}%`,
                height: '58%',
                zIndex: 1,
              }}
            />
          )
        })}
      </div>
    </div>
  )
}
