import { useMemo, useState } from 'react'
import type { FlatLocaleData, LocaleFile } from '../types/locale'
import { generateDiffEntries, generateUnifiedDiff, generateDiffSummary, type DiffEntry } from '../utils/diffGenerator'
import { unflattenLocale } from '../utils/jsonParser'

type ViewMode = 'table' | 'diff'

interface DiffPreviewModalProps {
  locale: string
  originalData: FlatLocaleData
  modifiedData: FlatLocaleData
  originalFile: LocaleFile
  onClose: () => void
}

export function DiffPreviewModal({
  locale,
  originalData,
  modifiedData,
  originalFile,
  onClose
}: DiffPreviewModalProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('table')

  const diffEntries = useMemo(
    () => generateDiffEntries(originalData, modifiedData),
    [originalData, modifiedData]
  )

  const unifiedDiff = useMemo(
    () => generateUnifiedDiff(originalData, modifiedData, locale),
    [originalData, modifiedData, locale]
  )

  const summary = useMemo(
    () => generateDiffSummary(diffEntries),
    [diffEntries]
  )

  const handleDownloadJson = () => {
    // Determine if original was nested or flat
    const wasNested = Object.keys(originalFile.data).some(
      k => typeof originalFile.data[k] === 'object'
    )

    let exportData: unknown
    if (wasNested) {
      exportData = unflattenLocale(modifiedData)
    } else {
      exportData = modifiedData
    }

    const json = JSON.stringify(exportData, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = `${locale}.json`
    a.click()

    URL.revokeObjectURL(url)
    onClose()
  }

  const handleDownloadDiff = () => {
    const diff = generateUnifiedDiff(originalData, modifiedData, locale)
    const blob = new Blob([diff], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = `${locale}.diff`
    a.click()

    URL.revokeObjectURL(url)
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div className="diff-modal-backdrop" onClick={handleBackdropClick}>
      <div className="diff-modal">
        <div className="diff-modal-header">
          <h2>Preview Changes - {locale}.json</h2>
          <button className="diff-modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="diff-modal-summary">
          <span className="summary-item changed">
            {summary.changed} changed
          </span>
          <span className="summary-item added">
            {summary.added} added
          </span>
          <span className="summary-item removed">
            {summary.removed} removed
          </span>

          <div className="view-mode-toggle">
            <button
              className={`view-mode-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
            <button
              className={`view-mode-btn ${viewMode === 'diff' ? 'active' : ''}`}
              onClick={() => setViewMode('diff')}
            >
              Diff
            </button>
          </div>
        </div>

        <div className="diff-modal-content">
          {diffEntries.length === 0 ? (
            <div className="diff-empty">No changes detected</div>
          ) : viewMode === 'table' ? (
            <table className="diff-table">
              <thead>
                <tr>
                  <th className="diff-col-key">Key</th>
                  <th className="diff-col-old">Original</th>
                  <th className="diff-col-new">Modified</th>
                </tr>
              </thead>
              <tbody>
                {diffEntries.map(entry => (
                  <DiffRow key={entry.key} entry={entry} />
                ))}
              </tbody>
            </table>
          ) : (
            <div className="diff-raw">
              {unifiedDiff.split('\n').map((line, i) => (
                <div key={i} className={getDiffLineClass(line)}>
                  {line}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="diff-modal-footer">
          <button className="diff-btn secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="diff-btn diff-export" onClick={handleDownloadDiff}>
            Download .diff
          </button>
          <button className="diff-btn primary" onClick={handleDownloadJson}>
            Download JSON
          </button>
        </div>
      </div>
    </div>
  )
}

interface DiffRowProps {
  entry: DiffEntry
}

function DiffRow({ entry }: DiffRowProps) {
  return (
    <tr className={`diff-row diff-${entry.type}`}>
      <td className="diff-col-key" title={entry.key}>
        <span className="diff-type-indicator">{getTypeIndicator(entry.type)}</span>
        {entry.key}
      </td>
      <td className="diff-col-old">
        {entry.oldValue !== null ? (
          <span className="diff-value">{entry.oldValue}</span>
        ) : (
          <span className="diff-empty-value">-</span>
        )}
      </td>
      <td className="diff-col-new">
        {entry.newValue !== null ? (
          <span className="diff-value">{entry.newValue}</span>
        ) : (
          <span className="diff-empty-value">-</span>
        )}
      </td>
    </tr>
  )
}

function getTypeIndicator(type: DiffEntry['type']): string {
  switch (type) {
    case 'added':
      return '+'
    case 'removed':
      return '-'
    case 'changed':
      return '~'
  }
}

function getDiffLineClass(line: string): string {
  if (line.startsWith('+ ')) return 'diff-line diff-line-added'
  if (line.startsWith('- ')) return 'diff-line diff-line-removed'
  if (line.startsWith('@@')) return 'diff-line diff-line-header'
  if (line.startsWith('---') || line.startsWith('+++')) return 'diff-line diff-line-file'
  return 'diff-line'
}
