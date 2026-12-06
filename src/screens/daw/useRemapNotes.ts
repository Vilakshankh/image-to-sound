import { useCallback, useRef } from 'react'
import { bitmapFromUrl } from '../../engine/bitmap'
import { mapBitmapToNotes } from '../../engine/mapping/map'
import { aspectRatioValue } from '../input/framing'
import { useProjectStore } from '../../state/project-store'
import { filledRoles, type Role } from '../../types'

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
    const first = filledRoles(project)[0]
    const firstLayer = first ? project.layers[first] : null
    const aspect = aspectRatioValue(
      project.aspect,
      firstLayer?.analysis
        ? { width: firstLayer.analysis.width, height: firstLayer.analysis.height }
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
    for (const role of filledRoles(project)) {
      await remapRole(role)
    }
  }, [remapRole])

  return { remapRole, remapAll }
}
