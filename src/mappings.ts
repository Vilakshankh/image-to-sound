import {
  DEFAULT_LAYER_VOLUME,
  type AspectId,
  type EffectId,
  type FitMode,
  type InstrumentId,
  type Layer,
  type Project,
  type Role,
  type SongKey,
} from './types'

export const ROLES = [
  'melody',
  'harmony',
  'drums',
  'bass',
  'texture',
] as const satisfies readonly Role[]

export const ROLE_LABELS: Record<Role, string> = {
  melody: 'Melody',
  harmony: 'Harmony',
  drums: 'Drums / Rhythm',
  bass: 'Bass',
  texture: 'Texture / Pad',
}

export const TONIC_NAMES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
] as const

export const DEFAULT_NAME = 'Untitled song'
export const DEFAULT_BARS = 16
export const DEFAULT_BPM = 96
export const DEFAULT_ASPECT: AspectId = '16:9'
export const DEFAULT_FIT: FitMode = 'crop'
export const DEFAULT_KEY: SongKey = { tonic: 0, mode: 'major' }

export interface SliderDef {
  key: string
  label: string
  min: number
  max: number
  step: number
  unit: string
  help: string
}

export interface EffectDef {
  id: EffectId
  label: string
  sliders: SliderDef[]
  defaults: Record<string, number>
  musicalHelp: string
}

export interface InstrumentDef {
  id: InstrumentId
  label: string
  role: Role
  effect: EffectId
  sourceHint: string
}

export const EFFECTS: Record<EffectId, EffectDef> = {
  threshold: {
    id: 'threshold',
    label: 'Threshold',
    musicalHelp: 'Higher level = fewer, sparser hits',
    defaults: { level: 50, invert: 0 },
    sliders: [
      {
        key: 'level',
        label: 'Level',
        min: 0,
        max: 100,
        step: 1,
        unit: '',
        help: 'Higher level = fewer, sparser hits',
      },
      {
        key: 'invert',
        label: 'Invert',
        min: 0,
        max: 1,
        step: 1,
        unit: '',
        help: 'Flip black and white before finding hits',
      },
    ],
  },
  edge: {
    id: 'edge',
    label: 'Edge detection',
    musicalHelp: 'Higher sensitivity = more notes',
    defaults: { sensitivity: 62, thickness: 2 },
    sliders: [
      {
        key: 'sensitivity',
        label: 'Sensitivity',
        min: 0,
        max: 100,
        step: 1,
        unit: '',
        help: 'Higher sensitivity = more notes',
      },
      {
        key: 'thickness',
        label: 'Line thickness',
        min: 1,
        max: 8,
        step: 1,
        unit: 'px',
        help: 'Thicker lines before picking the lead',
      },
    ],
  },
  blur: {
    id: 'blur',
    label: 'Blur',
    musicalHelp: 'More blur = longer, smoother chords',
    defaults: { amount: 40, direction: 0 },
    sliders: [
      {
        key: 'amount',
        label: 'Amount',
        min: 0,
        max: 100,
        step: 1,
        unit: '',
        help: 'More blur = longer, smoother chords',
      },
      {
        key: 'direction',
        label: 'Direction',
        min: 0,
        max: 180,
        step: 1,
        unit: '°',
        help: 'Blur angle in degrees',
      },
    ],
  },
  posterize: {
    id: 'posterize',
    label: 'Posterize',
    musicalHelp: 'Fewer levels = simpler chord/bass moves',
    defaults: { levels: 4 },
    sliders: [
      {
        key: 'levels',
        label: 'Levels',
        min: 2,
        max: 8,
        step: 1,
        unit: '',
        help: 'Fewer levels = simpler chord/bass moves',
      },
    ],
  },
  halftone: {
    id: 'halftone',
    label: 'Halftone / dither',
    musicalHelp: 'Smaller dots = faster subdivisions',
    defaults: { dotSize: 6, angle: 45 },
    sliders: [
      {
        key: 'dotSize',
        label: 'Dot size',
        min: 1,
        max: 20,
        step: 1,
        unit: 'px',
        help: 'Smaller dots = faster subdivisions',
      },
      {
        key: 'angle',
        label: 'Angle',
        min: 0,
        max: 180,
        step: 1,
        unit: '°',
        help: 'Dither screen angle',
      },
    ],
  },
  highpass: {
    id: 'highpass',
    label: 'High-pass / sharpen',
    musicalHelp: 'More amount = brighter, busier shimmer',
    defaults: { radius: 3, amount: 50 },
    sliders: [
      {
        key: 'radius',
        label: 'Radius',
        min: 1,
        max: 12,
        step: 1,
        unit: 'px',
        help: 'Spread of the high-pass grain',
      },
      {
        key: 'amount',
        label: 'Amount',
        min: 0,
        max: 100,
        step: 1,
        unit: '',
        help: 'More amount = brighter, busier shimmer',
      },
    ],
  },
}

