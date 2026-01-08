import type { FlatLocaleData } from '../types/locale'

export type TemplateStyle = 'empty' | 'placeholder' | 'copy'

export interface Language {
  code: string
  name: string
}

export const COMMON_LANGUAGES: Language[] = [
  { code: 'ja', name: 'Japanese' },
  { code: 'zh', name: 'Chinese (Simplified)' },
  { code: 'zh-TW', name: 'Chinese (Traditional)' },
  { code: 'ko', name: 'Korean' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)' },
  { code: 'it', name: 'Italian' },
  { code: 'ru', name: 'Russian' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hi', name: 'Hindi' },
  { code: 'th', name: 'Thai' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'nl', name: 'Dutch' },
  { code: 'pl', name: 'Polish' },
  { code: 'tr', name: 'Turkish' },
  { code: 'id', name: 'Indonesian' },
  { code: 'ms', name: 'Malay' },
]

export interface GenerateLocaleOptions {
  baseData: FlatLocaleData
  style: TemplateStyle
}

export function generateNewLocale({ baseData, style }: GenerateLocaleOptions): FlatLocaleData {
  const result: FlatLocaleData = {}

  for (const [key, value] of Object.entries(baseData)) {
    switch (style) {
      case 'empty':
        result[key] = ''
        break
      case 'placeholder':
        result[key] = `[TODO] ${value}`
        break
      case 'copy':
        result[key] = value
        break
    }
  }

  return result
}

export function getLanguageName(code: string): string {
  const lang = COMMON_LANGUAGES.find(l => l.code === code)
  return lang ? lang.name : code.toUpperCase()
}

export function downloadLocaleFile(data: FlatLocaleData, filename: string, nested: boolean = false): void {
  let exportData: unknown = data

  if (nested) {
    // Convert flat keys back to nested structure
    exportData = unflattenForExport(data)
  }

  const json = JSON.stringify(exportData, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()

  URL.revokeObjectURL(url)
}

function unflattenForExport(data: FlatLocaleData): Record<string, unknown> {
  const result: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(data)) {
    const parts = key.split('.')
    let current: Record<string, unknown> = result

    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i]
      if (!(part in current)) {
        current[part] = {}
      }
      current = current[part] as Record<string, unknown>
    }

    current[parts[parts.length - 1]] = value
  }

  return result
}
