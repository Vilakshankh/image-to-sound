import { Toggle } from '../../components/ui/toggle'
import { cn } from '../../lib/cn'

export function FocusToggle({
  on,
  onChange,
  className,
}: {
  on: boolean
  onChange: (on: boolean) => void
  className?: string
}) {
  return (
    <Toggle
      pressed={on}
      aria-label="Focus mode"
      aria-pressed={on}
      data-focus-toggle={on ? 'on' : 'off'}
      className={cn('h-8 px-3', className)}
      onPressedChange={onChange}
    >
      Focus
    </Toggle>
  )
}
