import { useParams } from 'react-router'
import { PlaceholderNav } from '../PlaceholderNav'

export function InputScreen() {
  const { id } = useParams()

  return (
    <div className="min-h-dvh bg-page text-ink">
      <PlaceholderNav current="Input" />
      <main className="mx-auto flex max-w-5xl flex-col gap-4 px-6 py-10">
        <p className="font-display text-3xl tracking-tight">Input</p>
        <p className="max-w-xl text-sm text-muted">
          Placeholder for song layers and framing. Route is{' '}
          <code className="text-ink">/projects/:id/layers</code>. Project id:{' '}
          <code className="text-ink">{id}</code>. This is not the real Input
          screen.
        </p>
      </main>
    </div>
  )
}
