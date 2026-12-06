import { useParams } from 'react-router'
import { PlaceholderNav } from '../PlaceholderNav'

export function DawScreen() {
  const { id } = useParams()

  return (
    <div className="min-h-dvh bg-page text-ink">
      <PlaceholderNav current="DAW" />
      <main className="mx-auto flex max-w-5xl flex-col gap-4 px-6 py-10">
        <p className="font-display text-3xl tracking-tight">DAW</p>
        <p className="max-w-xl text-sm text-muted">
          Placeholder for the studio. Route is{' '}
          <code className="text-ink">/projects/:id</code>. Project id:{' '}
          <code className="text-ink">{id}</code>. This is not the real DAW
          screen.
        </p>
      </main>
    </div>
  )
}
