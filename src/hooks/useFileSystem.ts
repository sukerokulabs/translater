import { useState, useCallback } from 'react'
import type { LocaleFile } from '../types/locale'
import { parseLocaleJson, flattenLocale } from '../utils/jsonParser'

// Common locale file locations to search
const LOCALE_PATHS = [
  'locales',
  'locale',
  'i18n',
  'lang',
  'languages',
  'public/locales',
  'src/locales',
  'src/i18n',
]

// Check if File System Access API is supported
function isFileSystemSupported(): boolean {
  return 'showDirectoryPicker' in window
}

// Extract locale name from filename (e.g., "en.json" → "en", "ja-JP.json" → "ja-JP")
function getLocaleName(fileName: string): string {
  return fileName.replace(/\.json$/, '')
}

interface UseFileSystemReturn {
  isSupported: boolean
  isLoading: boolean
  error: string | null
  projectHandle: FileSystemDirectoryHandle | null
  localeFiles: LocaleFile[]
  selectFolder: () => Promise<void>
  uploadJsonFile: (file: File) => Promise<void>
  reset: () => void
  addLocaleFile: (file: LocaleFile) => void
}

export function useFileSystem(): UseFileSystemReturn {
  const [isSupported] = useState(isFileSystemSupported)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [projectHandle, setProjectHandle] = useState<FileSystemDirectoryHandle | null>(null)
  const [localeFiles, setLocaleFiles] = useState<LocaleFile[]>([])

  // Recursively search for a directory by path segments
  const findDirectory = useCallback(async (
    root: FileSystemDirectoryHandle,
    pathSegments: string[]
  ): Promise<FileSystemDirectoryHandle | null> => {
    let current = root

    for (const segment of pathSegments) {
      try {
        current = await current.getDirectoryHandle(segment)
      } catch {
        return null
      }
    }

    return current
  }, [])

  // Read all JSON files from a directory
  const readLocaleFiles = useCallback(async (
    dir: FileSystemDirectoryHandle,
    basePath: string
  ): Promise<LocaleFile[]> => {
    const files: LocaleFile[] = []

    // Collect all entries first (async iterator can only be consumed once)
    const entries: FileSystemHandle[] = []
    for await (const entry of dir.values()) {
      entries.push(entry)
    }

    for (const entry of entries) {
      if (entry.kind === 'file' && entry.name.endsWith('.json')) {
        try {
          const fileHandle = entry as FileSystemFileHandle
          const file = await fileHandle.getFile()
          const content = await file.text()
          const data = parseLocaleJson(content)
          const flatData = flattenLocale(data)

          files.push({
            name: getLocaleName(entry.name),
            fileName: entry.name,
            path: `${basePath}/${entry.name}`,
            data,
            flatData
          })
        } catch {
          // Skip files that fail to parse
        }
      }
    }

    return files
  }, [])

  // Search for locale files in common locations
  const findLocaleFiles = useCallback(async (
    root: FileSystemDirectoryHandle
  ): Promise<LocaleFile[]> => {
    for (const localePath of LOCALE_PATHS) {
      const segments = localePath.split('/')
      const dir = await findDirectory(root, segments)

      if (dir) {
        const files = await readLocaleFiles(dir, localePath)
        if (files.length > 0) {
          return files
        }
      }
    }

    return []
  }, [findDirectory, readLocaleFiles])

  const selectFolder = useCallback(async () => {
    if (!isSupported) return

    setIsLoading(true)
    setError(null)

    try {
      const handle = await window.showDirectoryPicker({
        mode: 'read'
      })

      setProjectHandle(handle)

      const files = await findLocaleFiles(handle)

      if (files.length === 0) {
        setError(
          'No locale files found. Looked in: ' + LOCALE_PATHS.join(', ') +
          '. Make sure your project has a locales folder with .json files.'
        )
      }

      setLocaleFiles(files)
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') {
        // User cancelled - not an error
      } else {
        setError(e instanceof Error ? e.message : 'Failed to open folder')
      }
    } finally {
      setIsLoading(false)
    }
  }, [isSupported, findLocaleFiles])

  const uploadJsonFile = useCallback(async (file: File) => {
    setIsLoading(true)
    setError(null)

    try {
      if (!file.name.endsWith('.json')) {
        throw new Error('Please upload a JSON file')
      }

      const content = await file.text()
      const data = parseLocaleJson(content)
      const flatData = flattenLocale(data)

      const localeFile: LocaleFile = {
        name: getLocaleName(file.name),
        fileName: file.name,
        path: 'uploaded',
        data,
        flatData
      }

      setProjectHandle(null) // No folder handle in upload mode
      setLocaleFiles([localeFile])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to parse JSON file')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const reset = useCallback(() => {
    setProjectHandle(null)
    setLocaleFiles([])
    setError(null)
  }, [])

  const addLocaleFile = useCallback((file: LocaleFile) => {
    setLocaleFiles(prev => [...prev, file])
  }, [])

  return {
    isSupported,
    isLoading,
    error,
    projectHandle,
    localeFiles,
    selectFolder,
    uploadJsonFile,
    reset,
    addLocaleFile
  }
}
