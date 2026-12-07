import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  createStudio,
  type Studio,
} from '../../engine/audio/transport'
import { layerVolume, type Layer } from '../../types'

export function useStudio(
  tracks: Layer[],
  bpm: number,
  bars: number,
  duration: number,
) {
  const studioRef = useRef<Studio | null>(null)
  const [playing, setPlaying] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [regenHint, setRegenHint] = useState(false)

  useEffect(() => {
    const studio = createStudio({
      onEnded: () => {
        setPlaying(false)
        setSeconds(0)
        setRegenHint(false)
      },
      onRegen: setRegenHint,
    })
    studioRef.current = studio
    return () => {
      studio.dispose()
      studioRef.current = null
    }
  }, [])

  useEffect(() => {
    studioRef.current?.setBpm(bpm)
  }, [bpm])

  useEffect(() => {
    studioRef.current?.setBars(bars)
  }, [bars])

  const audioKey = useMemo(
    () =>
      tracks
        .map(
          (layer) =>
            [
              layer.role,
              layer.instrument,
              layer.muted ? '1' : '0',
              layer.soloed ? '1' : '0',
              String(layerVolume(layer)),
              JSON.stringify(layer.notes),
            ].join(':'),
        )
        .join('|'),
    [tracks],
  )

  useEffect(() => {
    studioRef.current?.syncLayers(
      tracks.map((layer) => ({
        role: layer.role,
        instrument: layer.instrument,
        notes: layer.notes,
        muted: layer.muted,
        soloed: layer.soloed,
        volume: layerVolume(layer),
      })),
    )
  }, [audioKey, tracks])

  useEffect(() => {
    if (!playing) return
    let frame = 0
    const tick = () => {
      const studio = studioRef.current
      if (studio) setSeconds(studio.seconds())
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing])

  const play = useCallback(() => {
    const studio = studioRef.current
    if (!studio || duration <= 0) return
    void studio.play().then(
      () => {
        setPlaying(true)
      },
      (error: unknown) => {
        console.error('studio.play failed', error)
      },
    )
  }, [duration])

  const stop = useCallback(() => {
    studioRef.current?.stop()
    setPlaying(false)
    setSeconds(0)
    setRegenHint(false)
  }, [])

  const toggle = useCallback(() => {
    const studio = studioRef.current
    if (!studio) return
    if (studio.isStarted()) {
      studio.pause()
      setPlaying(false)
      setSeconds(studio.seconds())
      return
    }
    play()
  }, [play])

  const seek = useCallback(
    (time: number) => {
      const cap = duration
      const clamped = cap <= 0 ? 0 : Math.min(cap, Math.max(0, time))
      studioRef.current?.seek(clamped)
      setSeconds(clamped)
    },
    [duration],
  )

  const setMetronome = useCallback((on: boolean) => {
    studioRef.current?.setMetronome(on)
  }, [])

  const ratio = duration > 0 ? seconds / duration : 0
  const bar = Math.min(
    Math.max(bars, 1),
    Math.max(1, Math.floor(ratio * Math.max(bars, 1)) + (ratio >= 1 ? 0 : 1)),
  )

  return {
    playing,
    seconds,
    ratio,
    bar,
    regenHint,
    play,
    stop,
    toggle,
    seek,
    setMetronome,
  }
}
