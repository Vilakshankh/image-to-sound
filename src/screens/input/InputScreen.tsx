import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { FillMeter } from '../../components/FillMeter'
import { Button } from '../../components/ui/button'
import { formatClock, songDurationSeconds } from '../../lib/time'
import { ROLES } from '../../mappings'
import { useProjectStore } from '../../state/project-store'
import { filledCount, filledRoles, type Role } from '../../types'
import { FramingPanel } from './FramingPanel'
import { aspectRatioValue } from './framing'
import { LayerCard } from './LayerCard'

export function InputScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const current = useProjectStore((state) => state.current)
  const status = useProjectStore((state) => state.status)
  const error = useProjectStore((state) => state.error)
  const imageUrls = useProjectStore((state) => state.imageUrls)
  const [firstNatural, setFirstNatural] = useState<{
    width: number
    height: number
  }>()

  useEffect(() => {
    if (!id) return
    void (async () => {
      await useProjectStore.getState().ensureProject(id)
      await useProjectStore.getState().analyzeMissing()
    })()
  }, [id])

  const filled = current ? filledCount(current) : 0
  const missing = 5 - filled
  const duration = current
    ? songDurationSeconds(current.bars, current.bpm)
    : 0
  const clock = formatClock(duration)
  const firstFilled = current ? filledRoles(current)[0] : undefined
  const previewAspect = aspectRatioValue(
    current?.aspect ?? '16:9',
    firstFilled ? firstNatural : undefined,
  )

  const layers = useMemo(
    () => (current ? ROLES.map((role) => current.layers[role]) : []),
    [current],
  )

  if (!id) {
    return (
      <div className="min-h-dvh bg-page px-6 py-10 text-ink">
        Missing project.
      </div>
    )
  }

  if (!current || current.id !== id) {
    return (
      <div className="min-h-dvh bg-page px-6 py-10 text-muted">
        {status === 'ready' && error ? error : 'Loading song layers…'}
      </div>
    )
  }

  const project = current

  const startStudio = () => {
    const first = filledRoles(project)[0]
    if (!first) return
    const store = useProjectStore.getState()
    store.selectRole(first)
    void store.applyKeySuggestion().then(() => {
      navigate(`/projects/${project.id}`)
    })
  }

  const assignImage = (role: Role, file: File) => {
    void useProjectStore.getState().setLayerImage(role, file, file.name)
  }

  return (
    <div className="min-h-dvh bg-page text-ink">
      <div className="mx-auto flex min-h-dvh max-w-[1440px] flex-col gap-5 px-6 py-7">
        <header className="flex flex-wrap items-center gap-4">
          <h1 className="font-display text-[32px] leading-tight tracking-tight">
            Song layers
          </h1>
          <FillMeter filled={filled} />
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            {missing > 0 ? (
              <span className="text-[13px] text-muted">
                {missing} {missing === 1 ? 'layer' : 'layers'} missing
              </span>
            ) : (
              <span className="text-[13px] text-muted">All layers filled</span>
            )}
            <Button
              size="lg"
              className="font-medium"
              disabled={filled < 1}
              onClick={startStudio}
            >
              Start studio
            </Button>
          </div>
        </header>

        <div className="flex flex-wrap items-start gap-5">
          <div className="grid min-w-0 flex-[999_1_600px] grid-cols-3 content-start gap-4">
            {layers.map((layer) => (
              <LayerCard
                key={layer.role}
                layer={layer}
                imageUrl={
                  layer.imageId ? imageUrls[layer.imageId] : undefined
                }
                aspectRatio={previewAspect}
                fit={project.fit}
                startLabel="0:00"
                endLabel={clock}
                onImage={(file) => assignImage(layer.role, file)}
                onRemove={() => {
                  void useProjectStore.getState().removeLayerImage(layer.role)
                }}
                onPreviewLoad={
                  layer.role === firstFilled
                    ? (size) => setFirstNatural(size)
                    : undefined
                }
              />
            ))}
          </div>
          <FramingPanel
            aspect={project.aspect}
            fit={project.fit}
            bars={project.bars}
            bpm={project.bpm}
            durationSeconds={duration}
            onAspect={(aspect) => {
              void useProjectStore.getState().setAspect(aspect)
            }}
            onFit={(fit) => {
              void useProjectStore.getState().setFit(fit)
            }}
            onBars={(bars) => {
              void useProjectStore.getState().setBars(bars)
            }}
            onBpm={(bpm) => {
              void useProjectStore.getState().setBpm(bpm)
            }}
          />
        </div>
      </div>
    </div>
  )
}
