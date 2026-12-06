import { Select as BaseSelect } from '@base-ui/react/select'
import type { ComponentProps } from 'react'
import { withClass } from '../../lib/cn'
import { CaretUpDownIcon, CheckIcon } from './icons'
import { control, item, popup } from './styles'

function Icon({
  children,
  ...props
}: ComponentProps<typeof BaseSelect.Icon>) {
  return (
    <BaseSelect.Icon {...props}>
      {children ?? <CaretUpDownIcon />}
    </BaseSelect.Icon>
  )
}

function Trigger({
  className,
  children,
  ...props
}: ComponentProps<typeof BaseSelect.Trigger>) {
  return (
    <BaseSelect.Trigger
      className={withClass(
        `${control} min-w-40 justify-between gap-3 pl-2 pr-1`,
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <Value />
          <Icon />
        </>
      )}
    </BaseSelect.Trigger>
  )
}

function Value({
  className,
  ...props
}: ComponentProps<typeof BaseSelect.Value>) {
  return (
    <BaseSelect.Value
      className={withClass('data-placeholder:text-muted', className)}
      {...props}
    />
  )
}

function Popup({
  className,
  ...props
}: ComponentProps<typeof BaseSelect.Popup>) {
  return (
    <BaseSelect.Popup
      className={withClass(
        `group min-w-[var(--anchor-width)] ${popup}`,
        className,
      )}
      {...props}
    />
  )
}

function List({
  className,
  ...props
}: ComponentProps<typeof BaseSelect.List>) {
  return (
    <BaseSelect.List
      className={withClass(
        'relative max-h-[var(--available-height)] overflow-y-auto py-1',
        className,
      )}
      {...props}
    />
  )
}

function Item({
  className,
  children,
  ...props
}: ComponentProps<typeof BaseSelect.Item>) {
  return (
    <BaseSelect.Item
      className={withClass(
        `grid grid-cols-[1rem_1fr] gap-2 py-1.5 pr-4 pl-2.5 ${item}`,
        className,
      )}
      {...props}
    >
      <BaseSelect.ItemIndicator className="col-start-1">
        <CheckIcon />
      </BaseSelect.ItemIndicator>
      <BaseSelect.ItemText className="col-start-2">{children}</BaseSelect.ItemText>
    </BaseSelect.Item>
  )
}

function Label({
  className,
  ...props
}: ComponentProps<typeof BaseSelect.Label>) {
  return (
    <BaseSelect.Label
      className={withClass('cursor-default text-sm font-medium text-ink', className)}
      {...props}
    />
  )
}

function Positioner({
  className,
  sideOffset = 4,
  ...props
}: ComponentProps<typeof BaseSelect.Positioner>) {
  return (
    <BaseSelect.Positioner
      className={withClass('z-50 outline-hidden select-none', className)}
      sideOffset={sideOffset}
      {...props}
    />
  )
}

function ItemText({
  className,
  ...props
}: ComponentProps<typeof BaseSelect.ItemText>) {
  return (
    <BaseSelect.ItemText
      className={withClass('col-start-2', className)}
      {...props}
    />
  )
}

function ItemIndicator({
  className,
  ...props
}: ComponentProps<typeof BaseSelect.ItemIndicator>) {
  return (
    <BaseSelect.ItemIndicator
      className={withClass('col-start-1', className)}
      {...props}
    />
  )
}

export const Select = {
  Root: BaseSelect.Root,
  Label,
  Trigger,
  Value,
  Icon,
  Portal: BaseSelect.Portal,
  Backdrop: BaseSelect.Backdrop,
  Positioner,
  Popup,
  List,
  Item,
  ItemText,
  ItemIndicator,
  Group: BaseSelect.Group,
  GroupLabel: BaseSelect.GroupLabel,
  Separator: BaseSelect.Separator,
  Arrow: BaseSelect.Arrow,
  ScrollUpArrow: BaseSelect.ScrollUpArrow,
  ScrollDownArrow: BaseSelect.ScrollDownArrow,
}
