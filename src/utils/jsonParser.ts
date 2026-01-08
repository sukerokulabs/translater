import type { LocaleData, FlatLocaleData, LocaleValue } from '../types/locale'

/**
 * Check if a value is a nested object (not a string leaf)
 */
function isNestedObject(value: LocaleValue): value is { [key: string]: LocaleValue } {
  return typeof value === 'object' && value !== null
}

/**
 * Flatten nested locale data to dot notation
 * { common: { button: { submit: "Submit" } } } → { "common.button.submit": "Submit" }
 */
export function flattenLocale(data: LocaleData, prefix = ''): FlatLocaleData {
  const result: FlatLocaleData = {}

  for (const [key, value] of Object.entries(data)) {
    const fullKey = prefix ? `${prefix}.${key}` : key

    if (isNestedObject(value)) {
      Object.assign(result, flattenLocale(value, fullKey))
    } else {
      result[fullKey] = value
    }
  }

  return result
}

/**
 * Unflatten dot notation keys back to nested structure
 * { "common.button.submit": "Submit" } → { common: { button: { submit: "Submit" } } }
 */
export function unflattenLocale(flatData: FlatLocaleData): LocaleData {
  const result: LocaleData = {}

  for (const [key, value] of Object.entries(flatData)) {
    const parts = key.split('.')
    let current: LocaleData = result

    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i]
      if (!(part in current)) {
        current[part] = {}
      }
      current = current[part] as LocaleData
    }

    current[parts[parts.length - 1]] = value
  }

  return result
}

/**
 * Check if locale data is already flat (no nesting)
 */
export function isFlat(data: LocaleData): boolean {
  return Object.values(data).every(value => typeof value === 'string')
}

/**
 * Parse JSON string to locale data
 */
export function parseLocaleJson(jsonString: string): LocaleData {
  try {
    return JSON.parse(jsonString) as LocaleData
  } catch {
    throw new Error('Invalid JSON format')
  }
}

/**
 * Get all keys from flat locale data, sorted alphabetically
 */
export function getAllKeys(flatData: FlatLocaleData): string[] {
  return Object.keys(flatData).sort()
}

/**
 * Get the union of all keys from multiple flat locale data objects
 */
export function getUnionKeys(...flatDataArray: FlatLocaleData[]): string[] {
  const allKeys = new Set<string>()

  for (const flatData of flatDataArray) {
    for (const key of Object.keys(flatData)) {
      allKeys.add(key)
    }
  }

  return Array.from(allKeys).sort()
}
