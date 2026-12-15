/**
 * Later screens subscribe here. Do not talk to IndexedDB from UI.
 *
 *   import { useProjectStore } from '../state/project-store'
 *   import { ROLES, ROLE_LABELS, instrumentsForRole } from '../mappings'
 *   import type { Project, Role } from '../types'
 *
 *   const projects = useProjectStore((s) => s.projects)
 *   const createProject = useProjectStore((s) => s.createProject)
 *   await useProjectStore.getState().loadProjects()
 *   await useProjectStore.getState().loadProject(id)
 */
import { create } from 'zustand'
import { analyzeImage } from '../engine/analysis/client'
import { suggestKey } from '../engine/analysis/fit'
import {
  deleteOrphanImages,
  getImage,
  getProject,
  listProjects,
  putImage,
  putProject,
} from '../lib/idb'
import {
  applyRecommendation,
  createEmptyLayer,
  createEmptyProject,
  DEFAULT_INSTRUMENT,
  DEFAULT_KEY,
  DEFAULT_NAME,
  EFFECTS,
  instrumentById,
  ROLES,
} from '../mappings'
import type {
  AspectId,
  EffectId,
  FitMode,
  ImageAnalysis,
  InstrumentId,
  Layer,
  NoteEvent,
  Project,
  Role,
  SongKey,
} from '../types'
import {
  clampLayerVolume,
  filledCount,
  filledRoles,
  isLayerFilled,
  PLAYBACK_ROLES,
} from '../types'

type ImagePayload = Pick<Layer, 'imageId' | 'fileName' | 'analysis' | 'notes'>

export type ChangeRoleResult =
  | { ok: true }
  | { ok: false; reason: 'same' | 'no-project' | 'empty-source' | 'last-filled' }

export type ProjectStore = {
  status: 'idle' | 'loading' | 'ready'
  error: string | null
  projects: Project[]
  current: Project | null
  selectedRole: Role | null
  imageUrls: Record<string, string>
  loadProjects: () => Promise<void>
  loadProject: (id: string) => Promise<Project | null>
  createProject: (id?: string) => Promise<Project>
  ensureProject: (id: string) => Promise<Project>
  setName: (name: string) => Promise<void>
  setBars: (bars: number) => Promise<void>
  setBpm: (bpm: number) => Promise<void>
  setAspect: (aspect: AspectId) => Promise<void>
  setFit: (fit: FitMode) => Promise<void>
  setKey: (key: SongKey) => Promise<void>
  setKeySuggested: (key: SongKey) => Promise<void>
  selectRole: (role: Role | null) => void
  setLayerImage: (role: Role, blob: Blob, fileName: string) => Promise<void>
  removeLayerImage: (
    role: Role,
    options?: { keepAtLeastOne?: boolean },
  ) => Promise<boolean>
  setInstrument: (role: Role, instrumentId: InstrumentId) => Promise<void>
  setEffect: (role: Role, effectId: EffectId) => Promise<void>
  setParam: (role: Role, key: string, value: number) => Promise<void>
  resetToRecommended: (role: Role) => Promise<void>
  setEffectEnabled: (role: Role, enabled: boolean) => Promise<void>
  setMuted: (role: Role, muted: boolean) => Promise<void>
  setSoloed: (role: Role, soloed: boolean) => Promise<void>
  setVolume: (
    role: Role,
    volume: number,
    options?: { persist?: boolean },
  ) => Promise<void>
  setLayerAnalysis: (
    role: Role,
    analysis: ImageAnalysis | null,
  ) => Promise<void>
  setLayerNotes: (role: Role, notes: NoteEvent[]) => Promise<void>
  analyzeLayer: (role: Role) => Promise<void>
  analyzeMissing: () => Promise<void>
  applyKeySuggestion: () => Promise<void>
  changeRole: (
    from: Role,
    to: Role,
    options?: { keepAtLeastOne?: boolean },
  ) => Promise<ChangeRoleResult>
  imageUrl: (imageId: string | null | undefined) => string | undefined
}

function pickPayload(layer: Layer): ImagePayload {
  return {
    imageId: layer.imageId,
    fileName: layer.fileName,
    analysis: layer.analysis,
    notes: layer.notes,
  }
}

function assignPayload(layer: Layer, payload: ImagePayload): void {
  layer.imageId = payload.imageId
  layer.fileName = payload.fileName
  layer.analysis = payload.analysis
  layer.notes = payload.notes
}

function clearPayload(layer: Layer): void {
  layer.imageId = null
  layer.fileName = null
  layer.analysis = null
  layer.notes = []
}

function firstFilled(project: Project): Role | null {
  return filledRoles(project)[0] ?? null
}

function sortProjects(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => b.updatedAt - a.updatedAt)
}

function upsertProject(projects: Project[], project: Project): Project[] {
  const rest = projects.filter((item) => item.id !== project.id)
  return sortProjects([project, ...rest])
}

function allKnownProjects(projects: Project[], current: Project | null): Project[] {
  if (!current) return projects
  return upsertProject(projects, current)
}

