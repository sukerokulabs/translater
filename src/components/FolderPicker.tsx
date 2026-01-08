import { useRef } from 'react'
import type { ProjectMeta } from '../types/project'

interface FolderPickerProps {
  onSelect: () => Promise<void>
  onFileUpload: (file: File) => Promise<void>
  isLoading: boolean
  existingProjects?: ProjectMeta[]
  onOpenProject?: (projectId: string) => void
  isFileSystemSupported?: boolean
}

export function FolderPicker({ onSelect, onFileUpload, isLoading, existingProjects = [], onOpenProject, isFileSystemSupported = true }: FolderPickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const hasExistingProjects = existingProjects.length > 0

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onFileUpload(file)
    }
    // Reset input so same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / 86400000)
    if (diffDays < 1) return 'Today'
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="folder-picker">
      {hasExistingProjects && (
        <div className="picker-card existing-projects-card">
          <h2>Your Projects</h2>
          <p className="description">Continue working on an existing project</p>
          <div className="existing-projects-list">
            {existingProjects.slice(0, 5).map(project => (
              <button
                key={project.id}
                className="existing-project-item"
                onClick={() => onOpenProject?.(project.id)}
              >
                <span className="existing-project-icon">📁</span>
                <div className="existing-project-info">
                  <span className="existing-project-name">{project.name}</span>
                  <div className="existing-project-meta">
                    <span className="existing-project-progress">{project.progress ?? 0}%</span>
                    <span className="existing-project-date">{formatDate(project.updatedAt)}</span>
                  </div>
                  <div className="existing-project-progress-bar">
                    <div className="existing-project-progress-fill" style={{ width: `${project.progress ?? 0}%` }} />
                  </div>
                </div>
              </button>
            ))}
          </div>
          {existingProjects.length > 5 && (
            <p className="existing-projects-more">+{existingProjects.length - 5} more projects</p>
          )}
        </div>
      )}

      <div className="picker-card">
        <div className="icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
        </div>

        <h2>{hasExistingProjects ? 'Start New Project' : 'Select Your Project'}</h2>
        <p className="description">
          {!isFileSystemSupported
            ? 'Upload your locale JSON files to get started'
            : hasExistingProjects
              ? 'Create a new project from a folder or JSON file'
              : 'Choose your project folder and TransLater will find your locale files automatically.'}
        </p>

        {isFileSystemSupported && (
          <>
            <button
              className="select-button"
              onClick={onSelect}
              disabled={isLoading}
            >
              {isLoading ? 'Scanning...' : 'Select Project Folder'}
            </button>

            {!hasExistingProjects && (
              <div className="info">
                <h3>Where we look for locale files:</h3>
                <ul>
                  <li><code>/locales</code></li>
                  <li><code>/i18n</code></li>
                  <li><code>/public/locales</code></li>
                  <li><code>/src/locales</code></li>
                </ul>
              </div>
            )}

            <div className="divider">
              <span>or</span>
            </div>
          </>
        )}

        <div className="upload-section">
          {isFileSystemSupported && <p className="upload-label">Just have a single JSON file?</p>}
          <button
            className={isFileSystemSupported ? "upload-button" : "select-button"}
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
          >
            Upload JSON File
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
          <p className="upload-hint">
            Upload your base locale and create translations from it
          </p>
        </div>

        {!isFileSystemSupported && (
          <p className="mobile-notice">
            📱 Folder selection requires Chrome/Edge on desktop. File upload works everywhere!
          </p>
        )}

        {!hasExistingProjects && isFileSystemSupported && (
          <p className="hint">
            Tip: If your locale files are elsewhere, move them to one of these folders.
          </p>
        )}
      </div>
    </div>
  )
}
