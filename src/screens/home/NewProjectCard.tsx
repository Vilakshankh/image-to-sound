import { SineIcon } from '../../components/SineIcon'
import { focusRing } from '../../components/ui/styles'

export function NewProjectCard({
  disabled,
  onCreate,
}: {
  disabled?: boolean
  onCreate: () => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onCreate}
      className={`flex min-h-[260px] flex-col items-center justify-center gap-2.5 border-2 border-dashed border-line bg-transparent px-5 py-5 text-center text-ink hover:not-disabled:bg-raised disabled:text-muted ${focusRing}`}
    >
      <SineIcon className="text-muted" />
      <strong className="text-base font-semibold">New project</strong>
      <span className="text-[13px] text-muted">
        Add images for each song layer and hear them play.
      </span>
    </button>
  )
}
