import { motion } from 'motion/react'

export function Playhead({
  ratio,
  bar,
  withTag = false,
}: {
  ratio: number
  bar: number
  withTag?: boolean
}) {
  const pct = Math.min(100, Math.max(0, ratio * 100))
  const tagX = pct < 8 ? '0%' : pct > 92 ? '-100%' : '-50%'
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <div
        data-playhead=""
        className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white"
        style={{ left: `${pct}%` }}
      />
      {withTag ? (
        <motion.span
          className="absolute top-2 bg-white px-2 py-0.5 text-xs font-semibold text-black"
          animate={{ left: `${pct}%`, x: tagX }}
          transition={{ type: 'spring', stiffness: 380, damping: 34, mass: 0.55 }}
        >
          Bar {bar}
        </motion.span>
      ) : null}
    </div>
  )
}
