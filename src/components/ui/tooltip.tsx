import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import type { ComponentProps } from 'react'
import { withClass } from '../../lib/cn'
import { popup } from './styles'

function Trigger({
  className,
  ...props
}: ComponentProps<typeof BaseTooltip.Trigger>) {
  return (
    <BaseTooltip.Trigger
      className={withClass(
        'inline-flex size-8 items-center justify-center border-0 bg-transparent text-ink select-none hover:bg-raised data-popup-open:bg-raised',
        className,
      )}
      {...props}
    />
  )
}

function Popup({
  className,
  ...props
}: ComponentProps<typeof BaseTooltip.Popup>) {
  return (
    <BaseTooltip.Popup
      className={withClass(
        `relative flex flex-col px-2 py-1 text-sm ${popup}`,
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
}: ComponentProps<typeof BaseTooltip.Positioner>) {
  return (
    <BaseTooltip.Positioner
      className={withClass('z-50', className)}
      sideOffset={sideOffset}
      {...props}
    />
  )
}

function Arrow({
  className,
  ...props
}: ComponentProps<typeof BaseTooltip.Arrow>) {
  return (
    <BaseTooltip.Arrow
      className={withClass(
        "relative block h-1.5 w-3 overflow-clip data-[side=bottom]:top-[-6px] data-[side=left]:right-[-9px] data-[side=left]:rotate-90 data-[side=right]:left-[-9px] data-[side=right]:-rotate-90 data-[side=top]:bottom-[-6px] data-[side=top]:rotate-180 before:absolute before:bottom-0 before:left-1/2 before:h-[calc(6px*sqrt(2))] before:w-[calc(6px*sqrt(2))] before:border before:border-line before:bg-raised before:content-[''] before:[transform:translate(-50%,50%)_rotate(45deg)]",
        className,
      )}
      {...props}
    />
  )
}

export const Tooltip = {
  Provider: BaseTooltip.Provider,
  Root: BaseTooltip.Root,
  Trigger,
  Portal: BaseTooltip.Portal,
  Positioner,
  Popup,
  Arrow,
}
