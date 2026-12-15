export type Role = 'melody' | 'harmony' | 'drums' | 'bass' | 'texture'

export type FitMode = 'crop' | 'fit' | 'stretch'

export type AspectId = '16:9' | '4:3' | '1:1' | '3:1' | 'match-first'

export type EffectId =
  | 'threshold'
  | 'edge'
  | 'blur'
  | 'posterize'
  | 'halftone'
  | 'highpass'

export type InstrumentId =
  | 'piano'
  | 'violin'
  | 'arp-synth'
  | 'strings'
  | 'piano-chords'
  | 'synth-bass'
  | 'upright-bass'
  | 'drum-kit'
  | 'percussion'
  | 'hi-hats'
  | 'ambient-pad'
  | 'shimmer'

export type Tonic = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11

export type Mode = 'major' | 'minor'

export interface SongKey {
  tonic: Tonic
  mode: Mode
}

export interface Project {
  id: string
  name: string
  createdAt: number
  updatedAt: number
  bars: number
  bpm: number
  key: SongKey
  keySuggested: SongKey
  aspect: AspectId
  fit: FitMode
  layers: Record<Role, Layer>
}

export const DEFAULT_LAYER_VOLUME = 1

export interface Layer {
  role: Role
  imageId: string | null
  fileName: string | null
  instrument: InstrumentId
  effect: EffectId
  effectOverridden: boolean
  effectEnabled: boolean
  params: Record<string, number>
  muted: boolean
  soloed: boolean
  volume: number
  analysis: ImageAnalysis | null
  notes: NoteEvent[]
}

export interface NoteEvent {
  beats: number
  durationBeats: number
  midi: number
  velocity: number
  kind: 'note' | 'hit' | 'block'
}

export interface ImageAnalysis {
  width: number
  height: number
  repetitionPx: number | null
  edgeDensity: number
  contrast: number
  meanLuma: number
  dominantHue: number
  coolness: number
  fitScore: number
  fitLabel: string
  fitWhy: string
}

export function clampLayerVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_LAYER_VOLUME
  return Math.min(1, Math.max(0, value))
}

export function layerVolume(layer: { volume?: number | null }): number {
  return typeof layer.volume === 'number'
    ? clampLayerVolume(layer.volume)
    : DEFAULT_LAYER_VOLUME
}

export function normalizeLayer(layer: Layer): Layer {
  return { ...layer, volume: layerVolume(layer) }
}

export function normalizeProject(project: Project): Project {
  const layers = { ...project.layers }
  for (const role of Object.keys(layers) as Role[]) {
    layers[role] = normalizeLayer(layers[role])
  }
  return { ...project, layers }
}

export function isLayerFilled(layer: Layer): boolean {
  return layer.imageId !== null
}

export function filledRoles(project: Project): Role[] {
  return (Object.keys(project.layers) as Role[]).filter((role) =>
    isLayerFilled(project.layers[role]),
  )
}

export function filledCount(project: Project): number {
  return filledRoles(project).length
}

/** V1 playback is melody from one image. Other roles stay in the document for later. */
export const PLAYBACK_ROLES: Role[] = ['melody']

export function hasMelody(project: Project): boolean {
  return isLayerFilled(project.layers.melody)
}

export function playbackLayers(project: Project): Layer[] {
  return PLAYBACK_ROLES.filter((role) => isLayerFilled(project.layers[role])).map(
    (role) => project.layers[role],
  )
}
