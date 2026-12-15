import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { formatClock, formatEdited, songDurationSeconds } from '../../lib/time'
import { ROLE_LABELS } from '../../mappings'
import { hasMelody } from '../../types'
import type { Project } from '../../types'

type Slide = {
  role: 'melody'
  url: string | undefined
}

export function ProjectCard({
  project,
  imageUrls,
}: {
  project: Project
  imageUrls: Record<string, string>
}) {
  const navigate = useNavigate()
  const scroller = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  const melodyId = project.layers.melody.imageId
  const slides: Slide[] = melodyId
    ? [{ role: 'melody', url: imageUrls[melodyId] }]
    : []

  const duration = formatClock(songDurationSeconds(project.bars, project.bpm))
  const focusPath = `/projects/${project.id}`

  function goTo(next: number) {
    const el = scroller.current
    if (!el || slides.length === 0) return
    const clamped = (next + slides.length) % slides.length
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' })
    setIndex(clamped)
  }

  function openProject() {
    void navigate(hasMelody(project) ? focusPath : `${focusPath}/layers`)
  }

  return (
    <article className="flex flex-col overflow-hidden border border-line bg-surface">
      <div className="relative" data-active-role={slides[index]?.role ?? ''}>
        <div
          ref={scroller}
          aria-label="Project images"
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onScroll={(event) => {
            const el = event.currentTarget
            if (el.clientWidth === 0) return
            setIndex(Math.round(el.scrollLeft / el.clientWidth))
          }}
        >
          {slides.length === 0 ? (
            <button
              type="button"
              onClick={openProject}
              className="flex aspect-video min-w-full shrink-0 snap-start items-center justify-center bg-raised text-sm text-muted"
            >
              No images yet
            </button>
          ) : (
            slides.map((slide) => (
              <button
                key={slide.role}
                type="button"
                onClick={openProject}
                className="relative aspect-video min-w-full shrink-0 snap-start bg-raised"
              >
                {slide.url ? (
                  <img
                    src={slide.url}
                    alt=""
                    className="absolute inset-0 size-full object-cover"
                  />
                ) : null}
                <span className="absolute bottom-2.5 left-2.5 bg-black/80 px-2 py-0.5 text-xs text-white">
                  {ROLE_LABELS[slide.role]}
                </span>
              </button>
            ))
          )}
        </div>
        {slides.length > 1 ? (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={(event) => {
                event.stopPropagation()
                goTo(index - 1)
              }}
              className="absolute top-1/2 left-2 size-8 -translate-y-1/2 border-0 bg-white text-black"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={(event) => {
                event.stopPropagation()
                goTo(index + 1)
              }}
              className="absolute top-1/2 right-2 size-8 -translate-y-1/2 border-0 bg-white text-black"
            >
              ›
            </button>
            <div className="pointer-events-none absolute inset-x-0 top-2.5 flex justify-center gap-1.5">
              {slides.map((slide, i) => (
                <span
                  key={slide.role}
                  className={
                    i === index ? 'size-1.5 bg-white' : 'size-1.5 bg-white/50'
                  }
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
      <Link
        to={hasMelody(project) ? focusPath : `${focusPath}/layers`}
        className="flex items-baseline justify-between gap-2 px-3.5 py-3.5 text-ink no-underline"
      >
        <span>
          <strong className="block text-[15px] font-semibold">{project.name}</strong>
          <span className="text-xs text-muted">
            {hasMelody(project) ? 'Melody' : 'No image'} · {duration}
          </span>
        </span>
        <span className="shrink-0 text-xs text-muted whitespace-nowrap">
          {formatEdited(project.updatedAt)}
        </span>
      </Link>
    </article>
  )
}
