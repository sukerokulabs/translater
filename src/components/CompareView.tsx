import { useMemo, useState, useCallback } from 'react'
import type { LocaleFile, KeyComparison, FlatLocaleData } from '../types/locale'
import type { Flag, FlagType } from '../types/flags'
import { FLAG_CONFIGS } from '../types/flags'
import { compareLocales, generateMissingExport, calculateProgress, generateFlaggedExport } from '../utils/diffUtils'
import { useFlags } from '../hooks/useFlags'
import { useEdits } from '../hooks/useEdits'
import { FlagButton } from './FlagButton'
import { DiffPreviewModal } from './DiffPreviewModal'
import { CreateLocaleModal } from './CreateLocaleModal'

// Map locale codes to country flag emojis
const LOCALE_FLAGS: Record<string, string> = {
  en: '🇺🇸', 'en-US': '🇺🇸', 'en-GB': '🇬🇧', 'en-AU': '🇦🇺', 'en-CA': '🇨🇦',
  ja: '🇯🇵', 'ja-JP': '🇯🇵',
  zh: '🇨🇳', 'zh-CN': '🇨🇳', 'zh-TW': '🇹🇼', 'zh-HK': '🇭🇰',
  ko: '🇰🇷', 'ko-KR': '🇰🇷',
  es: '🇪🇸', 'es-ES': '🇪🇸', 'es-MX': '🇲🇽', 'es-AR': '🇦🇷',
  fr: '🇫🇷', 'fr-FR': '🇫🇷', 'fr-CA': '🇨🇦',
  de: '🇩🇪', 'de-DE': '🇩🇪', 'de-AT': '🇦🇹', 'de-CH': '🇨🇭',
  it: '🇮🇹', 'it-IT': '🇮🇹',
  pt: '🇵🇹', 'pt-PT': '🇵🇹', 'pt-BR': '🇧🇷',
  ru: '🇷🇺', 'ru-RU': '🇷🇺',
  ar: '🇸🇦', 'ar-SA': '🇸🇦',
  hi: '🇮🇳', 'hi-IN': '🇮🇳',
  th: '🇹🇭', 'th-TH': '🇹🇭',
  vi: '🇻🇳', 'vi-VN': '🇻🇳',
  id: '🇮🇩', 'id-ID': '🇮🇩',
  ms: '🇲🇾', 'ms-MY': '🇲🇾',
  nl: '🇳🇱', 'nl-NL': '🇳🇱',
  pl: '🇵🇱', 'pl-PL': '🇵🇱',
  tr: '🇹🇷', 'tr-TR': '🇹🇷',
  uk: '🇺🇦', 'uk-UA': '🇺🇦',
  sv: '🇸🇪', 'sv-SE': '🇸🇪',
  da: '🇩🇰', 'da-DK': '🇩🇰',
  fi: '🇫🇮', 'fi-FI': '🇫🇮',
  no: '🇳🇴', 'nb': '🇳🇴', 'nn': '🇳🇴',
  cs: '🇨🇿', 'cs-CZ': '🇨🇿',
  el: '🇬🇷', 'el-GR': '🇬🇷',
  he: '🇮🇱', 'he-IL': '🇮🇱',
  hu: '🇭🇺', 'hu-HU': '🇭🇺',
  ro: '🇷🇴', 'ro-RO': '🇷🇴',
  sk: '🇸🇰', 'sk-SK': '🇸🇰',
  bg: '🇧🇬', 'bg-BG': '🇧🇬',
  hr: '🇭🇷', 'hr-HR': '🇭🇷',
  sr: '🇷🇸', 'sr-RS': '🇷🇸',
  sl: '🇸🇮', 'sl-SI': '🇸🇮',
  lt: '🇱🇹', 'lt-LT': '🇱🇹',
  lv: '🇱🇻', 'lv-LV': '🇱🇻',
  et: '🇪🇪', 'et-EE': '🇪🇪',
}

function getLocaleFlag(locale: string): string {
  return LOCALE_FLAGS[locale] || LOCALE_FLAGS[locale.split('-')[0]] || '🌐'
}

interface CompareViewProps {
  localeFiles: LocaleFile[]
  baseLocale: string
  targetLocale: string
  onBaseChange: (locale: string) => void
  onTargetChange: (locale: string) => void
  projectId: string
  onLocaleCreated?: (file: LocaleFile) => void
}

type FilterType = 'all' | 'missing' | 'translated' | 'extra' | 'same' | 'modified' | 'flagged' | FlagType

