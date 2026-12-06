import { useState } from 'react'
import { SineIcon } from '../../components/SineIcon'
import { WhyBubble } from '../../components/WhyBubble'
import { Button } from '../../components/ui/button'
import { cn } from '../../lib/cn'
import {
  DEFAULT_INSTRUMENT,
  emptyStateHint,
  recommendedWhy,
  ROLE_LABELS,
} from '../../mappings'
import type { FitMode, Layer } from '../../types'
import { isLayerFilled } from '../../types'
import { objectFitFor } from './framing'

export function LayerCard({
  layer,
  imageUrl,
  aspectRatio,
  fit,
  startLabel,
  endLabel,
  onImage,
  onRemove,
  onPreviewLoad,
}: {
  layer: Layer
  imageUrl?: string
  aspectRatio: number
  fit: FitMode
  startLabel: string
  endLabel: string
  onImage: (file: File) => void
  onRemove: () => void
  onPreviewLoad?: (size: { width: number; height: number }) => void
}) {
  const filled = isLayerFilled(layer)
  const [dragging, setDragging] = useState(false)
  const roleLabel = ROLE_LABELS[layer.role]
  const hint = emptyStateHint(layer.role)
  const fitNote = filled ? (layer.analysis?.fitLabel ?? 'Fit pending') : hint
  const fitWhy = filled
    ? (layer.analysis?.fitWhy ??
      'Image analysis will explain this fit in a later step. The picture still spans the whole song, left to right.')
    : recommendedWhy(DEFAULT_INSTRUMENT[layer.role])

  function takeFile(file: File | undefined) {
    if (!file || !file.type.startsWith('image/')) return
    onImage(file)
  }

  return (
    <article className="flex flex-col border border-line bg-surface">
      <div className="px-3.5 pt-3">
        <strong className="text-[15px] font-medium">{roleLabel}</strong>
      </div>
      {filled && imageUrl ? (
        <div
          className="relative mx-3.5 mt-2.5 overflow-hidden bg-black"
          style={{ aspectRatio: String(aspectRatio) }}
        >
          <img
            src={imageUrl}
            alt=""
            className="h-full w-full"
            style={{ objectFit: objectFitFor(fit) }}
            onLoad={(event) => {
              onPreviewLoad?.({
                width: event.currentTarget.naturalWidth,
                height: event.currentTarget.naturalHeight,
              })
            }}
          />
          <div className="pointer-events-none absolute inset-0 border-2 border-dashed border-gray-400" />
          {layer.fileName ? (
            <span className="absolute bottom-2 left-2 bg-black/80 px-2 py-0.5 text-xs text-ink">
              {layer.fileName}
            </span>
          ) : null}
          <Button
            variant="solid"
            aria-label="Remove image"
            className="absolute top-2 right-2 size-8 px-0"
            onClick={onRemove}
          >
            ✕
          </Button>
        </div>
      ) : (
        <label
          className={cn(
            'relative mx-3.5 mt-2.5 flex cursor-pointer flex-col items-center justify-center gap-1.5 border-2 border-dashed border-gray-500 text-muted',
            dragging && 'border-ink bg-raised text-ink',
          )}
          style={{ aspectRatio: String(aspectRatio) }}
          onDragEnter={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={(event) => {
            event.preventDefault()
            if (event.currentTarget.contains(event.relatedTarget as Node)) return
            setDragging(false)
          }}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            takeFile(event.dataTransfer.files[0])
          }}
        >
          <input
            type="file"
            accept="image/*"
            aria-label={`Add image for ${roleLabel}`}
            className="absolute size-px opacity-0"
            onChange={(event) => {
              takeFile(event.currentTarget.files?.[0])
              event.currentTarget.value = ''
            }}
          />
          <SineIcon className="text-gray-400" />
          <span className="text-sm font-medium text-ink">
            Drop an image or browse
          </span>
        </label>
      )}
      <div className="mx-3.5 mt-1.5 flex justify-between text-[11px] text-muted">
        <span>{startLabel} start</span>
        <span>end {endLabel}</span>
      </div>
      <div className="flex items-center gap-1 px-3.5 pt-1.5 pb-3.5">
        <span className="text-xs text-muted">{fitNote}</span>
        <WhyBubble label="Why this suggestion">{fitWhy}</WhyBubble>
      </div>
    </article>
  )
}
