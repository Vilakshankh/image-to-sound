import { Link } from 'react-router'

const links = [
  { to: '/', label: 'Home /' },
  { to: '/projects/demo', label: 'Focus /projects/:id' },
  { to: '/projects/demo/layers', label: 'Input /projects/:id/layers' },
] as const

export function PlaceholderNav({ current }: { current: string }) {
  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-line px-6 py-4">
      <p className="font-display text-lg tracking-tight text-ink">
        Image to Sound
      </p>
      <p className="text-sm text-muted">scaffold</p>
      <nav className="ml-auto flex flex-wrap gap-2">
        {links.map((link) => {
          const active = link.label.split(' ')[0] === current
          return (
            <Link
              key={link.to}
              to={link.to}
              className={
                active
                  ? 'inline-flex h-8 items-center border border-white bg-white px-3 text-sm text-black'
                  : 'inline-flex h-8 items-center border border-line px-3 text-sm text-ink hover:bg-raised'
              }
            >
              {link.label}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
