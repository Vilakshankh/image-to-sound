import { Popover as BasePopover } from '@base-ui/react/popover'
import type { ComponentProps } from 'react'
import { withClass } from '../../lib/cn'
import { control, popup } from './styles'

function Trigger({
  className,
  ...props
}: ComponentProps<typeof BasePopover.Trigger>) {
  return (
    <BasePopover.Trigger
      className={withClass(control, className)}
      {...props}
    />
  )
}

function Popup({
  className,
  ...props
}: ComponentProps<typeof BasePopover.Popup>) {
  return (
    <BasePopover.Popup
      className={withClass(
        `relative flex max-w-[500px] flex-col gap-1 p-3 ${popup}`,
        className,
      )}
      {...props}
    />
  )
}

function Positioner({
  className,
  sideOffset = 8,
  ...props
}: ComponentProps<typeof BasePopover.Positioner>) {
  return (
    <BasePopover.Positioner
      className={withClass('z-50', className)}
      sideOffset={sideOffset}
      {...props}
    />
  )
}

function Arrow({
  className,
  ...props
}: ComponentProps<typeof BasePopover.Arrow>) {
  return (
    <BasePopover.Arrow
      className={withClass(
        "relative block h-1.5 w-3 overflow-clip data-[side=bottom]:top-[-6px] data-[side=left]:right-[-9px] data-[side=left]:rotate-90 data-[side=right]:left-[-9px] data-[side=right]:-rotate-90 data-[side=top]:bottom-[-6px] data-[side=top]:rotate-180 before:absolute before:bottom-0 before:left-1/2 before:h-[calc(6px*sqrt(2))] before:w-[calc(6px*sqrt(2))] before:border before:border-line before:bg-raised before:content-[''] before:[transform:translate(-50%,50%)_rotate(45deg)]",
        className,
      )}
      {...props}
    />
  )
}

function Title({
  className,
  ...props
}: ComponentProps<typeof BasePopover.Title>) {
  return (
    <BasePopover.Title
      className={withClass('text-sm font-bold text-ink', className)}
      {...props}
    />
  )
}

function Description({
  className,
  ...props
}: ComponentProps<typeof BasePopover.Description>) {
  return (
    <BasePopover.Description
      className={withClass('text-sm text-muted', className)}
      {...props}
    />
  )
}

export const Popover = {
  Root: BasePopover.Root,
  Trigger,
  Portal: BasePopover.Portal,
  Backdrop: BasePopover.Backdrop,
  Positioner,
  Popup,
  Arrow,
  Title,
  Description,
  Close: BasePopover.Close,
}
