import { Button } from '../../components/ui/button'
import { Select } from '../../components/ui/select'
import { Slider } from '../../components/ui/slider'
import { Switch } from '../../components/ui/switch'
import { Toggle } from '../../components/ui/toggle'
import { WhyBubble } from '../../components/WhyBubble'
import { cn } from '../../lib/cn'
import { formatClock } from '../../lib/time'
import { whyForKey } from '../../lib/why'
import {
  EFFECTS,
  instrumentById,
  ROLE_LABELS,
  TONIC_NAMES,
} from '../../mappings'
import {
  layerVolume,
  type Layer,
  type Mode,
  type Project,
  type Role,
  type Tonic,
} from '../../types'
import { ClipMarks } from './ClipMarks'
import { Playhead } from './Playhead'

const KEY_ITEMS = TONIC_NAMES.flatMap((name, tonic) =>
  (['major', 'minor'] as const).map((mode) => ({
    value: `${tonic}:${mode}`,
    label: `${name} ${mode}`,
  })),
)

function sliderNumber(next: number | readonly number[]): number {
  return typeof next === 'number' ? next : (next[0] ?? 0)
}

function seekFromClick(
  event: { currentTarget: HTMLElement; clientX: number },
  duration: number,
  onSeek: (seconds: number) => void,
) {
  const box = event.currentTarget.getBoundingClientRect()
  if (box.width === 0 || duration <= 0) return
  onSeek(((event.clientX - box.left) / box.width) * duration)
}

