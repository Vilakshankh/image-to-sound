import * as Tone from 'tone'
import type { InstrumentId, NoteEvent } from '../../types'

export type InstrumentVoice = {
  trigger: (time: number, note: NoteEvent) => void
  dispose: () => void
}

function velocity(note: NoteEvent): number {
  return Math.min(1, Math.max(0.05, note.velocity / 127))
}

function frequency(note: NoteEvent): number {
  return Tone.Frequency(note.midi, 'midi').toFrequency()
}

function at(time: number): number {
  return Math.max(0, Number.isFinite(time) ? time : 0)
}

function duration(note: NoteEvent): number {
  return Math.max(
    0.02,
    Tone.Time(`${Math.max(0.05, note.durationBeats)} * 4n`).toSeconds(),
  )
}

export function createInstrument(
  id: InstrumentId,
  output: Tone.ToneAudioNode,
): InstrumentVoice {
  switch (id) {
    case 'piano':
    case 'piano-chords':
      return polyPiano(output, id === 'piano-chords')
    case 'violin':
      return violin(output)
    case 'arp-synth':
      return arp(output)
    case 'strings':
    case 'ambient-pad':
      return pad(output, id === 'strings')
    case 'synth-bass':
    case 'upright-bass':
      return bass(output, id === 'upright-bass')
    case 'drum-kit':
    case 'percussion':
    case 'hi-hats':
      return drums(output, id)
    case 'shimmer':
      return shimmer(output)
  }
}

function polyPiano(output: Tone.ToneAudioNode, chords: boolean): InstrumentVoice {
  const synth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: chords ? 'triangle' : 'sine' },
    envelope: {
      attack: 0.006,
      decay: 0.35,
      sustain: chords ? 0.35 : 0.18,
      release: chords ? 1.1 : 0.7,
    },
  })
  synth.maxPolyphony = 12
  synth.connect(output)
  return {
    trigger(time, note) {
      synth.triggerAttackRelease(frequency(note), duration(note), at(time), velocity(note))
    },
    dispose() {
      synth.dispose()
    },
  }
}

function violin(output: Tone.ToneAudioNode): InstrumentVoice {
  const synth = new Tone.MonoSynth({
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.08, decay: 0.2, sustain: 0.7, release: 0.35 },
    filterEnvelope: { attack: 0.1, decay: 0.2, sustain: 0.6, release: 0.3, baseFrequency: 400, octaves: 2 },
    portamento: 0.06,
  })
  synth.connect(output)
  return {
    trigger(time, note) {
      synth.triggerAttackRelease(frequency(note), duration(note), at(time), velocity(note))
    },
    dispose() {
      synth.dispose()
    },
  }
}

function arp(output: Tone.ToneAudioNode): InstrumentVoice {
  const synth = new Tone.Synth({
    oscillator: { type: 'square' },
    envelope: { attack: 0.004, decay: 0.12, sustain: 0.05, release: 0.08 },
  })
  synth.connect(output)
  return {
    trigger(time, note) {
      synth.triggerAttackRelease(frequency(note), duration(note), at(time), velocity(note) * 0.9)
    },
    dispose() {
      synth.dispose()
    },
  }
}

function pad(output: Tone.ToneAudioNode, strings: boolean): InstrumentVoice {
  const verb = new Tone.Freeverb({
    roomSize: strings ? 0.7 : 0.85,
    dampening: 2800,
  })
  const synth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: strings ? 'sawtooth' : 'triangle' },
    envelope: {
      attack: strings ? 0.12 : 0.25,
      decay: 0.4,
      sustain: 0.65,
      release: strings ? 1.2 : 1.8,
    },
  })
  synth.maxPolyphony = 8
  synth.connect(verb)
  verb.connect(output)
  return {
    trigger(time, note) {
      synth.triggerAttackRelease(frequency(note), duration(note), at(time), velocity(note) * 0.7)
    },
    dispose() {
      synth.dispose()
      verb.dispose()
    },
  }
}

function bass(output: Tone.ToneAudioNode, upright: boolean): InstrumentVoice {
  const synth = new Tone.MonoSynth({
    oscillator: { type: upright ? 'triangle' : 'square' },
    envelope: { attack: 0.01, decay: 0.2, sustain: 0.5, release: 0.2 },
    filterEnvelope: {
      attack: 0.02,
      decay: 0.15,
      sustain: 0.3,
      release: 0.15,
      baseFrequency: upright ? 120 : 80,
      octaves: 2.2,
    },
  })
  synth.connect(output)
  return {
    trigger(time, note) {
      synth.triggerAttackRelease(frequency(note), duration(note), at(time), velocity(note))
    },
    dispose() {
      synth.dispose()
    },
  }
}

function drums(
  output: Tone.ToneAudioNode,
  kind: 'drum-kit' | 'percussion' | 'hi-hats',
): InstrumentVoice {
  const kick = new Tone.MembraneSynth({
    pitchDecay: 0.03,
    octaves: 5,
    envelope: { attack: 0.001, decay: 0.28, sustain: 0, release: 0.12 },
  })
  const snare = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.16, sustain: 0, release: 0.04 },
  })
  const hat = new Tone.MetalSynth({
    envelope: { attack: 0.001, decay: 0.08, release: 0.02 },
    harmonicity: 5.1,
    modulationIndex: 32,
    resonance: 4000,
    octaves: 1.5,
  })
  const filter = new Tone.Filter(1800, 'highpass')
  kick.connect(output)
  snare.connect(output)
  hat.connect(filter)
  filter.connect(output)
  return {
    trigger(time, note) {
      const when = at(time)
      const v = velocity(note)
      if (kind === 'hi-hats') {
        hat.envelope.decay = note.midi >= 46 ? 0.28 : 0.07
        hat.triggerAttackRelease(note.midi >= 46 ? 'G5' : 'C6', '32n', when, v)
        return
      }
      if (note.midi <= 36) {
        kick.triggerAttackRelease('C1', '8n', when, v)
        return
      }
      if (note.midi <= 38 || note.midi === 37) {
        if (kind === 'percussion') {
          hat.triggerAttackRelease('E5', '16n', when, v * 0.7)
        } else {
          snare.triggerAttackRelease('16n', when, v)
        }
        return
      }
      hat.envelope.decay = note.midi >= 46 ? 0.22 : 0.06
      hat.triggerAttackRelease(note.midi === 70 ? 'A5' : 'C6', '32n', when, v)
    },
    dispose() {
      kick.dispose()
      snare.dispose()
      hat.dispose()
      filter.dispose()
    },
  }
}

function shimmer(output: Tone.ToneAudioNode): InstrumentVoice {
  const filter = new Tone.Filter(2400, 'highpass')
  const synth = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.02, decay: 0.18, sustain: 0.15, release: 0.4 },
  })
  synth.connect(filter)
  filter.connect(output)
  return {
    trigger(time, note) {
      const when = at(time)
      filter.frequency.setValueAtTime(1200 + (note.midi - 36) * 40, when)
      synth.triggerAttackRelease(duration(note), when, velocity(note) * 0.45)
    },
    dispose() {
      synth.dispose()
      filter.dispose()
    },
  }
}
