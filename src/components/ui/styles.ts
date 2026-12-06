/** Shared unstyled-kit classes. Neutrals only. */

export const focusRing =
  'focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-white'

export const control =
  `inline-flex h-8 items-center justify-center gap-2 rounded-none border border-line bg-surface px-3 text-sm font-normal leading-none whitespace-nowrap text-ink select-none hover:not-data-disabled:bg-raised active:not-data-disabled:bg-overlay data-pressed:bg-raised data-disabled:border-gray-600 data-disabled:text-gray-500 disabled:border-gray-600 disabled:text-gray-500 ${focusRing}`

export const popup =
  'origin-[var(--transform-origin)] border border-line bg-raised text-ink shadow-[0.25rem_0.25rem_0] shadow-black/40 outline-hidden transition-[scale,opacity] duration-100 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0'

export const item =
  'flex cursor-default items-center py-2 pr-8 pl-4 text-sm leading-4 outline-hidden select-none data-highlighted:bg-white data-highlighted:text-black data-disabled:text-gray-500'
