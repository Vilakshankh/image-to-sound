export function songDurationSeconds(bars: number, bpm: number): number {
  if (bpm <= 0) return 0
  return (bars * 4 / bpm) * 60
}

export function formatClock(seconds: number): string {
  const total = Math.max(0, Math.round(seconds))
  const minutes = Math.floor(total / 60)
  const rest = total % 60
  return `${minutes}:${rest.toString().padStart(2, '0')}`
}

export function formatSecondsLabel(seconds: number): string {
  return `${Math.max(0, Math.round(seconds))} s`
}
