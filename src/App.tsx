import { useState, useCallback, useEffect } from 'react'
import { BrowserWarning } from './components/BrowserWarning'
import { LandingPage } from './components/LandingPage'
import { FolderPicker } from './components/FolderPicker'
import { CompareView } from './components/CompareView'
import { ProjectSelector } from './components/ProjectSelector'
import { ProjectNameModal } from './components/ProjectNameModal'
import { ProjectSettingsModal } from './components/ProjectSettingsModal'
import { useFileSystem } from './hooks/useFileSystem'
import { useProjects } from './hooks/useProjects'
import { useTheme } from './hooks/useTheme'
import type { LocaleFile } from './types/locale'
import './App.css'

// Simple hash-based routing
function useHashRoute() {
  const [hash, setHash] = useState(window.location.hash)

  useEffect(() => {
    const handleHashChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const navigate = useCallback((newHash: string) => {
    window.location.hash = newHash
  }, [])

  return { hash, navigate }
}

function App() {
  const { isSupported, projectHandle, localeFiles: fsLocaleFiles, selectFolder, uploadJsonFile, isLoading, error, reset } = useFileSystem()
  const {
    projects,
    activeProject,
    createProject,
    switchProject,
    updateActiveProject,
    deleteProject,
    clearActiveProject
  } = useProjects()
  const { hash, navigate } = useHashRoute()

  // Show landing page unless hash is #/app
  const showLanding = hash !== '#/app'
  const setShowLanding = useCallback((show: boolean) => {
    navigate(show ? '' : '#/app')
  }, [navigate])
  const [pendingLocaleFiles, setPendingLocaleFiles] = useState<LocaleFile[] | null>(null)
  const [pendingSuggestedName, setPendingSuggestedName] = useState('')
  const [showSettingsModal, setShowSettingsModal] = useState(false)
  const { theme, toggleTheme } = useTheme()

  // Derived state
  const localeFiles = activeProject?.localeFiles || []
  const baseLocale = activeProject?.baseLocale || 'en'
  const targetLocale = activeProject?.targetLocale || 'ja'

  const setBaseLocale = useCallback((locale: string) => {
    if (activeProject) {
      updateActiveProject({ baseLocale: locale })
    }
  }, [activeProject, updateActiveProject])

  const setTargetLocale = useCallback((locale: string) => {
    if (activeProject) {
      updateActiveProject({ targetLocale: locale })
    }
  }, [activeProject, updateActiveProject])

  const addLocaleFile = useCallback((file: LocaleFile, setAsTarget?: boolean) => {
    if (activeProject) {
      const updates: { localeFiles: LocaleFile[]; targetLocale?: string } = {
        localeFiles: [...activeProject.localeFiles, file]
      }
      if (setAsTarget) {
        updates.targetLocale = file.name
      }
      updateActiveProject(updates)
    }
  }, [activeProject, updateActiveProject])

  // Handle folder selection - shows naming modal after files are loaded
  const handleSelectFolder = useCallback(async () => {
    await selectFolder()
  }, [selectFolder])

  // Watch for locale files from filesystem and prompt for project name
  const handleFsLocaleFilesLoaded = useCallback(() => {
    if (fsLocaleFiles.length > 0 && !activeProject && !pendingLocaleFiles) {
      const suggestedName = projectHandle?.name || 'My Project'
      setPendingSuggestedName(suggestedName)
      setPendingLocaleFiles(fsLocaleFiles)
    }
  }, [fsLocaleFiles, projectHandle, activeProject, pendingLocaleFiles])

  // Trigger when filesystem loads files
  if (fsLocaleFiles.length > 0 && !activeProject && !pendingLocaleFiles) {
    handleFsLocaleFilesLoaded()
  }

  // Handle file upload
  const handleFileUpload = useCallback(async (file: File) => {
    await uploadJsonFile(file)
  }, [uploadJsonFile])

  // Watch for uploaded file
  if (fsLocaleFiles.length > 0 && !activeProject && !pendingLocaleFiles && !projectHandle) {
    const suggestedName = fsLocaleFiles[0]?.fileName.replace('.json', '') || 'My Project'
    setPendingSuggestedName(suggestedName)
    setPendingLocaleFiles(fsLocaleFiles)
  }

  // Create project after naming
  const handleCreateProject = useCallback((name: string) => {
    if (!pendingLocaleFiles) return

    const defaultBase = pendingLocaleFiles.find(f => f.name === 'en')?.name || pendingLocaleFiles[0]?.name || 'en'
    const defaultTarget = pendingLocaleFiles.find(f => f.name !== defaultBase)?.name || pendingLocaleFiles[0]?.name || 'ja'

    createProject(name, pendingLocaleFiles, defaultBase, defaultTarget)
    setPendingLocaleFiles(null)
    setPendingSuggestedName('')
    reset() // Clear filesystem state
  }, [pendingLocaleFiles, createProject, reset])

  // Cancel project creation
  const handleCancelCreate = useCallback(() => {
    setPendingLocaleFiles(null)
    setPendingSuggestedName('')
    reset()
  }, [reset])

  // Start new project (from project selector)
  const handleNewProject = useCallback(() => {
    clearActiveProject()
    reset()
  }, [clearActiveProject, reset])

  // Handle settings
  const handleOpenSettings = useCallback(() => {
    setShowSettingsModal(true)
  }, [])

  const handleSaveSettings = useCallback((updates: { name: string; description?: string; website?: string; comment?: string }) => {
    updateActiveProject(updates)
    setShowSettingsModal(false)
  }, [updateActiveProject])

  // Calculate active project progress
  const activeProjectProgress = activeProject ? calculateProgress(activeProject) : 0

  function calculateProgress(project: typeof activeProject): number {
    if (!project || project.localeFiles.length < 2) return 0
    const baseFile = project.localeFiles.find(f => f.name === project.baseLocale)
    const targetFile = project.localeFiles.find(f => f.name === project.targetLocale)
    if (!baseFile || !targetFile) return 0
    const baseKeys = Object.keys(baseFile.flatData)
    if (baseKeys.length === 0) return 100
    let translated = 0
    for (const key of baseKeys) {
      const val = targetFile.flatData[key]
      if (val && val.trim() !== '') translated++
    }
    return Math.round((translated / baseKeys.length) * 100)
  }

  if (!isSupported) {
    return <BrowserWarning />
  }

  if (showLanding) {
    return <LandingPage onGetStarted={() => setShowLanding(false)} />
  }

  return (
    <div className="app">
      <header className="header">
        <button className="header-logo" onClick={() => setShowLanding(true)} title="Back to home">
          <span className="logo-mark">TL</span>
          <div className="header-content">
            <h1>TransLater</h1>
            <p className="tagline">Because they'll translate it... later</p>
          </div>
        </button>
        <div className="header-actions">
          {activeProject && (
            <ProjectSelector
              projects={projects}
              activeProjectId={activeProject.id}
              activeProjectName={activeProject.name}
              activeProjectProgress={activeProjectProgress}
              onSwitch={switchProject}
              onNew={handleNewProject}
              onSettings={handleOpenSettings}
              onDelete={deleteProject}
            />
          )}
          <a href="https://buymeacoffee.com/sukerokulabs" target="_blank" rel="noopener noreferrer" className="coffee-link">
            ☕ Buy me a coffee
          </a>
          <button className="theme-toggle" onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      <main className="main">
        {error && (
          <div className="error-banner">
            <p>{error}</p>
            <button onClick={reset}>Try Again</button>
          </div>
        )}

        {!activeProject && !pendingLocaleFiles ? (
          <FolderPicker
            onSelect={handleSelectFolder}
            onFileUpload={handleFileUpload}
            isLoading={isLoading}
            existingProjects={projects}
            onOpenProject={switchProject}
          />
        ) : !activeProject && pendingLocaleFiles && pendingLocaleFiles.length === 0 ? (
          <div className="no-files-message">
            <p>No locale files found in the selected folder.</p>
            <p className="hint">Looking in: /locales, /i18n, /public/locales, /src/locales</p>
            <button onClick={handleCancelCreate}>Select Different Folder</button>
          </div>
        ) : activeProject ? (
          <CompareView
            localeFiles={localeFiles}
            baseLocale={baseLocale}
            targetLocale={targetLocale}
            onBaseChange={setBaseLocale}
            onTargetChange={setTargetLocale}
            projectId={activeProject.id}
            onLocaleCreated={(file) => {
              addLocaleFile(file, true)
            }}
          />
        ) : null}
      </main>

      <footer className="footer">
        <p>Made with love from <a href="https://www.sukerokulabs.com/" target="_blank" rel="noopener noreferrer">SukerokuLabs</a> Japan</p>
      </footer>

      {/* Project naming modal */}
      {pendingLocaleFiles && pendingLocaleFiles.length > 0 && (
        <ProjectNameModal
          suggestedName={pendingSuggestedName}
          existingNames={projects.map(p => p.name)}
          onConfirm={handleCreateProject}
          onCancel={handleCancelCreate}
          mode="create"
        />
      )}

      {/* Project settings modal */}
      {showSettingsModal && activeProject && (
        <ProjectSettingsModal
          project={activeProject}
          onSave={handleSaveSettings}
          onClose={() => setShowSettingsModal(false)}
        />
      )}
    </div>
  )
}

export default App
