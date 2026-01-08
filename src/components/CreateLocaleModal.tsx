import { useState, useMemo } from 'react'
import type { FlatLocaleData, LocaleFile, LocaleData } from '../types/locale'
import {
  COMMON_LANGUAGES,
  generateNewLocale,
  type TemplateStyle
} from '../utils/localeGenerator'

interface CreateLocaleModalProps {
  baseFile: LocaleFile
  existingLocales: string[]
  onClose: () => void
  onLocaleCreated?: (file: LocaleFile) => void
}

export function CreateLocaleModal({ baseFile, existingLocales, onClose, onLocaleCreated }: CreateLocaleModalProps) {
  const [selectedLanguage, setSelectedLanguage] = useState('')
  const [customCode, setCustomCode] = useState('')
  const [templateStyle, setTemplateStyle] = useState<TemplateStyle>('empty')

  const targetCode = customCode || selectedLanguage
  const keyCount = Object.keys(baseFile.flatData).length

  // Filter out already existing locales
  const availableLanguages = useMemo(() => {
    return COMMON_LANGUAGES.filter(lang => !existingLocales.includes(lang.code))
  }, [existingLocales])

  // Check if target already exists
  const alreadyExists = existingLocales.includes(targetCode)

  // Check if original file was nested
  const isNested = useMemo(() => {
    return Object.keys(baseFile.data).some(k => typeof baseFile.data[k] === 'object')
  }, [baseFile.data])

  const handleCreate = () => {
    if (!targetCode || alreadyExists) return

    const newData = generateNewLocale({
      baseData: baseFile.flatData,
      style: templateStyle
    })

    // Create locale file object and notify parent
    if (onLocaleCreated) {
      const newLocaleFile: LocaleFile = {
        name: targetCode,
        fileName: `${targetCode}.json`,
        path: `locales/${targetCode}.json`,
        data: isNested ? unflattenData(newData) : newData,
        flatData: newData
      }
      onLocaleCreated(newLocaleFile)
    }

    onClose()
  }

  // Helper to unflatten data for nested structures
  const unflattenData = (data: FlatLocaleData): LocaleData => {
    const result: LocaleData = {}
    for (const [key, value] of Object.entries(data)) {
      const parts = key.split('.')
      let current: LocaleData = result
      for (let i = 0; i < parts.length - 1; i++) {
        if (!(parts[i] in current)) {
          current[parts[i]] = {}
        }
        current = current[parts[i]] as LocaleData
      }
      current[parts[parts.length - 1]] = value
    }
    return result
  }

  const handleLanguageSelect = (code: string) => {
    setSelectedLanguage(code)
    setCustomCode('')
  }

  const previewData = useMemo(() => {
    const sample: FlatLocaleData = {}
    const keys = Object.keys(baseFile.flatData).slice(0, 3)
    for (const key of keys) {
      sample[key] = baseFile.flatData[key]
    }
    return generateNewLocale({ baseData: sample, style: templateStyle })
  }, [baseFile.flatData, templateStyle])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="create-locale-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create New Locale</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="base-info">
            <span className="base-label">Base locale:</span>
            <span className="base-value">{baseFile.name}.json</span>
            <span className="base-count">({keyCount} keys)</span>
          </div>

          <div className="form-section">
            <label className="form-label">Target Language</label>
            <div className="language-grid">
              {availableLanguages.slice(0, 12).map(lang => (
                <button
                  key={lang.code}
                  className={`language-chip ${selectedLanguage === lang.code ? 'selected' : ''}`}
                  onClick={() => handleLanguageSelect(lang.code)}
                >
                  {lang.code}
                  <span className="language-name">{lang.name}</span>
                </button>
              ))}
            </div>

            <div className="custom-code-row">
              <span className="custom-label">Or enter custom code:</span>
              <input
                type="text"
                className="custom-code-input"
                placeholder="e.g., fil, sw, uk"
                value={customCode}
                onChange={e => {
                  setCustomCode(e.target.value.toLowerCase())
                  setSelectedLanguage('')
                }}
                maxLength={10}
              />
            </div>

            {alreadyExists && targetCode && (
              <div className="warning-message">
                {targetCode}.json already exists in your project
              </div>
            )}
          </div>

          <div className="form-section">
            <label className="form-label">Template Style</label>
            <div className="template-options">
              <label className={`template-option ${templateStyle === 'empty' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="template"
                  checked={templateStyle === 'empty'}
                  onChange={() => setTemplateStyle('empty')}
                />
                <div className="template-content">
                  <span className="template-title">Empty values</span>
                  <span className="template-rec">Recommended</span>
                  <span className="template-desc">Clear what needs translation</span>
                </div>
              </label>

              <label className={`template-option ${templateStyle === 'placeholder' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="template"
                  checked={templateStyle === 'placeholder'}
                  onChange={() => setTemplateStyle('placeholder')}
                />
                <div className="template-content">
                  <span className="template-title">Placeholder text</span>
                  <span className="template-desc">[TODO] prefix with original</span>
                </div>
              </label>

              <label className={`template-option ${templateStyle === 'copy' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="template"
                  checked={templateStyle === 'copy'}
                  onChange={() => setTemplateStyle('copy')}
                />
                <div className="template-content">
                  <span className="template-title">Copy original</span>
                  <span className="template-desc">Edit in place</span>
                </div>
              </label>
            </div>
          </div>

          <div className="preview-section">
            <label className="form-label">Preview</label>
            <pre className="preview-code">
              {JSON.stringify(previewData, null, 2)}
              {keyCount > 3 && `\n  // ... ${keyCount - 3} more keys`}
            </pre>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button
            className="btn-create"
            onClick={handleCreate}
            disabled={!targetCode || alreadyExists}
          >
            Create
          </button>
        </div>
      </div>
    </div>
  )
}
