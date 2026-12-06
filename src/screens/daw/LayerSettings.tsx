import { WhyBubble } from '../../components/WhyBubble'
import { Button } from '../../components/ui/button'
import { Menu } from '../../components/ui/menu'
import { Select } from '../../components/ui/select'
import { Slider } from '../../components/ui/slider'
import {
  EFFECTS,
  instrumentsForRole,
  recommendedWhy,
  ROLE_LABELS,
  ROLES,
  instrumentById,
} from '../../mappings'
import type { EffectId, InstrumentId, Layer, Role } from '../../types'

const EFFECT_LIST = Object.values(EFFECTS)

function formatParam(value: number, unit: string) {
  if (unit) return `${value} ${unit}`
  return String(value)
}

export function LayerSettings({
  layer,
  imageUrl,
  onInstrument,
  onEffect,
  params,
  onParamPreview,
  onParamCommit,
  onReset,
  onChangeRole,
}: {
  layer: Layer
  imageUrl?: string
  onInstrument: (id: InstrumentId) => void
  onEffect: (id: EffectId) => void
  params: Record<string, number>
  onParamPreview: (key: string, value: number) => void
  onParamCommit: (key: string, value: number) => void
  onReset: () => void
  onChangeRole: (to: Role) => void
}) {
  const instruments = instrumentsForRole(layer.role)
  const instrumentItems = instruments.map((item) => ({
    label: item.label,
    value: item.id,
  }))
  const effectItems = EFFECT_LIST.map((effect) => ({
    label: effect.label,
    value: effect.id,
  }))
  const recommended = instrumentById(layer.instrument)?.effect
  const effectDef = EFFECTS[layer.effect]
  const isRecommended = recommended === layer.effect

  return (
    <aside
      aria-label="Layer settings"
      className="flex h-[460px] min-w-0 flex-[1_1_340px] flex-col gap-3.5 overflow-auto border border-line bg-surface p-4"
    >
      <h2 className="font-display text-lg tracking-tight">Layer settings</h2>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="size-8 shrink-0 overflow-hidden bg-raised">
            {imageUrl ? (
              <img src={imageUrl} alt="" className="size-full object-cover" />
            ) : null}
          </div>
          <strong className="text-[15px] font-medium">
            {ROLE_LABELS[layer.role]}
          </strong>
        </div>
        <Menu.Root>
          <Menu.Trigger className="h-8 border-0 bg-transparent px-2 text-[13px] text-ink underline-offset-2 hover:underline">
            Change role
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner align="end">
              <Menu.Popup>
                {ROLES.map((role) => (
                  <Menu.Item
                    key={role}
                    disabled={role === layer.role}
                    onClick={() => onChangeRole(role)}
                  >
                    {ROLE_LABELS[role]}
                  </Menu.Item>
                ))}
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </div>

      <label className="flex flex-col gap-1 text-xs text-muted">
        Instrument (for {ROLE_LABELS[layer.role]})
        <Select.Root
          items={instrumentItems}
          value={layer.instrument}
          onValueChange={(value) => {
            if (typeof value === 'string') onInstrument(value as InstrumentId)
          }}
        >
          <Select.Trigger className="h-11 min-w-0 w-full">
            <Select.Value />
            <Select.Icon />
          </Select.Trigger>
          <Select.Portal>
            <Select.Positioner>
              <Select.Popup>
                <Select.List>
                  {instrumentItems.map((item) => (
                    <Select.Item key={item.value} value={item.value}>
                      {item.label}
                    </Select.Item>
                  ))}
                </Select.List>
              </Select.Popup>
            </Select.Positioner>
          </Select.Portal>
        </Select.Root>
      </label>

      <label className="flex flex-col gap-1 text-xs text-muted">
        <span className="flex items-center justify-between gap-2">
          Image effect
          <span className="inline-flex items-center gap-0.5">
            {isRecommended ? (
              <span className="bg-gray-800 px-2 py-0.5 text-[11px] text-ink">
                Recommended for {instrumentById(layer.instrument)?.label}
              </span>
            ) : null}
            <WhyBubble label="Why this suggestion">
              {recommendedWhy(layer.instrument)}
            </WhyBubble>
          </span>
        </span>
        <Select.Root
          items={effectItems}
          value={layer.effect}
          onValueChange={(value) => {
            if (typeof value === 'string') onEffect(value as EffectId)
          }}
        >
          <Select.Trigger className="h-11 min-w-0 w-full">
            <Select.Value />
            <Select.Icon />
          </Select.Trigger>
          <Select.Portal>
            <Select.Positioner>
              <Select.Popup>
                <Select.List>
                  {effectItems.map((item) => (
                    <Select.Item key={item.value} value={item.value}>
                      {item.label}
                    </Select.Item>
                  ))}
                </Select.List>
              </Select.Popup>
            </Select.Positioner>
          </Select.Portal>
        </Select.Root>
      </label>

      <div className="flex flex-col gap-3 border-t border-line pt-3">
        {effectDef.sliders.map((slider) => {
          const value = params[slider.key] ?? slider.min
          return (
            <Slider.Root
              key={slider.key}
              className="grid w-full grid-cols-[1fr_auto] gap-x-2"
              value={value}
              min={slider.min}
              max={slider.max}
              step={slider.step}
              onValueChange={(next) => {
                onParamPreview(slider.key, typeof next === 'number' ? next : next[0])
              }}
              onValueCommitted={(next) => {
                onParamCommit(slider.key, typeof next === 'number' ? next : next[0])
              }}
            >
              <Slider.Label>{slider.label}</Slider.Label>
              <span className="text-sm text-muted">
                {formatParam(value, slider.unit)}
              </span>
              <Slider.Control className="col-span-2 py-2">
                <Slider.Track>
                  <Slider.Indicator />
                  <Slider.Thumb aria-label={slider.label} />
                </Slider.Track>
              </Slider.Control>
              {slider.help ? (
                <span className="col-span-2 text-xs text-muted">{slider.help}</span>
              ) : null}
            </Slider.Root>
          )
        })}
        {layer.effectOverridden ? (
          <Button variant="outline" onClick={onReset}>
            Reset to recommended
          </Button>
        ) : null}
      </div>
      <p className="text-xs text-muted">
        Image updates while you drag. Notes regenerate on release; you hear them
        from the next bar.
      </p>
    </aside>
  )
}
