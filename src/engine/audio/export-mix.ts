import * as Tone from 'tone'
import { songDurationSeconds } from '../../lib/time'
import { clampLayerVolume } from '../../types'
import { createInstrument } from './instruments'
import type { LayerAudio } from './transport'

function writeAscii(view: DataView, offset: number, text: string) {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i))
  }
}

function encodeWav(buffer: Tone.ToneAudioBuffer): Blob {
  const audio = buffer.get()
  if (!audio) throw new Error('Mix render was empty')
  const channels = audio.numberOfChannels
  const rate = audio.sampleRate
  const frames = audio.length
  const bytesPerSample = 2
  const blockAlign = channels * bytesPerSample
  const dataSize = frames * blockAlign
  const bytes = new ArrayBuffer(44 + dataSize)
  const view = new DataView(bytes)
  writeAscii(view, 0, 'RIFF')
  view.setUint32(4, 36 + dataSize, true)
  writeAscii(view, 8, 'WAVE')
  writeAscii(view, 12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, channels, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * blockAlign, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, 16, true)
  writeAscii(view, 36, 'data')
  view.setUint32(40, dataSize, true)
  const lanes: Float32Array[] = []
  for (let c = 0; c < channels; c++) lanes.push(audio.getChannelData(c))
  let offset = 44
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < channels; c++) {
      const sample = Math.max(-1, Math.min(1, lanes[c][i] ?? 0))
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true)
      offset += 2
    }
  }
  return new Blob([bytes], { type: 'audio/wav' })
}

export function mixFileName(name: string): string {
  const trimmed = name.trim() || 'Untitled song'
  const safe = trimmed
    .replace(/[<>:"/\\|?*\u0000-\u001f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const base = (safe || 'Untitled song').replace(/\.wav$/i, '')
  return `${base}.wav`
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export async function exportMix(options: {
  name: string
  bpm: number
  bars: number
  layers: LayerAudio[]
}): Promise<void> {
  const duration = songDurationSeconds(options.bars, options.bpm)
  if (duration <= 0) throw new Error('Song has no duration')
  const length = duration + 0.35
  const bpm = Math.max(1, options.bpm)
  const anySolo = options.layers.some((layer) => layer.soloed)
  const original = Tone.getContext()
  const offline = new Tone.OfflineContext(2, length, 44100)
  Tone.setContext(offline)
  try {
    const limiter = new Tone.Limiter(-4)
    limiter.toDestination()
    for (const layer of options.layers) {
      if (layer.muted || (anySolo && !layer.soloed)) continue
      if (layer.notes.length === 0) continue
      const volume = new Tone.Volume(-4)
      volume.connect(limiter)
      const gain = new Tone.Gain(clampLayerVolume(layer.volume))
      gain.connect(volume)
      const voice = createInstrument(layer.instrument, gain)
      for (const note of layer.notes) {
        const when = Math.max(0, (note.beats * 60) / bpm)
        voice.trigger(when, note)
      }
    }
    const buffer = await offline.render(false)
    downloadBlob(encodeWav(buffer), mixFileName(options.name))
  } finally {
    Tone.setContext(original)
  }
}
