// Represents a JSON value that can be nested or a string
export type LocaleValue = string | { [key: string]: LocaleValue }

// Raw locale data as loaded from JSON file
export type LocaleData = { [key: string]: LocaleValue }

// Flattened locale data (all keys as dot notation)
export type FlatLocaleData = { [key: string]: string }

// Locale file with metadata
export interface LocaleFile {
  name: string           // e.g., "en", "ja"
  fileName: string       // e.g., "en.json"
  path: string           // e.g., "locales/en.json"
  data: LocaleData       // Raw nested/flat data
  flatData: FlatLocaleData  // Normalized flat data
}

// Comparison result for a single key
export interface KeyComparison {
  key: string
  baseValue: string | null
  targetValue: string | null
  status: 'translated' | 'missing' | 'extra' | 'same'
}

// Overall comparison result
export interface ComparisonResult {
  baseLocale: string
  targetLocale: string
  keys: KeyComparison[]
  stats: {
    total: number
    translated: number
    missing: number
    extra: number
    same: number
  }
}

// Export format for missing translations
export interface MissingTranslationsExport {
  _meta: {
    generatedAt: string
    baseLocale: string
    targetLocale: string
    missingCount: number
  }
  translations: {
    [key: string]: {
      source: string
      translation: string  // Empty, to be filled by translator
    }
  }
}
