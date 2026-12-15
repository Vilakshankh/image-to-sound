import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '../../components/ui/button'
import { formatClock, songDurationSeconds } from '../../lib/time'
import { useProjectStore } from '../../state/project-store'
import { hasMelody } from '../../types'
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
  const [natural, setNatural] = useState<{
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

  const duration = current
    ? songDurationSeconds(current.bars, current.bpm)
    : 0
  const clock = formatClock(duration)
  const ready = current ? hasMelody(current) : false
  const melody = current?.layers.melody
  const previewAspect = aspectRatioValue(
    current?.aspect ?? '16:9',
    natural,
  )

  if (!id) {
    return (
      <div className="min-h-dvh bg-page px-6 py-10 text-ink">
        Missing project.
      </div>
    )
  }

  if (!current || current.id !== id || !melody) {
    return (
      <div className="min-h-dvh bg-page px-6 py-10 text-muted">
        {status === 'ready' && error ? error : 'Loading…'}
      </div>
    )
  }

  const project = current

  const openFocus = () => {
    if (!hasMelody(project)) return
    const store = useProjectStore.getState()
    store.selectRole('melody')
    void store.applyKeySuggestion().then(() => {
      navigate(`/projects/${project.id}`)
    })
  }

  return (
    <div className="min-h-dvh bg-page text-ink">
      <div className="mx-auto flex min-h-dvh max-w-[1440px] flex-col gap-5 px-6 py-7">
        <header className="flex flex-wrap items-center gap-4">
          <Link
            to="/"
            className="text-[13px] text-ink no-underline hover:underline"
          >
            ← Projects
          </Link>
          <h1 className="font-display text-[32px] leading-tight tracking-tight">
            Melody
          </h1>
          <div className="flex-1" />
          <Button
            size="lg"
            className="font-medium"
            disabled={!ready}
            onClick={openFocus}
          >
            Focus
          </Button>
        </header>

        <div className="flex flex-wrap items-start gap-5">
          <div className="min-w-0 flex-[999_1_600px]">
            <LayerCard
              layer={melody}
              imageUrl={
                melody.imageId ? imageUrls[melody.imageId] : undefined
              }
              aspectRatio={previewAspect}
              fit={project.fit}
              startLabel="0:00"
              endLabel={clock}
              onImage={(file) => {
                void useProjectStore.getState().setLayerImage(
                  'melody',
                  file,
                  file.name,
                )
              }}
              onRemove={() => {
                void useProjectStore.getState().removeLayerImage('melody')
              }}
              onPreviewLoad={(size) => setNatural(size)}
            />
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
