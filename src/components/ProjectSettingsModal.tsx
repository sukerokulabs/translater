import { useState, useEffect, useRef } from 'react'
import type { Project } from '../types/project'

interface ProjectSettingsModalProps {
  project: Project
  onSave: (updates: { name: string; description?: string; website?: string; comment?: string }) => void
  onClose: () => void
}

export function ProjectSettingsModal({ project, onSave, onClose }: ProjectSettingsModalProps) {
  const [name, setName] = useState(project.name)
  const [description, setDescription] = useState(project.description || '')
  const [website, setWebsite] = useState(project.website || '')
  const [comment, setComment] = useState(project.comment || '')
  const nameInputRef = useRef<HTMLInputElement>(null)

  const trimmedName = name.trim()
  const isValid = trimmedName.length > 0

  useEffect(() => {
    nameInputRef.current?.focus()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isValid) {
      onSave({
        name: trimmedName,
        description: description.trim() || undefined,
        website: website.trim() || undefined,
        comment: comment.trim() || undefined
      })
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose()
    }
  }

  // Calculate progress
  const progress = calculateProgress()

  function calculateProgress(): number {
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

  const totalKeys = project.localeFiles[0]?.flatData
    ? Object.keys(project.localeFiles[0].flatData).length
    : 0

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="project-settings-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Project Settings</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Progress bar */}
            <div className="project-progress-section">
              <div className="progress-header">
                <span className="progress-label">Translation Progress</span>
                <span className="progress-value">{progress}%</span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
              </div>
              <div className="progress-stats">
                <span>{project.localeFiles.length} locale{project.localeFiles.length !== 1 ? 's' : ''}</span>
                <span>{totalKeys} keys</span>
                <span>{project.baseLocale} → {project.targetLocale}</span>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="project-name">Project Name</label>
              <input
                ref={nameInputRef}
                id="project-name"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="My Translation Project"
                maxLength={50}
              />
            </div>

            <div className="form-group">
              <label htmlFor="project-description">Description</label>
              <input
                id="project-description"
                type="text"
                value={description}
                onChange={e => setDescription(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Brief description of this project"
                maxLength={100}
              />
            </div>

            <div className="form-group">
              <label htmlFor="project-website">Website</label>
              <input
                id="project-website"
                type="url"
                value={website}
                onChange={e => setWebsite(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="https://example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="project-comment">Notes</label>
              <textarea
                id="project-comment"
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Any notes or comments about this project..."
                rows={3}
                maxLength={500}
              />
            </div>

            <div className="project-meta-info">
              <span>Created: {new Date(project.createdAt).toLocaleDateString()}</span>
              <span>Updated: {new Date(project.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-create" disabled={!isValid}>
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
