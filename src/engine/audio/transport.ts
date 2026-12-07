import * as Tone from 'tone'
import { songDurationSeconds } from '../../lib/time'
import {
  clampLayerVolume,
  type InstrumentId,
  type NoteEvent,
  type Role,
} from '../../types'
import { createInstrument, type InstrumentVoice } from './instruments'

export type LayerAudio = {
  role: Role
  instrument: InstrumentId
  notes: NoteEvent[]
  muted: boolean
  soloed: boolean
  volume: number
}

type Channel = {
  role: Role
  instrument: InstrumentId
  notesKey: string
  gain: Tone.Gain
  volume: Tone.Volume
  voice: InstrumentVoice
  part: Tone.Part
  pending?: {
    instrument: InstrumentId
    notes: NoteEvent[]
    eventId: number
  }
}

export type Studio = {
  ready: () => Promise<void>
  play: () => Promise<void>
  pause: () => void
  stop: () => void
  seek: (seconds: number) => void
  seconds: () => number
  isStarted: () => boolean
  setBpm: (bpm: number) => void
  setBars: (bars: number) => void
  setMetronome: (on: boolean) => void
  syncLayers: (layers: LayerAudio[]) => void
  dispose: () => void
}

function notesKey(notes: NoteEvent[]): string {
  return notes
    .map((note) => `${note.beats}:${note.durationBeats}:${note.midi}:${note.velocity}:${note.kind}`)
    .join('|')
}

function beatsToTime(beats: number): string {
  const sixteenths = Math.max(0, beats) * 4
  const bars = Math.floor(sixteenths / 16)
  const rest = sixteenths - bars * 16
  const quarter = Math.floor(rest / 4)
  const six = rest - quarter * 4
  return `${bars}:${quarter}:${six}`
}

function nextBarSeconds(bars: number): number | null {
  const transport = Tone.getTransport()
  const bpm = transport.bpm.value
  if (bpm <= 0) return null
  const beats = transport.seconds * (bpm / 60)
  const next = Math.ceil((beats + 1e-3) / 4) * 4
  if (next >= bars * 4) return null
  return next * (60 / bpm)
}

