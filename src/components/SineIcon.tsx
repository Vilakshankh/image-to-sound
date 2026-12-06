import type { ComponentProps } from 'react'

export function SineIcon({
  className,
  ...props
}: ComponentProps<'svg'>) {
  return (
    <svg
      width="56"
      height="28"
      viewBox="2 6 24 16"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M4 14 C5.75 8, 7.25 8, 9 14 S12.25 20, 14 14 S17.25 8, 19 14 S22.25 20, 24 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
