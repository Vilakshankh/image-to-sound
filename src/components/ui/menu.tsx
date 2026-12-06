import { Menu as BaseMenu } from '@base-ui/react/menu'
import type { ComponentProps } from 'react'
import { withClass } from '../../lib/cn'
import { CaretDownIcon } from './icons'
import { control, item, popup } from './styles'

function Trigger({
  className,
  children,
  ...props
}: ComponentProps<typeof BaseMenu.Trigger>) {
  return (
    <BaseMenu.Trigger className={withClass(control, className)} {...props}>
      {children ?? (
        <>
          Menu <CaretDownIcon />
        </>
      )}
    </BaseMenu.Trigger>
  )
}

function Popup({
  className,
  ...props
}: ComponentProps<typeof BaseMenu.Popup>) {
  return (
    <BaseMenu.Popup
      className={withClass(`relative py-1 ${popup}`, className)}
      {...props}
    />
  )
}

function Positioner({
  className,
  sideOffset = 8,
  align = 'start',
  ...props
}: ComponentProps<typeof BaseMenu.Positioner>) {
  return (
    <BaseMenu.Positioner
      className={withClass('z-50 outline-hidden', className)}
      sideOffset={sideOffset}
      align={align}
      {...props}
    />
  )
}

function Item({
  className,
  ...props
}: ComponentProps<typeof BaseMenu.Item>) {
  return (
    <BaseMenu.Item className={withClass(item, className)} {...props} />
  )
}

function Separator({
  className,
  ...props
}: ComponentProps<typeof BaseMenu.Separator>) {
  return (
    <BaseMenu.Separator
      className={withClass('mx-1 my-1 h-px bg-line', className)}
      {...props}
    />
  )
}

function GroupLabel({
  className,
  ...props
}: ComponentProps<typeof BaseMenu.GroupLabel>) {
  return (
    <BaseMenu.GroupLabel
      className={withClass('px-4 py-1 text-xs text-muted', className)}
      {...props}
    />
  )
}

export const Menu = {
  Root: BaseMenu.Root,
  Trigger,
  Portal: BaseMenu.Portal,
  Backdrop: BaseMenu.Backdrop,
  Positioner,
  Popup,
  Item,
  Separator,
  Group: BaseMenu.Group,
  GroupLabel,
  RadioGroup: BaseMenu.RadioGroup,
  RadioItem: BaseMenu.RadioItem,
  RadioItemIndicator: BaseMenu.RadioItemIndicator,
  CheckboxItem: BaseMenu.CheckboxItem,
  CheckboxItemIndicator: BaseMenu.CheckboxItemIndicator,
  SubmenuRoot: BaseMenu.SubmenuRoot,
  SubmenuTrigger: BaseMenu.SubmenuTrigger,
  Arrow: BaseMenu.Arrow,
}