export const INSTRUMENTS: InstrumentDef[] = [
  {
    id: 'piano',
    label: 'Piano',
    role: 'melody',
    effect: 'edge',
    sourceHint: 'One clear subject, strong outlines',
  },
  {
    id: 'violin',
    label: 'Violin',
    role: 'melody',
    effect: 'edge',
    sourceHint: 'Flowing contours',
  },
  {
    id: 'arp-synth',
    label: 'Arp synth',
    role: 'melody',
    effect: 'halftone',
    sourceHint: 'Detailed, dotted patterns',
  },
  {
    id: 'strings',
    label: 'Strings',
    role: 'harmony',
    effect: 'blur',
    sourceHint: 'Soft gradients, sky, water',
  },
  {
    id: 'piano-chords',
    label: 'Piano chords',
    role: 'harmony',
    effect: 'posterize',
    sourceHint: 'A few distinct color regions',
  },
  {
    id: 'synth-bass',
    label: 'Synth bass',
    role: 'bass',
    effect: 'posterize',
    sourceHint: 'Large bold color blocks',
  },
  {
    id: 'upright-bass',
    label: 'Upright bass',
    role: 'bass',
    effect: 'posterize',
    sourceHint: 'Dark, heavy lower half',
  },
  {
    id: 'drum-kit',
    label: 'Drum kit',
    role: 'drums',
    effect: 'threshold',
    sourceHint: 'Repeating, high-contrast pattern',
  },
  {
    id: 'percussion',
    label: 'Percussion',
    role: 'drums',
    effect: 'threshold',
    sourceHint: 'Grids, tiles, fences',
  },
  {
    id: 'hi-hats',
    label: 'Hi-hats',
    role: 'drums',
    effect: 'halftone',
    sourceHint: 'Fine repeated texture',
  },
  {
    id: 'ambient-pad',
    label: 'Ambient pad',
    role: 'texture',
    effect: 'blur',
    sourceHint: 'Fog, haze, low detail',
  },
  {
    id: 'shimmer',
    label: 'Shimmer / noise',
    role: 'texture',
    effect: 'highpass',
    sourceHint: 'Grain, foliage, static',
  },
]

export const DEFAULT_INSTRUMENT: Record<Role, InstrumentId> = {
  melody: 'piano',
  harmony: 'strings',
  drums: 'drum-kit',
  bass: 'synth-bass',
  texture: 'ambient-pad',
}

export const ASPECTS: { id: AspectId; label: string }[] = [
  { id: '16:9', label: '16:9' },
  { id: '4:3', label: '4:3' },
  { id: '1:1', label: '1:1' },
  { id: '3:1', label: '3:1' },
  { id: 'match-first', label: 'Match first' },
]

export const FIT_MODES: { id: FitMode; label: string; hint: string }[] = [
  { id: 'crop', label: 'Crop to fill', hint: 'Fills the frame; edges may be cut' },
  { id: 'fit', label: 'Fit inside', hint: 'Empty bands are silent' },
  { id: 'stretch', label: 'Stretch', hint: 'Distorts to fill the frame' },
]

const instrumentsById = new Map(
  INSTRUMENTS.map((instrument) => [instrument.id, instrument]),
)

export function instrumentById(id: string): InstrumentDef | undefined {
  return instrumentsById.get(id as InstrumentId)
}

export function instrumentsForRole(role: Role): InstrumentDef[] {
  return INSTRUMENTS.filter((instrument) => instrument.role === role)
}

export function defaultParams(effectId: EffectId): Record<string, number> {
  return { ...EFFECTS[effectId].defaults }
}

export function applyRecommendation(layer: Layer): void {
  const instrument = instrumentById(layer.instrument)
  const effect = instrument?.effect ?? layer.effect
  layer.effect = effect
  layer.params = defaultParams(effect)
  layer.effectOverridden = false
}

export function recommendedWhy(instrumentId: InstrumentId): string {
  const instrument = instrumentById(instrumentId)
  if (!instrument) return ''
  const effect = EFFECTS[instrument.effect]
  return `${instrument.label} → ${effect.label}: ${instrument.sourceHint}`
}

export function emptyStateHint(role: Role): string {
  const instrument = instrumentById(DEFAULT_INSTRUMENT[role])
  const hint = instrument?.sourceHint ?? ''
  return hint ? `Looking for ${hint.charAt(0).toLowerCase()}${hint.slice(1)}` : ''
}

export function createEmptyLayer(role: Role): Layer {
  const instrument = DEFAULT_INSTRUMENT[role]
  const effect = instrumentById(instrument)?.effect ?? 'blur'
  return {
    role,
    imageId: null,
    fileName: null,
    instrument,
    effect,
    effectOverridden: false,
    effectEnabled: true,
    params: defaultParams(effect),
    muted: false,
    soloed: false,
    volume: DEFAULT_LAYER_VOLUME,
    analysis: null,
    notes: [],
  }
}

export function createEmptyProject(): Project {
  const now = Date.now()
  const layers = {
    melody: createEmptyLayer('melody'),
    harmony: createEmptyLayer('harmony'),
    drums: createEmptyLayer('drums'),
    bass: createEmptyLayer('bass'),
    texture: createEmptyLayer('texture'),
  } satisfies Record<Role, Layer>

  return {
    id: crypto.randomUUID(),
    name: DEFAULT_NAME,
    createdAt: now,
    updatedAt: now,
    bars: DEFAULT_BARS,
    bpm: DEFAULT_BPM,
    key: { ...DEFAULT_KEY },
    keySuggested: { ...DEFAULT_KEY },
    aspect: DEFAULT_ASPECT,
    fit: DEFAULT_FIT,
    layers,
  }
}
