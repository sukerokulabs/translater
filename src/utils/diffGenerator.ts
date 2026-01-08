import type { FlatLocaleData } from '../types/locale'

/**
 * Represents a single diff entry for preview
 */
export interface DiffEntry {
  key: string
  oldValue: string | null
  newValue: string | null
  type: 'added' | 'removed' | 'changed'
}

/**
 * Generate diff entries for preview display
 */
export function generateDiffEntries(
  originalData: FlatLocaleData,
  modifiedData: FlatLocaleData
): DiffEntry[] {
  const entries: DiffEntry[] = []
  const allKeys = new Set([...Object.keys(originalData), ...Object.keys(modifiedData)])

  for (const key of allKeys) {
    const oldValue = originalData[key] ?? null
    const newValue = modifiedData[key] ?? null

    if (oldValue === null && newValue !== null) {
      entries.push({ key, oldValue, newValue, type: 'added' })
    } else if (oldValue !== null && newValue === null) {
      entries.push({ key, oldValue, newValue, type: 'removed' })
    } else if (oldValue !== newValue) {
      entries.push({ key, oldValue, newValue, type: 'changed' })
    }
  }

  // Sort by key for consistent output
  return entries.sort((a, b) => a.key.localeCompare(b.key))
}

/**
 * Generate unified diff format string
 */
export function generateUnifiedDiff(
  originalData: FlatLocaleData,
  modifiedData: FlatLocaleData,
  locale: string
): string {
  const entries = generateDiffEntries(originalData, modifiedData)

  if (entries.length === 0) {
    return `# No changes in ${locale}.json\n`
  }

  const lines: string[] = [
    `--- ${locale}.json (original)`,
    `+++ ${locale}.json (modified)`,
    `@@ Translation Changes (${entries.length} ${entries.length === 1 ? 'change' : 'changes'}) @@`,
  ]

  for (const entry of entries) {
    const keyPrefix = `"${entry.key}": `

    switch (entry.type) {
      case 'added':
        lines.push(`+ ${keyPrefix}"${escapeValue(entry.newValue!)}"`)
        break
      case 'removed':
        lines.push(`- ${keyPrefix}"${escapeValue(entry.oldValue!)}"`)
        break
      case 'changed':
        lines.push(`- ${keyPrefix}"${escapeValue(entry.oldValue!)}"`)
        lines.push(`+ ${keyPrefix}"${escapeValue(entry.newValue!)}"`)
        break
    }
  }

  return lines.join('\n') + '\n'
}

/**
 * Escape special characters in JSON string values
 */
function escapeValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t')
}

/**
 * Generate a summary of changes
 */
export function generateDiffSummary(entries: DiffEntry[]): {
  added: number
  removed: number
  changed: number
  total: number
} {
  return {
    added: entries.filter(e => e.type === 'added').length,
    removed: entries.filter(e => e.type === 'removed').length,
    changed: entries.filter(e => e.type === 'changed').length,
    total: entries.length
  }
}
