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
  const tagShift =
    pct < 6 ? 'left-1 translate-x-0' : pct > 94 ? 'right-1 left-auto translate-x-0' : 'left-1/2 -translate-x-1/2'
  return (
    <div className="pointer-events-none absolute inset-y-0 z-10" style={{ left: `${pct}%` }}>
      <div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" />
      {withTag ? (
        <span
          className={`absolute top-2 bg-white px-2 py-0.5 text-xs font-semibold text-black ${tagShift}`}
        >
          Bar {bar}
        </span>
      ) : null}
    </div>
  )
}
