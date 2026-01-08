import { useState } from 'react'
import type { LocaleFile } from '../types/locale'
import { useWebsiteFetch } from '../hooks/useWebsiteFetch'

interface WebsitePickerProps {
  onFilesLoaded: (files: LocaleFile[]) => void
}

export function WebsitePicker({ onFilesLoaded }: WebsitePickerProps) {
  const [baseUrl, setBaseUrl] = useState('')
  const [targetUrl, setTargetUrl] = useState('')
  const { fetchLocaleFiles, isLoading, error, clearError } = useWebsiteFetch()

  const handleFetch = async () => {
    if (!baseUrl.trim() || !targetUrl.trim()) {
      return
    }

    clearError()

    try {
      const files = await fetchLocaleFiles([baseUrl.trim(), targetUrl.trim()])
      if (files.length >= 2) {
        onFilesLoaded(files)
      }
    } catch {
      // Error is already set in the hook
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleFetch()
    }
  }

  const isValid = baseUrl.trim() && targetUrl.trim()

  return (
    <div className="website-picker">
      <div className="website-picker-icon">
        <span>www</span>
      </div>

      <h2>Fetch from Website</h2>
      <p className="website-picker-description">
        Enter direct URLs to the locale JSON files you want to compare.
      </p>

      <div className="url-inputs">
        <div className="url-input-group">
          <label htmlFor="base-url">
            <span className="url-label">Base Locale URL</span>
            <span className="url-hint">e.g., https://example.com/locales/en.json</span>
          </label>
          <input
            id="base-url"
            type="url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="https://..."
            disabled={isLoading}
          />
        </div>

        <div className="url-arrow">to</div>

        <div className="url-input-group">
          <label htmlFor="target-url">
            <span className="url-label">Target Locale URL</span>
            <span className="url-hint">e.g., https://example.com/locales/ja.json</span>
          </label>
          <input
            id="target-url"
            type="url"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="https://..."
            disabled={isLoading}
          />
        </div>
      </div>

      {error && (
        <div className="website-picker-error">
          {error.split('\n').map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      )}

      <button
        className="fetch-button"
        onClick={handleFetch}
        disabled={!isValid || isLoading}
      >
        {isLoading ? (
          <>
            <span className="spinner" />
            Fetching...
          </>
        ) : (
          'Fetch & Compare'
        )}
      </button>

      <div className="website-picker-tips">
        <h4>How to find locale file URLs:</h4>
        <ol>
          <li>Open the website in your browser</li>
          <li>Open Developer Tools (F12)</li>
          <li>Go to Network tab, filter by "json"</li>
          <li>Refresh the page and look for locale files</li>
          <li>Right-click the file and "Copy URL"</li>
        </ol>
      </div>
    </div>
  )
}
