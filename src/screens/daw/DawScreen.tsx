import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '../../components/ui/button'
import { useProjectStore } from '../../state/project-store'
import {
  filledCount,
  filledRoles,
  isLayerFilled,
  layerVolume,
  type Role,
} from '../../types'
import { exportMix } from '../../engine/audio/export-mix'
import { songDurationSeconds } from '../../lib/time'
import { aspectRatioValue } from '../input/framing'
import { ImageViewer } from './ImageViewer'
import { LayerSettings } from './LayerSettings'
import { Timeline } from './Timeline'
import { useRemapNotes } from './useRemapNotes'
import { useStudio } from './useStudio'

export function DawScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const current = useProjectStore((state) => state.current)
  const status = useProjectStore((state) => state.status)
  const error = useProjectStore((state) => state.error)
  const selectedRole = useProjectStore((state) => state.selectedRole)
  const imageUrls = useProjectStore((state) => state.imageUrls)
  const [metronome, setMetronome] = useState(false)
  const [draftParams, setDraftParams] = useState<{
    role: Role
    params: Record<string, number>
  } | null>(null)
  const [titleDraft, setTitleDraft] = useState<{
    id: string
    name: string
  } | null>(null)
  const [exporting, setExporting] = useState(false)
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
      if (filledCount(project) === 0) {
        navigate(`/projects/${id}/layers`, { replace: true })
        return
      }
      void store.analyzeMissing()
    })()
  }, [id, navigate])

  const tracks = useMemo(
    () => (current ? filledRoles(current).map((role) => current.layers[role]) : []),
    [current],
  )
  const duration = current ? songDurationSeconds(current.bars, current.bpm) : 0
  const studio = useStudio(
    tracks,
    current?.bpm ?? 96,
    current?.bars ?? 16,
    duration,
  )
  const activeRole =
    selectedRole && current && isLayerFilled(current.layers[selectedRole])
      ? selectedRole
      : (tracks[0]?.role ?? null)
  const layer = activeRole && current ? current.layers[activeRole] : null
  const imageUrl = layer?.imageId ? imageUrls[layer.imageId] : undefined
  const mapKey = current
    ? [
        current.id,
        current.bars,
        current.fit,
        current.aspect,
        current.key.tonic,
        current.key.mode,
        filledRoles(current)
          .map((role) =>
            [
              current.layers[role].imageId,
              current.layers[role].analysis ? '1' : '0',
            ].join(),
          )
          .join('|'),
      ].join(':')
    : ''

  useEffect(() => {
    if (!mapKey) return
    void remapAll()
  }, [mapKey, remapAll])

  const togglePlay = studio.toggle
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return
      const target = event.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (target?.isContentEditable) return
      if (target?.closest('[role="slider"]')) return
      event.preventDefault()
      togglePlay()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [togglePlay])

  if (!id) {
    return (
      <div className="min-h-dvh bg-page px-6 py-10 text-ink">Missing project.</div>
    )
  }

  if (!current || current.id !== id || !layer) {
    return (
      <div className="min-h-dvh bg-page px-6 py-10 text-muted">
        {status === 'ready' && error ? error : 'Loading studio…'}
      </div>
    )
  }

  const project = current
  const store = () => useProjectStore.getState()
  const title =
    titleDraft && titleDraft.id === project.id
      ? titleDraft.name
      : project.name
  const previewParams =
    draftParams && draftParams.role === layer.role
      ? draftParams.params
      : layer.params

  return (
    <div className="flex min-h-dvh flex-col bg-page text-ink">
      <header className="flex h-[52px] flex-wrap items-center justify-between gap-3 border-b border-line px-5">
        <div className="flex items-center gap-4">
          <Link
            to={`/projects/${project.id}/layers`}
            className="text-[13px] text-ink no-underline hover:underline"
          >
            ← Song layers
          </Link>
          <input
            aria-label="Song title"
            value={title}
            className="font-display w-[220px] border-0 bg-transparent text-[17px] font-semibold text-ink outline-none focus:underline"
            onChange={(event) =>
              setTitleDraft({ id: project.id, name: event.target.value })
            }
            onBlur={() => {
              void store().setName(title)
              setTitleDraft(null)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') (event.target as HTMLInputElement).blur()
            }}
          />
        </div>
        <Button
          variant="outline"
          type="button"
          disabled={exporting || tracks.length === 0}
          aria-busy={exporting}
          data-export={exporting ? 'busy' : 'idle'}
          onClick={() => {
            void (async () => {
              if (exporting) return
              setExporting(true)
              studio.stop()
              try {
                await exportMix({
                  name: project.name,
                  bpm: project.bpm,
                  bars: project.bars,
                  layers: tracks.map((layer) => ({
                    role: layer.role,
                    instrument: layer.instrument,
                    notes: layer.notes,
                    muted: layer.muted,
                    soloed: layer.soloed,
                    volume: layerVolume(layer),
                  })),
                })
              } catch (error) {
                console.error('export failed', error)
              } finally {
                setExporting(false)
              }
            })()
          }}
        >
          {exporting ? 'Exporting…' : 'Export'}
        </Button>
      </header>

      <div className="flex flex-wrap gap-3 px-3 pt-3">
        <ImageViewer
          layer={layer}
          imageUrl={imageUrl}
          fit={project.fit}
          aspect={aspectRatioValue(
            project.aspect,
            tracks[0]?.analysis
              ? {
                  width: tracks[0].analysis.width,
                  height: tracks[0].analysis.height,
                }
              : undefined,
          )}
          effectEnabled={layer.effectEnabled}
          effectId={layer.effect}
          params={previewParams}
          ratio={studio.ratio}
          bar={studio.bar}
          onSeekRatio={(ratio) => studio.seek(ratio * duration)}
          onEffectEnabled={(enabled) => {
            void store().setEffectEnabled(layer.role, enabled)
          }}
        />
        <LayerSettings
          layer={layer}
          imageUrl={imageUrl}
          params={previewParams}
          onInstrument={(instrumentId) => {
            void store()
              .setInstrument(layer.role, instrumentId)
              .then(() => remapRole(layer.role))
          }}
          onEffect={(effectId) => {
            void store()
              .setEffect(layer.role, effectId)
              .then(() => remapRole(layer.role))
          }}
          onParamPreview={(key, value) => {
            const base =
              draftParams?.role === layer.role
                ? draftParams.params
                : layer.params
            setDraftParams({
              role: layer.role,
              params: { ...base, [key]: value },
            })
          }}
          onParamCommit={(key, value) => {
            const base =
              draftParams?.role === layer.role
                ? draftParams.params
                : layer.params
            setDraftParams({
              role: layer.role,
              params: { ...base, [key]: value },
            })
            void store()
              .setParam(layer.role, key, value)
              .then(() => {
                setDraftParams(null)
                return remapRole(layer.role)
              })
          }}
          onReset={() => {
            setDraftParams(null)
            void store()
              .resetToRecommended(layer.role)
              .then(() => remapRole(layer.role))
          }}
          onChangeRole={(to) => {
            setDraftParams(null)
            void store()
              .changeRole(layer.role, to)
              .then(() => remapAll())
          }}
        />
      </div>

      <Timeline
        project={project}
        tracks={tracks}
        selectedRole={activeRole}
        imageUrls={imageUrls}
        playing={studio.playing}
        seconds={studio.seconds}
        duration={duration}
        ratio={studio.ratio}
        bar={studio.bar}
        metronome={metronome}
        regenHint={studio.regenHint}
        onPlay={studio.play}
        onStop={studio.stop}
        onSeek={studio.seek}
        onSelect={(role: Role) => store().selectRole(role)}
        onMute={(role, muted) => {
          void store().setMuted(role, muted)
        }}
        onSolo={(role, soloed) => {
          void store().setSoloed(role, soloed)
        }}
        onVolume={(role, volume) => {
          void store().setVolume(role, volume, { persist: false })
        }}
        onVolumeCommit={(role, volume) => {
          void store().setVolume(role, volume)
        }}
        onBpm={(bpm) => {
          void store().setBpm(bpm)
        }}
        onMetronome={(on) => {
          setMetronome(on)
          studio.setMetronome(on)
        }}
        onKey={(tonic, mode) => {
          void store().setKey({ tonic, mode })
        }}
      />
    </div>
  )
}
