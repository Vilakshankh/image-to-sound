import { cn } from '../lib/cn'

export function FillMeter({
  filled,
  total = 5,
}: {
  filled: number
  total?: number
}) {
  const clamped = Math.min(total, Math.max(0, filled))
  return (
    <div
      role="img"
      aria-label={`${clamped} of ${total} layers filled`}
      className="flex items-center gap-[5px]"
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cn(
            'h-[26px] w-[5px]',
            index < clamped ? 'bg-ink' : 'bg-gray-700',
          )}
        />
      ))}
    </div>
  )
}