export function createStudio(options?: {
  onEnded?: () => void
  onRegen?: (pending: boolean) => void
}): Studio {
  const transport = Tone.getTransport()
  transport.loop = false
  transport.timeSignature = 4

  const limiter = new Tone.Limiter(-4)
  limiter.toDestination()

  const metroVol = new Tone.Volume(-10).toDestination()
  const metro = new Tone.MembraneSynth({
    pitchDecay: 0.008,
    octaves: 2,
    envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.02 },
  })
  metro.connect(metroVol)

  const channels = new Map<Role, Channel>()
  let bpm = 96
  let bars = 16
  let metronomeOn = false
  let heldSeconds = 0
  let endEvent: number | null = null
  let metroEvent: number | null = null
  let startedAudio = false
  let disposed = false

  function duration(): number {
    return songDurationSeconds(bars, bpm)
  }

  function isStarted(): boolean {
    return transport.state === 'started'
  }

  function currentSeconds(): number {
    if (isStarted()) return transport.seconds
    return heldSeconds
  }

  function applyMix(channel: Channel, layer: LayerAudio, anySolo: boolean) {
    channel.volume.mute = layer.muted || (anySolo && !layer.soloed)
    channel.gain.gain.value = clampLayerVolume(layer.volume)
  }

  function makePart(voice: InstrumentVoice, notes: NoteEvent[]): Tone.Part {
    const events = notes.map((note) => ({
      time: beatsToTime(note.beats),
      note,
    }))
    const part = new Tone.Part((time, value: { note: NoteEvent }) => {
      voice.trigger(Math.max(0, time), value.note)
    }, events)
    part.start(0)
    return part
  }

  function rebuildChannel(channel: Channel, instrument: InstrumentId, notes: NoteEvent[]) {
    channel.part.stop()
    channel.part.dispose()
    if (channel.instrument !== instrument) {
      channel.voice.dispose()
      channel.voice = createInstrument(instrument, channel.gain)
      channel.instrument = instrument
    }
    channel.part = makePart(channel.voice, notes)
    channel.notesKey = notesKey(notes)
  }

  function cancelPending(channel: Channel) {
    if (!channel.pending) return
    transport.clear(channel.pending.eventId)
    channel.pending = undefined
  }

  function scheduleEnd() {
    if (endEvent != null) transport.clear(endEvent)
    const cap = duration()
    if (cap <= 0) {
      endEvent = null
      return
    }
    endEvent = transport.scheduleOnce(() => {
      stop()
      options?.onEnded?.()
    }, cap)
  }

  function ensureMetro() {
    if (metroEvent != null) return
    metroEvent = transport.scheduleRepeat((time) => {
      if (!metronomeOn) return
      const ticks = transport.getTicksAtTime(time)
      const beat = Math.round(ticks / transport.PPQ)
      const accent = beat % 4 === 0
      metro.triggerAttackRelease(
        accent ? 'C4' : 'C3',
        '32n',
        Math.max(0, time),
        accent ? 0.9 : 0.35,
      )
    }, '4n', 0)
  }

  function getOrCreate(role: Role, instrument: InstrumentId, notes: NoteEvent[]): Channel {
    const existing = channels.get(role)
    if (existing) return existing
    const volume = new Tone.Volume(-4)
    volume.connect(limiter)
    const gain = new Tone.Gain(1)
    gain.connect(volume)
    const voice = createInstrument(instrument, gain)
    const channel: Channel = {
      role,
      instrument,
      notesKey: notesKey(notes),
      gain,
      volume,
      voice,
      part: makePart(voice, notes),
    }
    channels.set(role, channel)
    return channel
  }

  async function ready() {
    if (startedAudio && Tone.getContext().state === 'running') return
    const ctx = Tone.getContext()
    const raw = ctx.rawContext as AudioContext
    if (raw.state !== 'running') {
      await raw.resume()
    }
    if (ctx.state !== 'running') {
      await Tone.start()
    }
    startedAudio = true
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.tone = Tone.getContext().state
    }
  }

  async function play() {
    if (disposed) return
    await ready()
    ensureMetro()
    const cap = duration()
    if (cap <= 0) return
    if (heldSeconds >= cap) heldSeconds = 0
    transport.bpm.value = bpm
    scheduleEnd()
    if (isStarted()) return
    const when = Math.max(0, Tone.now())
    heldSeconds = Math.max(0, heldSeconds)
    if (transport.state === 'paused') {
      transport.start(when)
      return
    }
    transport.start(when, heldSeconds)
  }

  function pause() {
    if (!isStarted()) return
    heldSeconds = transport.seconds
    transport.pause()
  }

  function stop() {
    heldSeconds = 0
    transport.stop(Math.max(0, Tone.now()))
    transport.seconds = 0
    if (endEvent != null) {
      transport.clear(endEvent)
      endEvent = null
    }
    for (const channel of channels.values()) {
      if (channel.pending) {
        rebuildChannel(channel, channel.pending.instrument, channel.pending.notes)
        cancelPending(channel)
      }
    }
    options?.onRegen?.(false)
  }

  function seek(seconds: number) {
    const cap = duration()
    const clamped = cap <= 0 ? 0 : Math.min(cap, Math.max(0, seconds))
    heldSeconds = clamped
    transport.seconds = clamped
    if (isStarted()) scheduleEnd()
  }

  function setBpm(next: number) {
    bpm = Math.max(1, next)
    transport.bpm.value = bpm
    if (isStarted()) scheduleEnd()
  }

  function setBars(next: number) {
    bars = Math.max(1, Math.round(next))
    if (isStarted()) scheduleEnd()
  }

  function setMetronome(on: boolean) {
    metronomeOn = on
    if (on) ensureMetro()
  }

  function syncLayers(layers: LayerAudio[]) {
    const live = new Set(layers.map((layer) => layer.role))
    for (const role of [...channels.keys()]) {
      if (live.has(role)) continue
      const channel = channels.get(role)
      if (!channel) continue
      cancelPending(channel)
      channel.part.dispose()
      channel.voice.dispose()
      channel.gain.dispose()
      channel.volume.dispose()
      channels.delete(role)
    }
    const anySolo = layers.some((layer) => layer.soloed)
    let pendingRegen = false
    for (const layer of layers) {
      const channel = getOrCreate(layer.role, layer.instrument, layer.notes)
      applyMix(channel, layer, anySolo)
      const key = notesKey(layer.notes)
      const same =
        channel.instrument === layer.instrument &&
        channel.notesKey === key &&
        !channel.pending
      if (same) continue
      if (!isStarted()) {
        cancelPending(channel)
        rebuildChannel(channel, layer.instrument, layer.notes)
        continue
      }
      const at = nextBarSeconds(bars)
      if (at == null) {
        cancelPending(channel)
        rebuildChannel(channel, layer.instrument, layer.notes)
        continue
      }
      cancelPending(channel)
      const eventId = transport.scheduleOnce(() => {
        const current = channels.get(layer.role)
        if (!current?.pending || current.pending.eventId !== eventId) return
        rebuildChannel(current, current.pending.instrument, current.pending.notes)
        current.pending = undefined
        const still = [...channels.values()].some((item) => item.pending)
        options?.onRegen?.(still)
      }, at)
      channel.pending = {
        instrument: layer.instrument,
        notes: layer.notes,
        eventId,
      }
      pendingRegen = true
    }
    options?.onRegen?.(pendingRegen)
  }

  function dispose() {
    disposed = true
    stop()
    if (metroEvent != null) transport.clear(metroEvent)
    metroEvent = null
    for (const channel of channels.values()) {
      cancelPending(channel)
      channel.part.dispose()
      channel.voice.dispose()
      channel.gain.dispose()
      channel.volume.dispose()
    }
    channels.clear()
    metro.dispose()
    metroVol.dispose()
    limiter.dispose()
  }

  return {
    ready,
    play,
    pause,
    stop,
    seek,
    seconds: currentSeconds,
    isStarted,
    setBpm,
    setBars,
    setMetronome,
    syncLayers,
    dispose,
  }
}
