import { useState, useRef, useEffect } from 'react'
import type { ProjectMeta } from '../types/project'
import { ConfirmModal } from './ConfirmModal'

interface ProjectSelectorProps {
  projects: ProjectMeta[]
  activeProjectId: string | null
  activeProjectName: string | null
  activeProjectProgress?: number
  onSwitch: (projectId: string) => void
  onNew: () => void
  onSettings: () => void
  onDelete: (projectId: string) => void
}

interface DeleteConfirmState {
  projectId: string
  projectName: string
}

export function ProjectSelector({
  projects,
  activeProjectId,
  activeProjectName,
  activeProjectProgress = 0,
  onSwitch,
  onNew,
  onSettings,
  onDelete
}: ProjectSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleSwitch = (projectId: string) => {
    onSwitch(projectId)
    setIsOpen(false)
  }

  const handleDeleteClick = (e: React.MouseEvent, projectId: string, projectName: string) => {
    e.stopPropagation()
    setDeleteConfirm({ projectId, projectName })
  }

  const handleDeleteConfirm = () => {
    if (deleteConfirm) {
      onDelete(deleteConfirm.projectId)
      setDeleteConfirm(null)
    }
  }

  const handleDeleteCancel = () => {
    setDeleteConfirm(null)
  }

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  if (!activeProjectId) {
    return null
  }

  return (
    <div className="project-selector" ref={dropdownRef}>
      <button
        className="project-selector-trigger"
        onClick={() => setIsOpen(!isOpen)}
        title="Switch project"
      >
        <span className="project-icon">📁</span>
        <div className="project-trigger-content">
          <span className="project-name">{activeProjectName || 'Untitled'}</span>
          <div className="project-mini-progress">
            <div className="project-mini-progress-fill" style={{ width: `${activeProjectProgress}%` }} />
          </div>
        </div>
        <span className="dropdown-arrow">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="project-dropdown">
          <div className="project-list">
            {projects.length === 0 ? (
              <div className="project-empty">No projects yet</div>
            ) : (
              projects.map(project => (
                <div
                  key={project.id}
                  className={`project-item ${project.id === activeProjectId ? 'active' : ''}`}
                  onClick={() => handleSwitch(project.id)}
                >
                  <div className="project-item-info">
                    <div className="project-item-header">
                      <span className="project-item-name">{project.name}</span>
                      <span className="project-item-progress">{project.progress ?? 0}%</span>
                    </div>
                    {project.description && (
                      <span className="project-item-description">{project.description}</span>
                    )}
                    <div className="project-item-progress-bar">
                      <div className="project-item-progress-fill" style={{ width: `${project.progress ?? 0}%` }} />
                    </div>
                    <span className="project-item-date">{formatDate(project.updatedAt)}</span>
                  </div>
                  <div className="project-item-actions">
                    <button
                      className="project-action-btn delete"
                      onClick={(e) => handleDeleteClick(e, project.id, project.name)}
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="project-dropdown-footer">
            <button className="settings-project-btn" onClick={() => { onSettings(); setIsOpen(false) }}>
              Project Settings
            </button>
            <button className="new-project-btn" onClick={() => { onNew(); setIsOpen(false) }}>
              + New Project
            </button>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <ConfirmModal
          title="Delete Project"
          message={`Are you sure you want to delete "${deleteConfirm.projectName}"? This action cannot be undone.`}
          confirmLabel="Delete"
          cancelLabel="Cancel"
          variant="danger"
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}
    </div>
  )
}