function analysesOf(project: Project): ImageAnalysis[] {
  return ROLES.map((role) => project.layers[role].analysis).filter(
    (analysis): analysis is ImageAnalysis => analysis !== null,
  )
}

function collectImageIds(projects: Project[]): string[] {
  return [...new Set(projects.flatMap((project) =>
    ROLES.map((role) => project.layers[role].imageId).filter(
      (id): id is string => id !== null,
    ),
  ))]
}

async function syncUrls(
  imageIds: string[],
  existing: Record<string, string>,
): Promise<Record<string, string>> {
  const needed = new Set(imageIds)
  const next: Record<string, string> = {}
  for (const [id, url] of Object.entries(existing)) {
    if (needed.has(id)) next[id] = url
    else URL.revokeObjectURL(url)
  }
  await Promise.all(
    imageIds.map(async (id) => {
      if (next[id]) return
      const blob = await getImage(id)
      if (blob) next[id] = URL.createObjectURL(blob)
    }),
  )
  return next
}

function touch(project: Project): Project {
  project.updatedAt = Date.now()
  return project
}

export const useProjectStore = create<ProjectStore>((set, get) => {
  async function commit(mutate: (project: Project) => void): Promise<Project | null> {
    const current = get().current
    if (!current) return null
    const next = structuredClone(current)
    mutate(next)
    touch(next)
    await putProject(next)
    const projects = upsertProject(get().projects, next)
    const imageUrls = await syncUrls(
      collectImageIds(allKnownProjects(projects, next)),
      get().imageUrls,
    )
    set({
      current: next,
      projects,
      imageUrls,
      error: null,
    })
    return next
  }

  return {
    status: 'idle',
    error: null,
    projects: [],
    current: null,
    selectedRole: null,
    imageUrls: {},

    loadProjects: async () => {
      set({ status: 'loading', error: null })
      try {
        const projects = await listProjects()
        const imageUrls = await syncUrls(
          collectImageIds(allKnownProjects(projects, get().current)),
          get().imageUrls,
        )
        set({ projects, imageUrls, status: 'ready', error: null })
      } catch (error) {
        set({
          status: 'ready',
          error: error instanceof Error ? error.message : 'Failed to load projects',
        })
      }
    },

    loadProject: async (id) => {
      set({ status: 'loading', error: null })
      try {
        const project = await getProject(id)
        if (!project) {
          set({ current: null, selectedRole: null, status: 'ready' })
          return null
        }
        const projects = upsertProject(get().projects, project)
        const imageUrls = await syncUrls(
          collectImageIds(allKnownProjects(projects, project)),
          get().imageUrls,
        )
        set({
          current: project,
          projects,
          selectedRole: firstFilled(project),
          imageUrls,
          status: 'ready',
          error: null,
        })
        return project
      } catch (error) {
        set({
          status: 'ready',
          error: error instanceof Error ? error.message : 'Failed to load project',
        })
        return null
      }
    },

    createProject: async (id) => {
      const project = createEmptyProject()
      if (id) project.id = id
      await putProject(project)
      const projects = upsertProject(get().projects, project)
      set({
        current: project,
        projects,
        selectedRole: null,
        status: 'ready',
        error: null,
      })
      return project
    },

    ensureProject: async (id) => {
      const existing = await getProject(id)
      if (existing) {
        const loaded = await get().loadProject(id)
        if (loaded) return loaded
      }
      return get().createProject(id)
    },

    setName: async (name) => {
      await commit((project) => {
        project.name = name.trim() || DEFAULT_NAME
      })
    },

    setBars: async (bars) => {
      await commit((project) => {
        project.bars = Math.max(1, Math.round(bars))
      })
    },

    setBpm: async (bpm) => {
      await commit((project) => {
        project.bpm = Math.max(1, Math.round(bpm))
      })
    },

    setAspect: async (aspect) => {
      await commit((project) => {
        project.aspect = aspect
      })
    },

    setFit: async (fit) => {
      await commit((project) => {
        project.fit = fit
      })
    },

    setKey: async (key) => {
      await commit((project) => {
        project.key = key
      })
    },

    setKeySuggested: async (key) => {
      await commit((project) => {
        project.keySuggested = key
      })
    },

    selectRole: (role) => {
      set({ selectedRole: role })
    },

    setLayerImage: async (role, blob, fileName) => {
      const current = get().current
      if (!current) return
      const previousId = current.layers[role].imageId
      const imageId = crypto.randomUUID()
      await putImage(imageId, blob)
      const next = await commit((project) => {
        const layer = project.layers[role]
        const firstFill = !isLayerFilled(layer)
        layer.imageId = imageId
        layer.fileName = fileName
        layer.analysis = null
        layer.notes = []
        if (firstFill) {
          layer.instrument = DEFAULT_INSTRUMENT[role]
          applyRecommendation(layer)
        }
      })
      if (previousId) {
        await deleteOrphanImages([previousId], allKnownProjects(get().projects, next))
      }
      if (next && get().selectedRole === null) {
        set({ selectedRole: role })
      }
      await get().analyzeLayer(role)
    },

    removeLayerImage: async (role, options) => {
      const current = get().current
      if (!current) return false
      if (!isLayerFilled(current.layers[role])) return true
      if (options?.keepAtLeastOne && filledCount(current) <= 1) return false
      const previousId = current.layers[role].imageId
      const next = await commit((project) => {
        clearPayload(project.layers[role])
      })
      if (previousId) {
        await deleteOrphanImages([previousId], allKnownProjects(get().projects, next))
      }
      if (next && get().selectedRole === role) {
        set({ selectedRole: firstFilled(next) })
      }
      if (next) {
        await commit((project) => {
          project.keySuggested = suggestKey(analysesOf(project))
        })
      }
      return true
    },

    setInstrument: async (role, instrumentId) => {
      const instrument = instrumentById(instrumentId)
      if (!instrument || instrument.role !== role) return
      await commit((project) => {
        const layer = project.layers[role]
        layer.instrument = instrument.id
        applyRecommendation(layer)
      })
    },

    setEffect: async (role, effectId) => {
      await commit((project) => {
        const layer = project.layers[role]
        layer.effect = effectId
        layer.params = { ...EFFECTS[effectId].defaults }
        layer.effectOverridden = true
      })
    },

    setParam: async (role, key, value) => {
      await commit((project) => {
        const layer = project.layers[role]
        layer.params = { ...layer.params, [key]: value }
        layer.effectOverridden = true
      })
    },

    resetToRecommended: async (role) => {
      await commit((project) => {
        applyRecommendation(project.layers[role])
      })
    },

    setEffectEnabled: async (role, enabled) => {
      await commit((project) => {
        project.layers[role].effectEnabled = enabled
      })
    },

    setMuted: async (role, muted) => {
      await commit((project) => {
        project.layers[role].muted = muted
      })
    },

    setSoloed: async (role, soloed) => {
      await commit((project) => {
        project.layers[role].soloed = soloed
      })
    },

    setVolume: async (role, volume, options) => {
      const clamped = clampLayerVolume(volume)
      if (options?.persist === false) {
        const current = get().current
        if (!current) return
        if (current.layers[role].volume === clamped) return
        const next = structuredClone(current)
        next.layers[role].volume = clamped
        set({
          current: next,
          projects: upsertProject(get().projects, next),
        })
        return
      }
      await commit((project) => {
        project.layers[role].volume = clamped
      })
    },

    setLayerAnalysis: async (role, analysis) => {
      await commit((project) => {
        project.layers[role].analysis = analysis
      })
    },

    setLayerNotes: async (role, notes) => {
      await commit((project) => {
        project.layers[role].notes = notes
      })
    },

    analyzeLayer: async (role) => {
      const project = get().current
      if (!project) return
      const imageId = project.layers[role].imageId
      if (!imageId) return
      const blob = await getImage(imageId)
      if (!blob) return
      try {
        const analysis = await analyzeImage(role, blob)
        const latest = get().current
        if (!latest || latest.layers[role].imageId !== imageId) return
        await commit((next) => {
          next.layers[role].analysis = analysis
          next.keySuggested = suggestKey(analysesOf(next))
        })
      } catch (error) {
        set({
          error: error instanceof Error ? error.message : 'Image analysis failed',
        })
      }
    },

    analyzeMissing: async () => {
      const project = get().current
      if (!project) return
      for (const role of PLAYBACK_ROLES) {
        const layer = project.layers[role]
        if (layer.imageId && !layer.analysis) {
          await get().analyzeLayer(role)
        }
      }
    },

    applyKeySuggestion: async () => {
      const project = get().current
      if (!project) return
      const stillDefault =
        project.key.tonic === DEFAULT_KEY.tonic &&
        project.key.mode === DEFAULT_KEY.mode
      if (!stillDefault) return
      await commit((next) => {
        next.key = { ...next.keySuggested }
      })
    },

    changeRole: async (from, to, _options) => {
      if (from === to) return { ok: true }
      const current = get().current
      if (!current) return { ok: false, reason: 'no-project' }
      if (!isLayerFilled(current.layers[from])) {
        return { ok: false, reason: 'empty-source' }
      }

      const destFilled = isLayerFilled(current.layers[to])
      await commit((project) => {
        const source = project.layers[from]
        const dest = project.layers[to]
        if (isLayerFilled(dest)) {
          const sourcePayload = pickPayload(source)
          const destPayload = pickPayload(dest)
          assignPayload(source, destPayload)
          assignPayload(dest, sourcePayload)
          applyRecommendation(source)
          applyRecommendation(dest)
        } else {
          assignPayload(dest, pickPayload(source))
          clearPayload(source)
          applyRecommendation(dest)
        }
      })
      if (!destFilled && get().selectedRole === from) {
        set({ selectedRole: to })
      }
      await get().analyzeLayer(to)
      if (destFilled) await get().analyzeLayer(from)
      return { ok: true }
    },

    imageUrl: (imageId) => {
      if (!imageId) return undefined
      return get().imageUrls[imageId]
    },
  }
})

export { createEmptyLayer, createEmptyProject, filledCount, filledRoles }
