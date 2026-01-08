import type { FlatLocaleData, KeyComparison, ComparisonResult, MissingTranslationsExport } from '../types/locale'
import type { FlaggedKeys } from '../types/flags'
import { getUnionKeys } from './jsonParser'

/**
 * Compare two locale files and return detailed comparison
 */
export function compareLocales(
  baseData: FlatLocaleData,
  targetData: FlatLocaleData,
  baseLocale: string,
  targetLocale: string
): ComparisonResult {
  const allKeys = getUnionKeys(baseData, targetData)
  const keys: KeyComparison[] = []

  let translated = 0
  let missing = 0
  let extra = 0
  let same = 0

  for (const key of allKeys) {
    const baseValue = baseData[key] ?? null
    const targetValue = targetData[key] ?? null

    let status: KeyComparison['status']

    // Treat empty strings as missing
    const targetIsEmpty = targetValue === null || targetValue === ''
    const baseIsEmpty = baseValue === null || baseValue === ''

    if (baseIsEmpty && !targetIsEmpty) {
      // Key exists in target but not base (extra/orphaned)
      status = 'extra'
      extra++
    } else if (!baseIsEmpty && targetIsEmpty) {
      // Key exists in base but not target, or target is empty (missing translation)
      status = 'missing'
      missing++
    } else if (baseValue === targetValue) {
      // Same value (possibly untranslated, just copied)
      status = 'same'
      same++
    } else {
      // Different values (properly translated)
      status = 'translated'
      translated++
    }

    keys.push({ key, baseValue, targetValue, status })
  }

  return {
    baseLocale,
    targetLocale,
    keys,
    stats: {
      total: allKeys.length,
      translated,
      missing,
      extra,
      same
    }
  }
}

/**
 * Filter comparison results by status
 */
export function filterByStatus(
  result: ComparisonResult,
  statuses: KeyComparison['status'][]
): KeyComparison[] {
  return result.keys.filter(k => statuses.includes(k.status))
}

/**
 * Generate export JSON for missing translations
 */
export function generateMissingExport(
  result: ComparisonResult
): MissingTranslationsExport {
  const missingKeys = filterByStatus(result, ['missing'])

  const translations: MissingTranslationsExport['translations'] = {}

  for (const { key, baseValue } of missingKeys) {
    translations[key] = {
      source: baseValue ?? '',
      translation: ''  // Empty for translator to fill
    }
  }

  return {
    _meta: {
      generatedAt: new Date().toISOString(),
      baseLocale: result.baseLocale,
      targetLocale: result.targetLocale,
      missingCount: missingKeys.length
    },
    translations
  }
}

/**
 * Calculate translation progress percentage
 */
export function calculateProgress(stats: ComparisonResult['stats']): number {
  if (stats.total === 0) return 100
  const baseKeys = stats.total - stats.extra
  if (baseKeys === 0) return 100
  // Count both translated and same as progress
  return Math.round(((stats.translated + stats.same) / baseKeys) * 100)
}

/**
 * Export format for flagged translations
 */
export interface FlaggedTranslationsExport {
  _meta: {
    generatedAt: string
    baseLocale: string
    targetLocale: string
    flaggedCount: number
  }
  flagged: {
    [key: string]: {
      baseValue: string | null
      targetValue: string | null
      flag: {
        type: string
        comment?: string
      }
      status: string
    }
  }
}

/**
 * Generate export JSON for flagged translations
 */
export function generateFlaggedExport(
  result: ComparisonResult,
  flags: FlaggedKeys
): FlaggedTranslationsExport {
  const flagged: FlaggedTranslationsExport['flagged'] = {}

  for (const { key, baseValue, targetValue, status } of result.keys) {
    const flag = flags[key]
    if (flag) {
      flagged[key] = {
        baseValue,
        targetValue,
        flag: {
          type: flag.type,
          comment: flag.comment
        },
        status
      }
    }
  }

  return {
    _meta: {
      generatedAt: new Date().toISOString(),
      baseLocale: result.baseLocale,
      targetLocale: result.targetLocale,
      flaggedCount: Object.keys(flagged).length
    },
    flagged
  }
}
