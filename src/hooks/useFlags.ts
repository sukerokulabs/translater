import { useState, useCallback, useEffect } from 'react'
import type { Flag, FlagType, FlaggedKeys } from '../types/flags'

const STORAGE_PREFIX = 'translater-flags-'

function getStorageKey(projectId: string): string {
  return `${STORAGE_PREFIX}${projectId}`
}

export function useFlags(projectId: string | null) {
  const [flags, setFlags] = useState<FlaggedKeys>({})

  // Load flags from localStorage when project changes
  useEffect(() => {
    if (!projectId) {
      setFlags({})
      return
    }

    const key = getStorageKey(projectId)
    const stored = localStorage.getItem(key)
    if (stored) {
      try {
        setFlags(JSON.parse(stored))
      } catch {
        console.warn('Failed to parse stored flags, starting fresh')
        setFlags({})
      }
    } else {
      setFlags({})
    }
  }, [projectId])

  // Save to localStorage whenever flags change
  useEffect(() => {
    if (!projectId) return

    const key = getStorageKey(projectId)
    if (Object.keys(flags).length > 0) {
      localStorage.setItem(key, JSON.stringify(flags))
    } else {
      localStorage.removeItem(key)
    }
  }, [flags, projectId])

  const setFlag = useCallback((translationKey: string, type: FlagType, comment?: string) => {
    setFlags(prev => ({
      ...prev,
      [translationKey]: {
        type,
        comment,
        timestamp: Date.now()
      }
    }))
  }, [])

  const removeFlag = useCallback((translationKey: string) => {
    setFlags(prev => {
      const next = { ...prev }
      delete next[translationKey]
      return next
    })
  }, [])

  const getFlag = useCallback((translationKey: string): Flag | null => {
    return flags[translationKey] || null
  }, [flags])

  const toggleFlag = useCallback((translationKey: string, type: FlagType, comment?: string) => {
    const current = flags[translationKey]
    if (current?.type === type) {
      // Same flag type - remove it
      removeFlag(translationKey)
    } else {
      // Different flag or no flag - set it
      setFlag(translationKey, type, comment)
    }
  }, [flags, setFlag, removeFlag])

  const getFlaggedCount = useCallback(() => {
    return Object.keys(flags).length
  }, [flags])

  const getFlaggedByType = useCallback((type: FlagType): string[] => {
    return Object.entries(flags)
      .filter(([, flag]) => flag.type === type)
      .map(([key]) => key)
  }, [flags])

  const clearAllFlags = useCallback(() => {
    setFlags({})
  }, [])

  return {
    flags,
    setFlag,
    removeFlag,
    getFlag,
    toggleFlag,
    getFlaggedCount,
    getFlaggedByType,
    clearAllFlags
  }
}
