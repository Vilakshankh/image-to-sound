import { Button as BaseButton } from '@base-ui/react/button'
import type { ComponentProps } from 'react'
import { withClass } from '../../lib/cn'
import { focusRing } from './styles'

const variants = {
  solid:
    `inline-flex items-center justify-center gap-2 rounded-none border border-white bg-white text-sm font-normal leading-none whitespace-nowrap text-black select-none hover:not-data-disabled:bg-gray-200 active:not-data-disabled:bg-gray-300 data-disabled:border-gray-600 data-disabled:bg-gray-700 data-disabled:text-gray-400 disabled:border-gray-600 disabled:bg-gray-700 disabled:text-gray-400 ${focusRing}`,
  outline:
    `inline-flex items-center justify-center gap-2 rounded-none border border-line bg-transparent text-sm font-normal leading-none whitespace-nowrap text-ink select-none hover:not-data-disabled:bg-raised active:not-data-disabled:bg-overlay data-disabled:border-gray-600 data-disabled:text-gray-500 disabled:border-gray-600 disabled:text-gray-500 ${focusRing}`,
  ghost:
    `inline-flex items-center justify-center gap-2 rounded-none border border-transparent bg-transparent text-sm font-normal leading-none whitespace-nowrap text-ink select-none hover:not-data-disabled:bg-raised active:not-data-disabled:bg-overlay data-disabled:text-gray-500 disabled:text-gray-500 ${focusRing}`,
} as const

const sizes = {
  sm: 'h-8 px-3',
  lg: 'h-10 px-5',
} as const

type ButtonProps = ComponentProps<typeof BaseButton> & {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
}

export function Button({
  className,
  variant = 'solid',
  size = 'sm',
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      className={withClass(`${variants[variant]} ${sizes[size]}`, className)}
      {...props}
    />
  )
}