interface DiffPreviewState {
  isOpen: boolean
  locale: string
  originalData: FlatLocaleData
  modifiedData: FlatLocaleData
  originalFile: LocaleFile | null
}

export function CompareView({
  localeFiles,
  baseLocale,
  targetLocale,
  onBaseChange,
  onTargetChange,
  projectId,
  onLocaleCreated
}: CompareViewProps) {
  const [filter, setFilter] = useState<FilterType>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [diffPreview, setDiffPreview] = useState<DiffPreviewState>({
    isOpen: false,
    locale: '',
    originalData: {},
    modifiedData: {},
    originalFile: null
  })
  const { edits, setEdit, clearAllEdits } = useEdits(projectId)
  const { flags, setFlag, removeFlag, getFlag, getFlaggedCount, getFlaggedByType } = useFlags(projectId)

  const localeNames = localeFiles.map(f => f.name)

  const baseFile = localeFiles.find(f => f.name === baseLocale) || localeFiles[0]
  const targetFile = localeFiles.find(f => f.name === targetLocale) || localeFiles[1]

  // Merge original data with edits
  const baseData = useMemo(() => {
    if (!baseFile) return {}
    return { ...baseFile.flatData, ...edits[baseFile.name] }
  }, [baseFile, edits])

  const targetData = useMemo(() => {
    if (!targetFile) return {}
    return { ...targetFile.flatData, ...edits[targetFile.name] }
  }, [targetFile, edits])

  // Track which keys have been modified
  const modifiedKeys = useMemo(() => {
    const modified = new Set<string>()
    for (const locale of [baseFile?.name, targetFile?.name]) {
      if (locale && edits[locale]) {
        for (const key of Object.keys(edits[locale])) {
          modified.add(key)
        }
      }
    }
    return modified
  }, [edits, baseFile?.name, targetFile?.name])

  const comparison = useMemo(() => {
    if (!baseFile || !targetFile) return null
    return compareLocales(
      baseData,
      targetData,
      baseFile.name,
      targetFile.name
    )
  }, [baseFile, targetFile, baseData, targetData])

  const filteredKeys = useMemo(() => {
    if (!comparison) return []

    // Check if filter is a flag type
    const flagTypes = FLAG_CONFIGS.map(c => c.type)
    const isFlagTypeFilter = (f: FilterType): f is FlagType => flagTypes.includes(f as FlagType)

    let keys = comparison.keys

    // Apply status filter
    if (filter === 'modified') {
      keys = keys.filter(k => modifiedKeys.has(k.key))
    } else if (filter === 'flagged') {
      keys = keys.filter(k => flags[k.key])
    } else if (isFlagTypeFilter(filter)) {
      // Filter by specific flag type
      keys = keys.filter(k => flags[k.key]?.type === filter)
    } else if (filter !== 'all') {
      keys = keys.filter(k => k.status === filter)
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      keys = keys.filter(k =>
        k.key.toLowerCase().includes(query) ||
        k.baseValue?.toLowerCase().includes(query) ||
        k.targetValue?.toLowerCase().includes(query)
      )
    }

    return keys
  }, [comparison, filter, searchQuery, modifiedKeys, flags])

  const handleEdit = useCallback((locale: string, key: string, value: string) => {
    setEdit(locale, key, value)
  }, [setEdit])

  const handleSetFlag = useCallback((key: string, type: FlagType, comment?: string) => {
    setFlag(key, type, comment)
  }, [setFlag])

  const handleRemoveFlag = useCallback((key: string) => {
    removeFlag(key)
  }, [removeFlag])

  const handleExportMissing = () => {
    if (!comparison) return

    const exportData = generateMissingExport(comparison)
    const json = JSON.stringify(exportData, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = `missing-${targetLocale}-translations.json`
    a.click()

    URL.revokeObjectURL(url)
  }

  const handleExportModified = (locale: string, data: FlatLocaleData, originalFile: LocaleFile) => {
    setDiffPreview({
      isOpen: true,
      locale,
      originalData: originalFile.flatData,
      modifiedData: data,
      originalFile
    })
  }

  const closeDiffPreview = () => {
    setDiffPreview(prev => ({ ...prev, isOpen: false }))
  }

  const handleExportFlagged = () => {
    if (!comparison) return

    const exportData = generateFlaggedExport(comparison, flags)
    const json = JSON.stringify(exportData, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = `flagged-translations.json`
    a.click()

    URL.revokeObjectURL(url)
  }

  if (localeFiles.length === 0) {
    return (
      <div className="no-files">
        <p>No locale files found in your project.</p>
      </div>
    )
  }

  if (localeFiles.length === 1) {
    return (
      <div className="single-locale">
        <div className="single-locale-message">
          <h2>Only one locale found</h2>
          <p>Found <strong>{localeFiles[0].name}.json</strong> with {Object.keys(localeFiles[0].flatData).length} keys.</p>
          <p className="hint">Maybe your partner hasn't started the translation yet...</p>
        </div>
        <div className="create-locale-prompt">
          <p>Create a new translation target to get started:</p>
          <button className="create-locale-btn" onClick={() => setShowCreateModal(true)}>
            + Create New Locale
          </button>
        </div>
        {showCreateModal && (
          <CreateLocaleModal
            baseFile={localeFiles[0]}
            existingLocales={localeNames}
            onClose={() => setShowCreateModal(false)}
            onLocaleCreated={onLocaleCreated}
          />
        )}
      </div>
    )
  }

  const progress = comparison ? calculateProgress(comparison.stats) : 0
  const hasEdits = modifiedKeys.size > 0
  const flaggedCount = getFlaggedCount()

  return (
    <div className="compare-view">
      <div className="controls">
        <div className="locale-selectors">
          <label>
            <span>Base</span>
            <select value={baseLocale} onChange={e => onBaseChange(e.target.value)}>
              {localeNames.map(name => (
                <option key={name} value={name}>{getLocaleFlag(name)} {name}</option>
              ))}
            </select>
          </label>

          <span className="arrow">→</span>

          <label>
            <span>Target</span>
            <select value={targetLocale} onChange={e => onTargetChange(e.target.value)}>
              {localeNames.map(name => (
                <option key={name} value={name}>{getLocaleFlag(name)} {name}</option>
              ))}
            </select>
          </label>

          <button className="add-locale-btn" onClick={() => setShowCreateModal(true)}>
            +
          </button>
        </div>

        <div className="search-box">
          <label>
            <span>Search</span>
            <input
              type="text"
              placeholder="Search keys or values..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </label>
        </div>
      </div>

      {comparison && (
        <div className="stats-bar">
          <div className="stat-pills">
            <button
              className={`pill ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({comparison.stats.total})
            </button>
            <button
              className={`pill translated ${filter === 'translated' ? 'active' : ''}`}
              onClick={() => setFilter('translated')}
            >
              Translated ({comparison.stats.translated})
            </button>
            <button
              className={`pill missing ${filter === 'missing' ? 'active' : ''}`}
              onClick={() => setFilter('missing')}
            >
              Missing ({comparison.stats.missing})
            </button>
            <button
              className={`pill extra ${filter === 'extra' ? 'active' : ''}`}
              onClick={() => setFilter('extra')}
            >
              Extra ({comparison.stats.extra})
            </button>
            <button
              className={`pill same ${filter === 'same' ? 'active' : ''}`}
              onClick={() => setFilter('same')}
            >
              Same ({comparison.stats.same})
            </button>
            {hasEdits && (
              <button
                className={`pill modified ${filter === 'modified' ? 'active' : ''}`}
                onClick={() => setFilter('modified')}
              >
                Modified ({modifiedKeys.size})
              </button>
            )}
            {FLAG_CONFIGS.map(config => {
              const count = getFlaggedByType(config.type).length
              if (count === 0) return null
              return (
                <button
                  key={config.type}
                  className={`pill flag-${config.type} ${filter === config.type ? 'active' : ''}`}
                  onClick={() => setFilter(config.type)}
                >
                  <span className="flag-icon">{config.icon}</span>
                  {config.label} ({count})
                </button>
              )
            })}
          </div>

          <div className="progress-section">
            <div className="progress-container">
              <div className="progress-bar" style={{ width: `${progress}%` }} />
            </div>
            <span className="progress-text">{progress}% translated</span>
          </div>
        </div>
      )}

      <div className="comparison-table">
        <div className="table-wrapper">
          <div className="table-header">
            <div className="col-key">Key</div>
            <div className="col-base">{baseLocale}</div>
            <div className="col-target">{targetLocale}</div>
            <div className="col-flag">Flag</div>
            <div className="col-status">Status</div>
          </div>

          <div className="table-body">
            {filteredKeys.map(row => (
              <ComparisonRow
                key={row.key}
                row={row}
                baseLocale={baseLocale}
                targetLocale={targetLocale}
                isModified={modifiedKeys.has(row.key)}
                onEdit={handleEdit}
                flag={getFlag(row.key)}
                onSetFlag={(type, comment) => handleSetFlag(row.key, type, comment)}
                onRemoveFlag={() => handleRemoveFlag(row.key)}
              />
            ))}

            {filteredKeys.length === 0 && (
              <div className="no-results">
                {searchQuery ? 'No matches found.' : 'No keys to display.'}
              </div>
            )}
          </div>
        </div>
      </div>

      {comparison && (
        <div className="export-buttons">
          <button className="export-button" onClick={handleExportMissing}>
            Export Missing ({comparison.stats.missing})
          </button>
          {flaggedCount > 0 && (
            <button className="export-button flagged" onClick={handleExportFlagged}>
              Export Flagged ({flaggedCount})
            </button>
          )}
          {hasEdits && (
            <>
              <button
                className="export-button modified"
                onClick={() => handleExportModified(baseLocale, baseData, baseFile)}
              >
                Save {baseLocale}.json
              </button>
              <button
                className="export-button modified"
                onClick={() => handleExportModified(targetLocale, targetData, targetFile)}
              >
                Save {targetLocale}.json
              </button>
            </>
          )}
        </div>
      )}

      {hasEdits && (
        <div className="edit-hint">
          <span>
            {modifiedKeys.size} edit{modifiedKeys.size > 1 ? 's' : ''} auto-saved.
            Use "Save" buttons to download modified JSON files.
          </span>
          <button className="clear-edits-button" onClick={clearAllEdits}>
            Clear All Edits
          </button>
        </div>
      )}

      {diffPreview.isOpen && diffPreview.originalFile && (
        <DiffPreviewModal
          locale={diffPreview.locale}
          originalData={diffPreview.originalData}
          modifiedData={diffPreview.modifiedData}
          originalFile={diffPreview.originalFile}
          onClose={closeDiffPreview}
        />
      )}

      {showCreateModal && baseFile && (
        <CreateLocaleModal
          baseFile={baseFile}
          existingLocales={localeNames}
          onClose={() => setShowCreateModal(false)}
          onLocaleCreated={onLocaleCreated}
        />
      )}
    </div>
  )
}

interface ComparisonRowProps {
  row: KeyComparison
  baseLocale: string
  targetLocale: string
  isModified: boolean
  onEdit: (locale: string, key: string, value: string) => void
  flag: Flag | null
  onSetFlag: (type: FlagType, comment?: string) => void
  onRemoveFlag: () => void
}

function ComparisonRow({ row, baseLocale, targetLocale, isModified, onEdit, flag, onSetFlag, onRemoveFlag }: ComparisonRowProps) {
  const flagClass = flag ? `flagged flag-${flag.type}` : ''

  return (
    <div className={`table-row status-${row.status} ${isModified ? 'modified' : ''} ${flagClass}`}>
      <div className="col-key" title={row.key}>
        {isModified && <span className="modified-dot" title="Modified">●</span>}
        {row.key}
      </div>
      <EditableCell
        value={row.baseValue}
        onSave={(value) => onEdit(baseLocale, row.key, value)}
      />
      <EditableCell
        value={row.targetValue}
        onSave={(value) => onEdit(targetLocale, row.key, value)}
        placeholder="Add translation..."
      />
      <div className="col-flag">
        <FlagButton
          flag={flag}
          onSetFlag={onSetFlag}
          onRemoveFlag={onRemoveFlag}
        />
      </div>
      <div className="col-status">
        <span className={`status-badge ${row.status}`}>
          {row.status}
        </span>
      </div>
    </div>
  )
}

interface EditableCellProps {
  value: string | null
  onSave: (value: string) => void
  placeholder?: string
}

function EditableCell({ value, onSave, placeholder }: EditableCellProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value || '')

  const handleClick = () => {
    setEditValue(value || '')
    setIsEditing(true)
  }

  const handleBlur = () => {
    setIsEditing(false)
    if (editValue !== (value || '')) {
      onSave(editValue)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleBlur()
    }
    if (e.key === 'Escape') {
      setEditValue(value || '')
      setIsEditing(false)
    }
  }

  if (isEditing) {
    return (
      <div className="col-value editing">
        <textarea
          value={editValue}
          onChange={e => setEditValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          autoFocus
          rows={Math.min(editValue.split('\n').length + 1, 5)}
        />
      </div>
    )
  }

  return (
    <div
      className="col-value"
      onClick={handleClick}
      title={value || placeholder || 'Click to edit'}
    >
      {value || <span className="empty">{placeholder || '—'}</span>}
    </div>
  )
}
