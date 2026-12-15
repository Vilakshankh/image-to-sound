import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '../../components/ui/button'
import { useProjectStore } from '../../state/project-store'
import { layerVolume, type Role } from '../../types'
import { exportMix } from '../../engine/audio/export-mix'
import { FocusToggle } from '../play/FocusToggle'
import type { ProjectSession } from '../play/useProjectSession'
import { ImageViewer } from './ImageViewer'
import { LayerSettings } from './LayerSettings'
import { Timeline } from './Timeline'

export function DawScreen({
  session,
  onFocusModeChange,
}: {
  session: ProjectSession
  onFocusModeChange: (on: boolean) => void
}) {
  const {
    current,
    layer,
    tracks,
    imageUrl,
    imageUrls,
    duration,
    studio,
    aspect,
    remapRole,
  } = session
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

  if (!current || !layer) return null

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
  const activeRole = layer.role

  return (
    <div className="flex min-h-dvh flex-col bg-page text-ink" data-screen="studio">
      <header className="flex h-[52px] flex-wrap items-center justify-between gap-3 border-b border-line px-5">
        <div className="flex items-center gap-4">
          <Link
            to={`/projects/${project.id}/layers`}
            className="text-[13px] text-ink no-underline hover:underline"
          >
            ← Melody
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
        <div className="flex items-center gap-2">
          <FocusToggle on={false} onChange={onFocusModeChange} />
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
                    layers: tracks.map((track) => ({
                      role: track.role,
                      instrument: track.instrument,
                      notes: track.notes,
                      muted: track.muted,
                      soloed: track.soloed,
                      volume: layerVolume(track),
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
        </div>
      </header>

      <div className="flex flex-wrap gap-3 px-3 pt-3">
        <ImageViewer
          layer={layer}
          imageUrl={imageUrl}
          fit={project.fit}
          aspect={aspect}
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