export function Timeline({
  project,
  tracks,
  selectedRole,
  imageUrls,
  playing,
  seconds,
  duration,
  ratio,
  bar,
  metronome,
  regenHint,
  onPlay,
  onStop,
  onSeek,
  onSelect,
  onMute,
  onSolo,
  onVolume,
  onVolumeCommit,
  onBpm,
  onMetronome,
  onKey,
}: {
  project: Project
  tracks: Layer[]
  selectedRole: Role | null
  imageUrls: Record<string, string>
  playing: boolean
  seconds: number
  duration: number
  ratio: number
  bar: number
  metronome: boolean
  regenHint?: boolean
  onPlay: () => void
  onStop: () => void
  onSeek: (seconds: number) => void
  onSelect: (role: Role) => void
  onMute: (role: Role, muted: boolean) => void
  onSolo: (role: Role, soloed: boolean) => void
  onVolume: (role: Role, volume: number) => void
  onVolumeCommit: (role: Role, volume: number) => void
  onBpm: (bpm: number) => void
  onMetronome: (on: boolean) => void
  onKey: (tonic: Tonic, mode: Mode) => void
}) {
  const keyValue = `${project.key.tonic}:${project.key.mode}`
  const suggested = `${TONIC_NAMES[project.keySuggested.tonic]} ${project.keySuggested.mode}`
  const bars = Array.from({ length: project.bars }, (_, i) => i + 1)
  const keyWhy = whyForKey(
    project.keySuggested,
    tracks
      .map((layer) => layer.analysis)
      .filter((analysis) => analysis !== null),
  )

  return (
    <section
      aria-label="DAW"
      data-transport={playing ? 'started' : 'stopped'}
      className="mx-3 mb-3 flex min-h-[280px] flex-1 flex-col overflow-hidden border border-line bg-surface"
    >
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-4 border-b border-line px-4 py-2">
        <div className="flex items-center gap-3.5">
          <div className="flex gap-1.5">
            <Button
              aria-label="Play"
              className="size-10 px-0"
              disabled={playing}
              onClick={onPlay}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M3 1l10 6-10 6z" fill="currentColor" />
              </svg>
            </Button>
            <Button
              variant="outline"
              aria-label="Stop"
              className="size-10 px-0"
              onClick={onStop}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <rect width="12" height="12" fill="currentColor" />
              </svg>
            </Button>
          </div>
          <span className="font-semibold tabular-nums">
            Bar {bar} of {project.bars} · {formatClock(seconds)} /{' '}
            {formatClock(duration)}
          </span>
          {regenHint ? (
            <span className="text-xs text-muted" aria-live="polite">
              Notes update next bar
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-1.5 text-[13px] text-muted">
            BPM
            <input
              type="number"
              min={1}
              value={project.bpm}
              className="h-9 w-16 border border-line bg-page px-2 text-[15px] text-ink"
              onChange={(event) => {
                const next = Number(event.target.value)
                if (Number.isFinite(next) && next >= 1) onBpm(next)
              }}
            />
          </label>
          <label className="flex items-center gap-2 text-[13px] text-muted">
            Metronome
            <Switch.Root
              checked={metronome}
              onCheckedChange={onMetronome}
              aria-label="Metronome"
            />
          </label>
          <label className="flex items-center gap-1.5 text-[13px] text-muted">
            Key
            <Select.Root
              items={KEY_ITEMS}
              value={keyValue}
              onValueChange={(value) => {
                if (typeof value !== 'string') return
                const [tonic, mode] = value.split(':')
                onKey(Number(tonic) as Tonic, mode as Mode)
              }}
            >
              <Select.Trigger className="h-9 min-w-36">
                <Select.Value />
                <Select.Icon />
              </Select.Trigger>
              <Select.Portal>
                <Select.Positioner>
                  <Select.Popup>
                    <Select.List>
                      {KEY_ITEMS.map((item) => (
                        <Select.Item key={item.value} value={item.value}>
                          {item.label}
                        </Select.Item>
                      ))}
                    </Select.List>
                  </Select.Popup>
                </Select.Positioner>
              </Select.Portal>
            </Select.Root>
            <span className="inline-flex items-center gap-0.5 text-xs text-muted">
              Suggested {suggested}
              <WhyBubble label="Why this suggestion">{keyWhy}</WhyBubble>
            </span>
          </label>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="w-[310px] shrink-0 border-r border-line">
          <div className="h-[26px] border-b border-line px-3 py-1 text-xs text-muted">
            Layers
          </div>
          {tracks.map((layer) => {
            const selected = layer.role === selectedRole
            const inst = instrumentById(layer.instrument)
            const url = layer.imageId ? imageUrls[layer.imageId] : undefined
            return (
              <div
                key={layer.role}
                className={cn(
                  'flex h-[72px] items-center gap-2.5 border-b border-line px-3',
                  selected && 'bg-raised',
                )}
              >
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  onClick={() => onSelect(layer.role)}
                >
                  <div className="size-10 shrink-0 overflow-hidden bg-overlay">
                    {url ? (
                      <img src={url} alt="" className="size-full object-cover" />
                    ) : null}
                  </div>
                  <span className="min-w-0">
                    <span className="block font-medium">
                      {ROLE_LABELS[layer.role]}
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {inst?.label} · {EFFECTS[layer.effect].label}
                    </span>
                  </span>
                </button>
                <Slider.Root
                  className="w-[72px]"
                  aria-label="Volume"
                  min={0}
                  max={1}
                  step={0.01}
                  value={layerVolume(layer)}
                  onValueChange={(next) => {
                    onVolume(layer.role, sliderNumber(next))
                  }}
                  onValueCommitted={(next) => {
                    onVolumeCommit(layer.role, sliderNumber(next))
                  }}
                >
                  <Slider.Control
                    className="py-1"
                    onPointerDown={(event) => event.stopPropagation()}
                  >
                    <Slider.Track>
                      <Slider.Indicator />
                      <Slider.Thumb aria-label="Volume" className="size-3" />
                    </Slider.Track>
                  </Slider.Control>
                </Slider.Root>
                <Toggle
                  pressed={layer.muted}
                  aria-label="Mute"
                  className="size-[30px] px-0 text-xs font-semibold"
                  onPressedChange={(pressed) => onMute(layer.role, pressed)}
                >
                  M
                </Toggle>
                <Toggle
                  pressed={layer.soloed}
                  aria-label="Solo"
                  className="size-[30px] px-0 text-xs font-semibold"
                  onPressedChange={(pressed) => onSolo(layer.role, pressed)}
                >
                  S
                </Toggle>
              </div>
            )
          })}
        </div>
        <div className="relative min-w-0 flex-1">
          <div
            className="flex h-[26px] border-b border-line text-[11px] text-muted"
            onClick={(event) => seekFromClick(event, duration, onSeek)}
          >
            {bars.map((n) => (
              <div
                key={n}
                className="flex-1 border-l border-line px-1 py-1.5"
              >
                {n}
              </div>
            ))}
          </div>
          {tracks.map((layer) => {
            const selected = layer.role === selectedRole
            return (
              <button
                key={layer.role}
                type="button"
                className={cn(
                  'relative block h-[72px] w-full border-b border-line text-left',
                  selected && 'bg-raised',
                )}
                onClick={(event) => {
                  onSelect(layer.role)
                  seekFromClick(event, duration, onSeek)
                }}
              >
                <ClipMarks notes={layer.notes} bars={project.bars} />
              </button>
            )
          })}
          <Playhead ratio={ratio} bar={bar} />
        </div>
      </div>
    </section>
  )
}
