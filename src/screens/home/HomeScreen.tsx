import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '../../components/ui/button'
import { useProjectStore } from '../../state/project-store'
import { NewProjectCard } from './NewProjectCard'
import { ProjectCard } from './ProjectCard'

export function HomeScreen() {
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)
  const projects = useProjectStore((state) => state.projects)
  const imageUrls = useProjectStore((state) => state.imageUrls)
  const createProject = useProjectStore((state) => state.createProject)
  const count = projects.length

  useEffect(() => {
    void useProjectStore.getState().loadProjects()
  }, [])

  async function onNewProject() {
    if (creating) return
    setCreating(true)
    try {
      const project = await createProject()
      void navigate(`/projects/${project.id}/layers`)
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="min-h-dvh bg-page text-ink">
      <main className="flex flex-col gap-6 px-6 py-7">
        <header className="flex flex-wrap items-center gap-4">
          <h1 className="font-display text-[32px] leading-tight font-medium tracking-tight">
            Projects
          </h1>
          <span className="text-muted">
            {count} {count === 1 ? 'song' : 'songs'}
          </span>
          <div className="flex-1" />
          <Button
            size="lg"
            className="font-semibold"
            disabled={creating}
            onClick={() => void onNewProject()}
          >
            <span className="text-lg leading-none">+</span>
            New project
          </Button>
        </header>

        <div className="grid grid-cols-3 gap-5">
          <NewProjectCard disabled={creating} onCreate={() => void onNewProject()} />
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              imageUrls={imageUrls}
            />
          ))}
        </div>
      </main>
    </div>
  )
}
