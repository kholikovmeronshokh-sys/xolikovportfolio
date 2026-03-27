import { mkdir, readFile, writeFile } from 'fs/promises'
import path from 'path'

const PROJECTS_KEY = 'portfolio:projects'
const PROJECTS_FILE = path.join(process.cwd(), 'data', 'projects.json')

type Project = Record<string, any>
export class StorageConfigError extends Error {}

export async function getKV() {
  try {
    if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
      const { kv } = await import('@vercel/kv')
      return kv
    }
  } catch (error) {
    console.log('KV not available, using memory store')
  }

  return null
}

async function getFileProjects(): Promise<Project[]> {
  try {
    const raw = await readFile(PROJECTS_FILE, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch (error: any) {
    if (error?.code === 'ENOENT') {
      return []
    }

    console.error('Failed to read local project file:', error)
    return []
  }
}

export async function getProjects(): Promise<Project[]> {
  const kvClient = await getKV()

  if (kvClient) {
    return (await kvClient.get(PROJECTS_KEY)) || []
  }

  return getFileProjects()
}

export async function saveProjects(projects: Project[]) {
  const kvClient = await getKV()

  if (kvClient) {
    await kvClient.set(PROJECTS_KEY, projects)
    return
  }

  if (process.env.VERCEL) {
    throw new StorageConfigError(
      'Storage is not configured on Vercel. Connect Vercel KV and add KV_REST_API_URL plus KV_REST_API_TOKEN.'
    )
  }

  await mkdir(path.dirname(PROJECTS_FILE), { recursive: true })
  await writeFile(PROJECTS_FILE, JSON.stringify(projects, null, 2), 'utf8')
}
