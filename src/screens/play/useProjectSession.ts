import { useEffect, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router'
import { songDurationSeconds } from '../../lib/time'
import { useProjectStore } from '../../state/project-store'
import { hasMelody, playbackLayers } from '../../types'
import { aspectRatioValue } from '../input/framing'
import { useRemapNotes } from '../daw/useRemapNotes'
import { useStudio } from '../daw/useStudio'

export function useProjectSession() {
  const { id } = useParams()
  const navigate = useNavigate()
  const current = useProjectStore((state) => state.current)
  const status = useProjectStore((state) => state.status)
  const error = useProjectStore((state) => state.error)
  const imageUrls = useProjectStore((state) => state.imageUrls)
  const { remapRole, remapAll } = useRemapNotes()

  useEffect(() => {
    if (!id) return
    void (async () => {
      const store = useProjectStore.getState()
      const project = await store.loadProject(id)
      if (!project) {
        navigate('/', { replace: true })
        return
      }
      if (!hasMelody(project)) {
        navigate(`/projects/${id}/layers`, { replace: true })
        return
      }
      store.selectRole('melody')
      void store.analyzeMissing()
    })()
  }, [id, navigate])

  const layer = current && hasMelody(current) ? current.layers.melody : null
  const tracks = useMemo(
    () => (current ? playbackLayers(current) : []),
    [current],
  )
  const duration = current ? songDurationSeconds(current.bars, current.bpm) : 0
  const studio = useStudio(
    tracks,
    current?.bpm ?? 96,
    current?.bars ?? 16,
    duration,
  )
  const imageUrl = layer?.imageId ? imageUrls[layer.imageId] : undefined
  const aspect = current
    ? aspectRatioValue(
        current.aspect,
        layer?.analysis
          ? { width: layer.analysis.width, height: layer.analysis.height }
          : undefined,
      )
    : 16 / 9
  const mapKey = current
    ? [
        current.id,
        current.bars,
        current.fit,
        current.aspect,
        current.key.tonic,
        current.key.mode,
        current.layers.melody.imageId,
        current.layers.melody.analysis ? '1' : '0',
        current.layers.melody.instrument,
        current.layers.melody.effect,
      ].join(':')
    : ''

  useEffect(() => {
    if (!mapKey) return
    void remapAll()
  }, [mapKey, remapAll])

  const ready = Boolean(id && current && current.id === id && layer?.imageId)
  const missing = !id

  return {
    id,
    current,
    status,
    error,
    imageUrls,
    layer,
    tracks,
    duration,
    studio,
    imageUrl,
    aspect,
    remapRole,
    remapAll,
    ready,
    missing,
  }
}

export type ProjectSession = ReturnType<typeof useProjectSession>
