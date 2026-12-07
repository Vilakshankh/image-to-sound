import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { normalizeProject, type Project } from '../types'

const DB_NAME = 'image-to-sound'
const DB_VERSION = 1

interface ImageToSoundDB extends DBSchema {
  projects: {
    key: string
    value: Project
  }
  images: {
    key: string
    value: Blob
  }
}

let dbPromise: Promise<IDBPDatabase<ImageToSoundDB>> | null = null

function db(): Promise<IDBPDatabase<ImageToSoundDB>> {
  if (!dbPromise) {
    dbPromise = openDB<ImageToSoundDB>(DB_NAME, DB_VERSION, {
      upgrade(database) {
        if (!database.objectStoreNames.contains('projects')) {
          database.createObjectStore('projects', { keyPath: 'id' })
        }
        if (!database.objectStoreNames.contains('images')) {
          database.createObjectStore('images')
        }
      },
    })
  }
  return dbPromise
}

export async function listProjects(): Promise<Project[]> {
  const projects = await (await db()).getAll('projects')
  return projects.map(normalizeProject).sort((a, b) => b.updatedAt - a.updatedAt)
}

export async function getProject(id: string): Promise<Project | undefined> {
  const project = await (await db()).get('projects', id)
  return project ? normalizeProject(project) : undefined
}

export async function putProject(project: Project): Promise<void> {
  await (await db()).put('projects', project)
}

export async function deleteProject(id: string): Promise<void> {
  await (await db()).delete('projects', id)
}

export async function getImage(id: string): Promise<Blob | undefined> {
  return (await db()).get('images', id)
}

export async function putImage(id: string, blob: Blob): Promise<void> {
  await (await db()).put('images', blob, id)
}

export async function deleteImage(id: string): Promise<void> {
  await (await db()).delete('images', id)
}

export function imageIdsIn(project: Project): string[] {
  return Object.values(project.layers)
    .map((layer) => layer.imageId)
    .filter((id): id is string => id !== null)
}

export async function deleteOrphanImages(
  candidates: string[],
  projects: Project[],
): Promise<void> {
  if (candidates.length === 0) return
  const used = new Set(projects.flatMap(imageIdsIn))
  await Promise.all(
    candidates
      .filter((id) => !used.has(id))
      .map((id) => deleteImage(id)),
  )
}
