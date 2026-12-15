import { useCallback, useRef } from 'react'
import { bitmapFromUrl } from '../../engine/bitmap'
import { mapBitmapToNotes } from '../../engine/mapping/map'
import { aspectRatioValue } from '../input/framing'
import { useProjectStore } from '../../state/project-store'
import { PLAYBACK_ROLES, type Role } from '../../types'

export function useRemapNotes() {
  const gen = useRef(0)

  const remapRole = useCallback(async (role: Role) => {
    const token = gen.current
    const state = useProjectStore.getState()
    const project = state.current
    if (!project) return
    const layer = project.layers[role]
    if (!layer.imageId) return
    const url = state.imageUrls[layer.imageId]
    if (!url) return
    const bitmap = await bitmapFromUrl(layer.imageId, url)
    if (token !== gen.current) return
    const melody = project.layers.melody
    const aspect = aspectRatioValue(
      project.aspect,
      melody.analysis
        ? { width: melody.analysis.width, height: melody.analysis.height }
        : undefined,
    )
    const notes = mapBitmapToNotes({
      bitmap,
      bars: project.bars,
      key: project.key,
      fit: project.fit,
      aspect,
      role: layer.role,
      instrument: layer.instrument,
      effect: layer.effect,
      params: layer.params,
      analysis: layer.analysis,
    })
    if (token !== gen.current) return
    const latest = useProjectStore.getState()
    if (latest.current?.id !== project.id) return
    if (latest.current.layers[role].imageId !== layer.imageId) return
    await latest.setLayerNotes(role, notes)
  }, [])

  const remapAll = useCallback(async () => {
    gen.current += 1
    const project = useProjectStore.getState().current
    if (!project) return
    for (const role of PLAYBACK_ROLES) {
      await remapRole(role)
    }
  }, [remapRole])

  return { remapRole, remapAll }
}
