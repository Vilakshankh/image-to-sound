import { Button as BaseButton } from '@base-ui/react/button'
import type { ComponentProps } from 'react'
import { withClass } from '../../lib/cn'
import { focusRing } from './styles'

const variants = {
  solid:
    `inline-flex h-8 items-center justify-center gap-2 rounded-none border border-white bg-white px-3 text-sm font-normal leading-none whitespace-nowrap text-black select-none hover:not-data-disabled:bg-gray-200 active:not-data-disabled:bg-gray-300 data-disabled:border-gray-600 data-disabled:bg-gray-700 data-disabled:text-gray-400 disabled:border-gray-600 disabled:bg-gray-700 disabled:text-gray-400 ${focusRing}`,
  outline:
    `inline-flex h-8 items-center justify-center gap-2 rounded-none border border-line bg-transparent px-3 text-sm font-normal leading-none whitespace-nowrap text-ink select-none hover:not-data-disabled:bg-raised active:not-data-disabled:bg-overlay data-disabled:border-gray-600 data-disabled:text-gray-500 disabled:border-gray-600 disabled:text-gray-500 ${focusRing}`,
  ghost:
    `inline-flex h-8 items-center justify-center gap-2 rounded-none border border-transparent bg-transparent px-3 text-sm font-normal leading-none whitespace-nowrap text-ink select-none hover:not-data-disabled:bg-raised active:not-data-disabled:bg-overlay data-disabled:text-gray-500 disabled:text-gray-500 ${focusRing}`,
} as const

type ButtonProps = ComponentProps<typeof BaseButton> & {
  variant?: keyof typeof variants
}

export function Button({
  className,
  variant = 'solid',
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      className={withClass(variants[variant], className)}
      {...props}
    />
  )
}
