import type { LocaleFile } from './locale'

export interface Project {
  id: string
  name: string
  description?: string
  website?: string
  comment?: string
  createdAt: number
  updatedAt: number
  localeFiles: LocaleFile[]
  baseLocale: string
  targetLocale: string
}

// Lightweight metadata for project list (doesn't include locale files)
export interface ProjectMeta {
  id: string
  name: string
  description?: string
  updatedAt: number
  // Cached progress for display in selector
  progress?: number
}
