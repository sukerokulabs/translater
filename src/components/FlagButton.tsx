import { useState, useRef, useEffect } from 'react'
import type { Flag, FlagType } from '../types/flags'
import { FLAG_CONFIGS, getFlagConfig } from '../types/flags'

interface FlagButtonProps {
  flag: Flag | null
  onSetFlag: (type: FlagType, comment?: string) => void
  onRemoveFlag: () => void
}

export function FlagButton({ flag, onSetFlag, onRemoveFlag }: FlagButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showCommentInput, setShowCommentInput] = useState(false)
  const [pendingType, setPendingType] = useState<FlagType | null>(null)
  const [comment, setComment] = useState('')
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setShowCommentInput(false)
        setPendingType(null)
        setComment('')
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      setDropdownPos({
        top: rect.bottom + 4,
        left: rect.left
      })
    }
    setIsOpen(!isOpen)
  }

  const handleFlagSelect = (type: FlagType) => {
    if (flag?.type === type) {
      // Clicking current flag removes it
      onRemoveFlag()
      setIsOpen(false)
    } else {
      // Show comment input for new flag
      setPendingType(type)
      setShowCommentInput(true)
      setComment(flag?.comment || '')
    }
  }

  const handleConfirm = () => {
    if (pendingType) {
      onSetFlag(pendingType, comment.trim() || undefined)
    }
    setIsOpen(false)
    setShowCommentInput(false)
    setPendingType(null)
    setComment('')
  }

  const handleSkipComment = () => {
    if (pendingType) {
      onSetFlag(pendingType)
    }
    setIsOpen(false)
    setShowCommentInput(false)
    setPendingType(null)
    setComment('')
  }

  const config = flag ? getFlagConfig(flag.type) : null

  return (
    <div className="flag-button-container">
      <button
        ref={buttonRef}
        className={`flag-button ${flag ? `flag-${flag.type}` : 'no-flag'}`}
        onClick={handleButtonClick}
        title={flag ? `${config?.label}${flag.comment ? `: ${flag.comment}` : ''}` : 'Add flag'}
        style={flag ? { '--flag-color': config?.color } as React.CSSProperties : undefined}
      >
        {flag ? config?.icon : '○'}
      </button>

      {isOpen && (
        <div
          className="flag-dropdown"
          ref={dropdownRef}
          style={{ top: dropdownPos.top, left: dropdownPos.left }}
        >
          {!showCommentInput ? (
            <>
              <div className="flag-dropdown-header">Set Flag</div>
              {FLAG_CONFIGS.map(cfg => (
                <button
                  key={cfg.type}
                  className={`flag-option ${flag?.type === cfg.type ? 'active' : ''}`}
                  onClick={() => handleFlagSelect(cfg.type)}
                  style={{ '--flag-color': cfg.color } as React.CSSProperties}
                >
                  <span className="flag-icon">{cfg.icon}</span>
                  <span className="flag-label">{cfg.label}</span>
                  {flag?.type === cfg.type && <span className="flag-check">✓</span>}
                </button>
              ))}
              {flag && (
                <>
                  <div className="flag-dropdown-divider" />
                  <button className="flag-option remove" onClick={onRemoveFlag}>
                    <span className="flag-icon">−</span>
                    <span className="flag-label">Remove Flag</span>
                  </button>
                </>
              )}
            </>
          ) : (
            <div className="flag-comment-form">
              <div className="flag-dropdown-header">
                Add comment (optional)
              </div>
              <textarea
                className="flag-comment-input"
                placeholder="Why are you flagging this?"
                value={comment}
                onChange={e => setComment(e.target.value)}
                autoFocus
                rows={2}
              />
              <div className="flag-comment-actions">
                <button className="flag-comment-skip" onClick={handleSkipComment}>
                  Skip
                </button>
                <button className="flag-comment-confirm" onClick={handleConfirm}>
                  Save
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
