import { Slider as BaseSlider } from '@base-ui/react/slider'
import type { ComponentProps } from 'react'
import { withClass } from '../../lib/cn'
import { focusRing } from './styles'

function Root({
  className,
  ...props
}: ComponentProps<typeof BaseSlider.Root>) {
  return (
    <BaseSlider.Root
      className={withClass('flex w-56 flex-col', className)}
      {...props}
    />
  )
}

function Control({
  className,
  ...props
}: ComponentProps<typeof BaseSlider.Control>) {
  return (
    <BaseSlider.Control
      className={withClass(
        'flex w-full touch-none items-center py-3 select-none',
        className,
      )}
      {...props}
    />
  )
}

function Track({
  className,
  ...props
}: ComponentProps<typeof BaseSlider.Track>) {
  return (
    <BaseSlider.Track
      className={withClass('h-1 w-full bg-gray-800 select-none', className)}
      {...props}
    />
  )
}

function Indicator({
  className,
  ...props
}: ComponentProps<typeof BaseSlider.Indicator>) {
  return (
    <BaseSlider.Indicator
      className={withClass('bg-white select-none', className)}
      {...props}
    />
  )
}

function Thumb({
  className,
  ...props
}: ComponentProps<typeof BaseSlider.Thumb>) {
  return (
    <BaseSlider.Thumb
      className={withClass(
        `size-4 border border-white bg-black select-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-white ${focusRing}`,
        className,
      )}
      {...props}
    />
  )
}

function Label({
  className,
  ...props
}: ComponentProps<typeof BaseSlider.Label>) {
  return (
    <BaseSlider.Label
      className={withClass('cursor-default text-sm text-ink', className)}
      {...props}
    />
  )
}

function Value({
  className,
  ...props
}: ComponentProps<typeof BaseSlider.Value>) {
  return (
    <BaseSlider.Value
      className={withClass('text-sm text-muted', className)}
      {...props}
    />
  )
}

export const Slider = {
  Root,
  Label,
  Value,
  Control,
  Track,
  Indicator,
  Thumb,
}
