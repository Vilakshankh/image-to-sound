import { Button } from '../../components/ui/button'
import { cn } from '../../lib/cn'
import { formatSecondsLabel } from '../../lib/time'
import { ASPECTS, FIT_MODES } from '../../mappings'
import type { AspectId, FitMode } from '../../types'

function FitDiagram({ mode }: { mode: FitMode }) {
  return (
    <svg
      width="72"
      height="40"
      viewBox="0 0 72 40"
      aria-hidden="true"
      className="shrink-0 bg-gray-800"
    >
      {mode === 'crop' ? (
        <circle cx="36" cy="20" r="26" className="fill-gray-500" />
      ) : null}
      {mode === 'fit' ? (
        <>
          <rect x="0" y="0" width="16" height="40" className="fill-gray-700" />
          <rect x="56" y="0" width="16" height="40" className="fill-gray-700" />
          <circle cx="36" cy="20" r="18" className="fill-gray-500" />
        </>
      ) : null}
      {mode === 'stretch' ? (
        <ellipse cx="36" cy="20" rx="34" ry="18" className="fill-gray-500" />
      ) : null}
    </svg>
  )
}

export function FramingPanel({
  aspect,
  fit,
  bars,
  bpm,
  durationSeconds,
  onAspect,
  onFit,
  onBars,
  onBpm,
}: {
  aspect: AspectId
  fit: FitMode
  bars: number
  bpm: number
  durationSeconds: number
  onAspect: (aspect: AspectId) => void
  onFit: (fit: FitMode) => void
  onBars: (bars: number) => void
  onBpm: (bpm: number) => void
}) {
  return (
    <aside className="flex w-full max-w-[360px] shrink-0 flex-col gap-5 self-start border border-line bg-surface p-5">
      <div>
        <h2 className="font-display text-xl tracking-tight">Framing</h2>
        <p className="mt-1 text-[13px] text-muted">
          Every image gets one shape and spans the whole song.
        </p>
      </div>

      <fieldset className="flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 font-medium">Aspect ratio</legend>
        <div className="flex flex-wrap gap-1.5">
          {ASPECTS.map((option) => (
            <Button
              key={option.id}
              type="button"
              variant={aspect === option.id ? 'solid' : 'outline'}
              size="lg"
              className="px-3"
              aria-pressed={aspect === option.id}
              onClick={() => onAspect(option.id)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 font-medium">Fit mode (all images)</legend>
        <div role="radiogroup" aria-label="Fit mode" className="flex flex-col gap-2">
          {FIT_MODES.map((option) => {
            const selected = fit === option.id
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                className={cn(
                  'flex items-center gap-3 border p-2.5 text-left',
                  selected ? 'border-white bg-raised' : 'border-line bg-surface hover:bg-raised',
                )}
                onClick={() => onFit(option.id)}
              >
                <FitDiagram mode={option.id} />
                <span className="flex flex-col">
                  <strong className="font-medium">{option.label}</strong>
                  <span className="text-xs text-muted">{option.hint}</span>
                </span>
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 font-medium">Song length</legend>
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex items-center gap-1.5 text-sm text-muted">
            Bars
            <input
              type="number"
              min={1}
              step={1}
              value={bars}
              className="h-10 w-[70px] border border-line bg-page px-2 text-[15px] text-ink"
              onChange={(event) => {
                const next = Number(event.target.value)
                if (Number.isFinite(next) && next >= 1) onBars(next)
              }}
            />
          </label>
          <label className="flex items-center gap-1.5 text-sm text-muted">
            BPM
            <input
              type="number"
              min={1}
              step={1}
              value={bpm}
              className="h-10 w-[70px] border border-line bg-page px-2 text-[15px] text-ink"
              onChange={(event) => {
                const next = Number(event.target.value)
                if (Number.isFinite(next) && next >= 1) onBpm(next)
              }}
            />
          </label>
          <strong className="font-medium">= {formatSecondsLabel(durationSeconds)}</strong>
        </div>
        <span className="text-xs text-muted">
          Every image spans the full song once. No looping in V1.
        </span>
      </fieldset>
    </aside>
  )
}
