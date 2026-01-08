import { useState, useCallback, useEffect } from 'react'
import type { Project, ProjectMeta } from '../types/project'
import type { LocaleFile } from '../types/locale'

const PROJECTS_LIST_KEY = 'translater-projects-list'
const PROJECT_DATA_PREFIX = 'translater-project-'

function getProjectDataKey(projectId: string): string {
  return `${PROJECT_DATA_PREFIX}${projectId}`
}

// Calculate translation progress for a project
function calculateProjectProgress(project: Project): number {
  const { localeFiles, baseLocale, targetLocale } = project
  if (localeFiles.length < 2) return 0

  const baseFile = localeFiles.find(f => f.name === baseLocale)
  const targetFile = localeFiles.find(f => f.name === targetLocale)
  if (!baseFile || !targetFile) return 0

  const baseKeys = Object.keys(baseFile.flatData)
  if (baseKeys.length === 0) return 100

  let translated = 0
  for (const key of baseKeys) {
    const targetValue = targetFile.flatData[key]
    if (targetValue && targetValue.trim() !== '') {
      translated++
    }
  }

  return Math.round((translated / baseKeys.length) * 100)
}

function loadProjectsList(): ProjectMeta[] {
  const stored = localStorage.getItem(PROJECTS_LIST_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      console.warn('Failed to parse projects list')
    }
  }
  return []
}

function saveProjectsList(projects: ProjectMeta[]): void {
  localStorage.setItem(PROJECTS_LIST_KEY, JSON.stringify(projects))
}

function loadProject(projectId: string): Project | null {
  const key = getProjectDataKey(projectId)
  const stored = localStorage.getItem(key)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      console.warn(`Failed to parse project ${projectId}`)
    }
  }
  return null
}

function saveProject(project: Project): void {
  const key = getProjectDataKey(project.id)
  localStorage.setItem(key, JSON.stringify(project))
}

function deleteProjectData(projectId: string): void {
  const key = getProjectDataKey(projectId)
  localStorage.removeItem(key)
  // Also clean up edits and flags for this project
  localStorage.removeItem(`translater-edits-${projectId}`)
  localStorage.removeItem(`translater-flags-${projectId}`)
}

export interface UseProjectsReturn {
  projects: ProjectMeta[]
  activeProject: Project | null
  createProject: (name: string, localeFiles: LocaleFile[], baseLocale: string, targetLocale: string) => Project
  switchProject: (projectId: string) => void
  updateActiveProject: (updates: Partial<Omit<Project, 'id' | 'createdAt'>>) => void
  deleteProject: (projectId: string) => void
  renameProject: (projectId: string, name: string) => void
  clearActiveProject: () => void
}

export function useProjects(): UseProjectsReturn {
  const [projects, setProjects] = useState<ProjectMeta[]>(() => loadProjectsList())
  const [activeProject, setActiveProject] = useState<Project | null>(null)

  // Load active project from localStorage on mount (restore last session)
  useEffect(() => {
    const lastProjectId = localStorage.getItem('translater-active-project')
    if (lastProjectId) {
      const project = loadProject(lastProjectId)
      if (project) {
        setActiveProject(project)
      }
    }
  }, [])

  // Save active project ID to localStorage
  useEffect(() => {
    if (activeProject) {
      localStorage.setItem('translater-active-project', activeProject.id)
    } else {
      localStorage.removeItem('translater-active-project')
    }
  }, [activeProject?.id])

  const createProject = useCallback((
    name: string,
    localeFiles: LocaleFile[],
    baseLocale: string,
    targetLocale: string
  ): Project => {
    const now = Date.now()
    const project: Project = {
      id: crypto.randomUUID(),
      name,
      createdAt: now,
      updatedAt: now,
      localeFiles,
      baseLocale,
      targetLocale
    }

    // Save full project data
    saveProject(project)

    // Update projects list
    const meta: ProjectMeta = {
      id: project.id,
      name: project.name,
      description: project.description,
      updatedAt: project.updatedAt,
      progress: calculateProjectProgress(project)
    }
    const newList = [meta, ...projects]
    setProjects(newList)
    saveProjectsList(newList)

    // Set as active
    setActiveProject(project)

    return project
  }, [projects])

  const switchProject = useCallback((projectId: string) => {
    const project = loadProject(projectId)
    if (project) {
      setActiveProject(project)
    }
  }, [])

  const updateActiveProject = useCallback((updates: Partial<Omit<Project, 'id' | 'createdAt'>>) => {
    if (!activeProject) return

    const updatedProject: Project = {
      ...activeProject,
      ...updates,
      updatedAt: Date.now()
    }

    // Save updated project
    saveProject(updatedProject)
    setActiveProject(updatedProject)

    // Update metadata in list
    setProjects(prev => {
      const updated = prev.map(p =>
        p.id === updatedProject.id
          ? {
              id: p.id,
              name: updatedProject.name,
              description: updatedProject.description,
              updatedAt: updatedProject.updatedAt,
              progress: calculateProjectProgress(updatedProject)
            }
          : p
      )
      saveProjectsList(updated)
      return updated
    })
  }, [activeProject])

  const deleteProject = useCallback((projectId: string) => {
    // Remove from list
    setProjects(prev => {
      const updated = prev.filter(p => p.id !== projectId)
      saveProjectsList(updated)
      return updated
    })

    // Delete project data
    deleteProjectData(projectId)

    // If active project was deleted, clear it
    if (activeProject?.id === projectId) {
      setActiveProject(null)
    }
  }, [activeProject?.id])

  const renameProject = useCallback((projectId: string, name: string) => {
    // Update in list
    setProjects(prev => {
      const updated = prev.map(p =>
        p.id === projectId
          ? { ...p, name, updatedAt: Date.now() }
          : p
      )
      saveProjectsList(updated)
      return updated
    })

    // Update full project data if it exists
    const project = loadProject(projectId)
    if (project) {
      const updated = { ...project, name, updatedAt: Date.now() }
      saveProject(updated)

      // Update active project if it's the one being renamed
      if (activeProject?.id === projectId) {
        setActiveProject(updated)
      }
    }
  }, [activeProject?.id])

  const clearActiveProject = useCallback(() => {
    setActiveProject(null)
  }, [])

  return {
    projects,
    activeProject,
    createProject,
    switchProject,
    updateActiveProject,
    deleteProject,
    renameProject,
    clearActiveProject
  }
}
