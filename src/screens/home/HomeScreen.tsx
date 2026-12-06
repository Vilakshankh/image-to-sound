import { Button } from '../../components/ui/button'
import { Menu } from '../../components/ui/menu'
import { Popover } from '../../components/ui/popover'
import { Select } from '../../components/ui/select'
import { Slider } from '../../components/ui/slider'
import { Switch } from '../../components/ui/switch'
import { Toggle } from '../../components/ui/toggle'
import { Tooltip } from '../../components/ui/tooltip'
import { PlaceholderNav } from '../PlaceholderNav'

const instruments = [
  { label: 'Piano', value: 'piano' },
  { label: 'Strings', value: 'strings' },
  { label: 'Drum kit', value: 'drums' },
]

export function HomeScreen() {
  return (
    <div className="min-h-dvh bg-page text-ink">
      <PlaceholderNav current="Home" />
      <main className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-10">
        <div>
          <p className="font-display text-3xl tracking-tight">Home</p>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Placeholder for the Projects gallery. Route is{' '}
            <code className="text-ink">/</code>. This is not the real Home
            screen.
          </p>
        </div>

        <section className="border border-line bg-surface p-5">
          <p className="text-sm font-medium">Scaffold primitives</p>
          <p className="mt-1 mb-5 text-sm text-muted">
            Base UI wrappers in black / gray / white. Delete this panel when
            Home is implemented.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button>Solid</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Toggle defaultPressed>Toggle</Toggle>
            <label className="flex items-center gap-2 text-sm">
              <Switch.Root defaultChecked aria-label="Metronome" />
              Switch
            </label>
            <Select.Root items={instruments} defaultValue="piano">
              <Select.Trigger aria-label="Instrument">
                <Select.Value />
                <Select.Icon />
              </Select.Trigger>
              <Select.Portal>
                <Select.Positioner>
                  <Select.Popup>
                    <Select.List>
                      {instruments.map((item) => (
                        <Select.Item key={item.value} value={item.value}>
                          {item.label}
                        </Select.Item>
                      ))}
                    </Select.List>
                  </Select.Popup>
                </Select.Positioner>
              </Select.Portal>
            </Select.Root>
            <Menu.Root>
              <Menu.Trigger>Menu</Menu.Trigger>
              <Menu.Portal>
                <Menu.Positioner>
                  <Menu.Popup>
                    <Menu.Item>Melody</Menu.Item>
                    <Menu.Item>Harmony</Menu.Item>
                    <Menu.Separator />
                    <Menu.Item>Drums</Menu.Item>
                  </Menu.Popup>
                </Menu.Positioner>
              </Menu.Portal>
            </Menu.Root>
            <Popover.Root>
              <Popover.Trigger>Popover</Popover.Trigger>
              <Popover.Portal>
                <Popover.Positioner>
                  <Popover.Popup>
                    <Popover.Title>Why this fit</Popover.Title>
                    <Popover.Description>
                      Neutrals-only chrome. Images keep their own color later.
                    </Popover.Description>
                  </Popover.Popup>
                </Popover.Positioner>
              </Popover.Portal>
            </Popover.Root>
            <Tooltip.Root>
              <Tooltip.Trigger aria-label="Info">i</Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Positioner>
                  <Tooltip.Popup>Info icon stays gray, not blue.</Tooltip.Popup>
                </Tooltip.Positioner>
              </Tooltip.Portal>
            </Tooltip.Root>
          </div>
          <div className="mt-6 max-w-xs">
            <Slider.Root defaultValue={62}>
              <div className="flex justify-between">
                <Slider.Label>Sensitivity</Slider.Label>
                <Slider.Value />
              </div>
              <Slider.Control>
                <Slider.Track>
                  <Slider.Indicator />
                  <Slider.Thumb aria-label="Sensitivity" />
                </Slider.Track>
              </Slider.Control>
            </Slider.Root>
          </div>
        </section>
      </main>
    </div>
  )
}
