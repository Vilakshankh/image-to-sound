import { Switch as BaseSwitch } from '@base-ui/react/switch'
import type { ComponentProps } from 'react'
import { withClass } from '../../lib/cn'
import { focusRing } from './styles'

function Root({
  className,
  children,
  ...props
}: ComponentProps<typeof BaseSwitch.Root>) {
  return (
    <BaseSwitch.Root
      className={withClass(
        `flex h-5 w-9 shrink-0 border border-line bg-surface p-0.5 transition-colors duration-150 data-checked:border-white data-checked:bg-white ${focusRing}`,
        className,
      )}
      {...props}
    >
      {children ?? <Thumb />}
    </BaseSwitch.Root>
  )
}

function Thumb({
  className,
  ...props
}: ComponentProps<typeof BaseSwitch.Thumb>) {
  return (
    <BaseSwitch.Thumb
      className={withClass(
        'size-3.5 bg-white transition-[translate,background-color] duration-150 data-checked:translate-x-4 data-checked:bg-black',
        className,
      )}
      {...props}
    />
  )
}

export const Switch = {
  Root,
  Thumb,
}
