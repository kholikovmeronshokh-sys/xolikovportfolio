// Client-side storage wrapper that syncs with API when available.
export const clientStorage = {
  async saveProject(project: any, token: string) {
    const projects = this.getLocalProjects()
    const existing = projects.findIndex((p: any) => p.id === project.id)

    if (existing >= 0) {
      projects[existing] = project
    } else {
      projects.unshift(project)
    }

    localStorage.setItem('portfolio_projects', JSON.stringify(projects))

    try {
      const url = existing >= 0 ? `/api/projects/${project.id}` : '/api/projects'
      const method = existing >= 0 ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(project)
      })

      if (!res.ok) {
        const message = await res.text()
        console.error('API save failed, using localStorage only:', message)
      }
    } catch (error) {
      console.error('API save failed, using localStorage only:', error)
    }

    return project
  },

  async getProjects() {
    const local = this.getLocalProjects()

    try {
      const res = await fetch('/api/projects')
      if (!res.ok) {
        return local
      }

      const apiProjects = await res.json()
      if (Array.isArray(apiProjects) && apiProjects.length > 0) {
        const merged = [...apiProjects]

        for (const project of local) {
          if (!merged.some((item: any) => item.id === project.id)) {
            merged.unshift(project)
          }
        }

        localStorage.setItem('portfolio_projects', JSON.stringify(merged))
        return merged
      }
    } catch (error) {
      console.error('API fetch failed:', error)
    }

    return local
  },

  async getProject(id: string) {
    const projects = await this.getProjects()
    return projects.find((p: any) => p.id === id)
  },

  async deleteProject(id: string, token: string) {
    const projects = this.getLocalProjects()
    const filtered = projects.filter((p: any) => p.id !== id)
    localStorage.setItem('portfolio_projects', JSON.stringify(filtered))

    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (!res.ok) {
        const message = await res.text()
        console.error('API delete failed, using localStorage only:', message)
      }
    } catch (error) {
      console.error('API delete failed, using localStorage only:', error)
    }
  },

  getLocalProjects(): any[] {
    if (typeof window === 'undefined') return []
    const data = localStorage.getItem('portfolio_projects')
    return data ? JSON.parse(data) : []
  }
}
