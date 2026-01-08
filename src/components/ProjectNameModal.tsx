import { useState, useEffect, useRef } from 'react'

interface ProjectNameModalProps {
  suggestedName: string
  existingNames?: string[]
  onConfirm: (name: string) => void
  onCancel: () => void
  mode?: 'create' | 'rename'
}

export function ProjectNameModal({
  suggestedName,
  existingNames = [],
  onConfirm,
  onCancel,
  mode = 'create'
}: ProjectNameModalProps) {
  const [name, setName] = useState(suggestedName)
  const inputRef = useRef<HTMLInputElement>(null)

  const trimmedName = name.trim()
  const isDuplicate = existingNames.some(n => n.toLowerCase() === trimmedName.toLowerCase())
  const isValid = trimmedName.length > 0 && !isDuplicate

  useEffect(() => {
    inputRef.current?.select()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isValid) {
      onConfirm(trimmedName)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onCancel()
    }
  }

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="project-name-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{mode === 'create' ? 'Name Your Project' : 'Rename Project'}</h2>
          <button className="modal-close" onClick={onCancel}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <p className="modal-description">
              {mode === 'create'
                ? 'Give your project a name so you can find it later.'
                : 'Enter a new name for this project.'}
            </p>

            <input
              ref={inputRef}
              type="text"
              className="project-name-input"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="My Translation Project"
              maxLength={50}
              autoFocus
            />

            {isDuplicate && (
              <p className="input-error">A project with this name already exists</p>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn-create" disabled={!isValid}>
              {mode === 'create' ? 'Create Project' : 'Rename'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
