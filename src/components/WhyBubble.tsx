import type { ReactNode } from 'react'
import { Tooltip } from './ui/tooltip'

function InfoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle
        cx="8"
        cy="8"
        r="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M8 7v4M8 4.6v.1"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function WhyBubble({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        aria-label={label}
        className="inline-flex size-[22px] items-center justify-center text-muted hover:bg-raised hover:text-ink"
      >
        <InfoIcon />
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner>
          <Tooltip.Popup className="max-w-xs px-3 py-2 text-xs leading-snug">
            {children}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
