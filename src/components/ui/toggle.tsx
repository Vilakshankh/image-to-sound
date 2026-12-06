import { Toggle as BaseToggle } from '@base-ui/react/toggle'
import type { ComponentProps } from 'react'
import { withClass } from '../../lib/cn'
import { focusRing } from './styles'

export function Toggle({
  className,
  ...props
}: ComponentProps<typeof BaseToggle>) {
  return (
    <BaseToggle
      className={withClass(
        `inline-flex h-8 items-center justify-center gap-2 rounded-none border border-line bg-transparent px-3 text-sm font-normal leading-none whitespace-nowrap text-ink select-none hover:not-data-disabled:bg-raised active:not-data-disabled:bg-overlay data-pressed:border-white data-pressed:bg-white data-pressed:text-black data-disabled:border-gray-600 data-disabled:text-gray-500 ${focusRing}`,
        className,
      )}
      {...props}
    />
  )
}
