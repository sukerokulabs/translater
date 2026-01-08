import { useState, useCallback } from 'react'
import type { LocaleFile, LocaleData, FlatLocaleData } from '../types/locale'
import { flattenLocale } from '../utils/jsonParser'

interface UseWebsiteFetchResult {
  fetchLocaleFiles: (urls: string[]) => Promise<LocaleFile[]>
  isLoading: boolean
  error: string | null
  clearError: () => void
}

/**
 * Extract locale name from URL
 * e.g., "https://example.com/locales/en.json" -> "en"
 * e.g., "https://example.com/locales/en/translation.json" -> "en"
 */
function extractLocaleName(url: string): string {
  try {
    const urlObj = new URL(url)
    const pathParts = urlObj.pathname.split('/').filter(Boolean)

    // Try to find locale in path
    // Pattern 1: /locales/en.json -> "en"
    // Pattern 2: /locales/en/translation.json -> "en"
    // Pattern 3: /i18n/en-US.json -> "en-US"

    for (let i = pathParts.length - 1; i >= 0; i--) {
      const part = pathParts[i]

      // If it's a .json file, extract name
      if (part.endsWith('.json')) {
        const name = part.replace('.json', '')
        // Check if it looks like a locale (2-5 chars, possibly with hyphen)
        if (/^[a-z]{2}(-[A-Z]{2})?$/i.test(name)) {
          return name
        }
        // If not a locale pattern, check previous path segment
        if (i > 0 && /^[a-z]{2}(-[A-Z]{2})?$/i.test(pathParts[i - 1])) {
          return pathParts[i - 1]
        }
        // Fallback to filename without extension
        return name
      }

      // Check if this segment looks like a locale
      if (/^[a-z]{2}(-[A-Z]{2})?$/i.test(part)) {
        return part
      }
    }

    // Fallback: use last path segment
    const lastPart = pathParts[pathParts.length - 1] || 'unknown'
    return lastPart.replace('.json', '')
  } catch {
    return 'unknown'
  }
}

/**
 * Validate URL format
 */
function isValidUrl(url: string): boolean {
  try {
    const urlObj = new URL(url)
    return urlObj.protocol === 'https:' || urlObj.protocol === 'http:'
  } catch {
    return false
  }
}

export function useWebsiteFetch(): UseWebsiteFetchResult {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const fetchLocaleFiles = useCallback(async (urls: string[]): Promise<LocaleFile[]> => {
    setIsLoading(true)
    setError(null)

    const files: LocaleFile[] = []
    const errors: string[] = []

    for (const url of urls) {
      // Validate URL
      if (!isValidUrl(url)) {
        errors.push(`Invalid URL: ${url}`)
        continue
      }

      try {
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        })

        if (!response.ok) {
          if (response.status === 404) {
            errors.push(`File not found: ${url}`)
          } else if (response.status === 403) {
            errors.push(`Access denied (CORS blocked?): ${url}`)
          } else {
            errors.push(`Failed to fetch (${response.status}): ${url}`)
          }
          continue
        }

        const contentType = response.headers.get('content-type')
        if (contentType && !contentType.includes('application/json') && !contentType.includes('text/')) {
          errors.push(`Not a JSON file: ${url}`)
          continue
        }

        const text = await response.text()

        // Check file size (limit to 5MB)
        if (text.length > 5 * 1024 * 1024) {
          errors.push(`File too large (>5MB): ${url}`)
          continue
        }

        let data: LocaleData
        try {
          data = JSON.parse(text)
        } catch {
          errors.push(`Invalid JSON: ${url}`)
          continue
        }

        // Validate it's an object
        if (typeof data !== 'object' || data === null || Array.isArray(data)) {
          errors.push(`Not a valid locale object: ${url}`)
          continue
        }

        const localeName = extractLocaleName(url)
        const flatData: FlatLocaleData = flattenLocale(data)

        files.push({
          name: localeName,
          fileName: url.split('/').pop() || `${localeName}.json`,
          path: url,
          data,
          flatData,
        })
      } catch (err) {
        // Network errors, CORS, etc.
        if (err instanceof TypeError && err.message.includes('Failed to fetch')) {
          errors.push(`Network error (CORS blocked?): ${url}`)
        } else {
          errors.push(`Error fetching: ${url}`)
        }
      }
    }

    setIsLoading(false)

    if (errors.length > 0) {
      setError(errors.join('\n'))
    }

    if (files.length === 0 && errors.length > 0) {
      throw new Error(errors.join('\n'))
    }

    return files
  }, [])

  return {
    fetchLocaleFiles,
    isLoading,
    error,
    clearError,
  }
}
