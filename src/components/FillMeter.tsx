import { motion } from 'motion/react'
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
      {Array.from({ length: total }, (_, index) => {
        const on = index < clamped
        return (
          <motion.span
            key={index}
            className={cn('h-[26px] w-[5px] origin-bottom', on ? 'bg-ink' : 'bg-gray-700')}
            initial={false}
            animate={{ scaleY: on ? 1 : 0.28 }}
            transition={{
              type: 'spring',
              stiffness: 460,
              damping: 28,
              delay: on ? index * 0.045 : 0,
            }}
          />
        )
      })}
    </div>
  )
}
