import { useCallback, useEffect, useRef, useState } from 'react'

export function usePlayhead(duration: number, bars: number) {
  const [playing, setPlaying] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const secondsRef = useRef(0)
  const durationRef = useRef(duration)

  useEffect(() => {
    durationRef.current = duration
    if (secondsRef.current > duration) {
      secondsRef.current = duration
      setSeconds(duration)
    }
  }, [duration])

  useEffect(() => {
    if (!playing) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const next = secondsRef.current + (now - last) / 1000
      last = now
      const cap = durationRef.current
      if (cap <= 0 || next >= cap) {
        secondsRef.current = cap
        setSeconds(cap)
        setPlaying(false)
        return
      }
      secondsRef.current = next
      setSeconds(next)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing])

  const play = useCallback(() => {
    const cap = durationRef.current
    if (cap <= 0) return
    if (secondsRef.current >= cap) {
      secondsRef.current = 0
      setSeconds(0)
    }
    setPlaying(true)
  }, [])

  const stop = useCallback(() => {
    setPlaying(false)
    secondsRef.current = 0
    setSeconds(0)
  }, [])

  const toggle = useCallback(() => {
    setPlaying((was) => {
      if (was) return false
      const cap = durationRef.current
      if (cap <= 0) return false
      if (secondsRef.current >= cap) {
        secondsRef.current = 0
        setSeconds(0)
      }
      return true
    })
  }, [])

  const seek = useCallback((time: number) => {
    const cap = durationRef.current
    const clamped = cap <= 0 ? 0 : Math.min(cap, Math.max(0, time))
    secondsRef.current = clamped
    setSeconds(clamped)
  }, [])

  const ratio = duration > 0 ? seconds / duration : 0
  const bar = Math.min(
    Math.max(bars, 1),
    Math.max(1, Math.floor(ratio * Math.max(bars, 1)) + (ratio >= 1 ? 0 : 1)),
  )

  return { playing, seconds, ratio, bar, play, stop, toggle, seek }
}
