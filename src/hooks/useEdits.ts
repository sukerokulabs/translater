import { useState, useCallback, useEffect } from 'react'
import type { FlatLocaleData } from '../types/locale'

const STORAGE_PREFIX = 'translater-edits-'

// Track edits: { [locale]: { [key]: newValue } }
export type Edits = { [locale: string]: FlatLocaleData }

function getStorageKey(projectId: string): string {
  return `${STORAGE_PREFIX}${projectId}`
}

export function useEdits(projectId: string | null) {
  const [edits, setEdits] = useState<Edits>({})

  // Load edits from localStorage when project changes
  useEffect(() => {
    if (!projectId) {
      setEdits({})
      return
    }

    const key = getStorageKey(projectId)
    const stored = localStorage.getItem(key)
    if (stored) {
      try {
        setEdits(JSON.parse(stored))
      } catch {
        console.warn('Failed to parse stored edits, starting fresh')
        setEdits({})
      }
    } else {
      setEdits({})
    }
  }, [projectId])

  // Save to localStorage whenever edits change
  useEffect(() => {
    if (!projectId) return

    const key = getStorageKey(projectId)
    if (Object.keys(edits).length > 0) {
      localStorage.setItem(key, JSON.stringify(edits))
    } else {
      localStorage.removeItem(key)
    }
  }, [edits, projectId])

  const setEdit = useCallback((locale: string, translationKey: string, value: string) => {
    setEdits(prev => ({
      ...prev,
      [locale]: {
        ...prev[locale],
        [translationKey]: value
      }
    }))
  }, [])

  const removeEdit = useCallback((locale: string, translationKey: string) => {
    setEdits(prev => {
      const localeEdits = { ...prev[locale] }
      delete localeEdits[translationKey]

      // If no more edits for this locale, remove the locale entry
      if (Object.keys(localeEdits).length === 0) {
        const next = { ...prev }
        delete next[locale]
        return next
      }

      return {
        ...prev,
        [locale]: localeEdits
      }
    })
  }, [])

  const clearAllEdits = useCallback(() => {
    setEdits({})
  }, [])

  const clearLocaleEdits = useCallback((locale: string) => {
    setEdits(prev => {
      const next = { ...prev }
      delete next[locale]
      return next
    })
  }, [])

  const getEditCount = useCallback(() => {
    let count = 0
    for (const locale of Object.keys(edits)) {
      count += Object.keys(edits[locale]).length
    }
    return count
  }, [edits])

  const hasEdits = useCallback(() => {
    return Object.keys(edits).length > 0
  }, [edits])

  return {
    edits,
    setEdits,
    setEdit,
    removeEdit,
    clearAllEdits,
    clearLocaleEdits,
    getEditCount,
    hasEdits
  }
}
