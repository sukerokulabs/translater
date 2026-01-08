# Claude.md - TransLater Project Context

## Project Overview

**TransLater** ("Because they'll translate it... later") is a React + Vite application for managing and comparing i18n translation files. Built by SukerokuLabs.

Live at: https://translater.sukerokulabs.com/

## Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **Language**: TypeScript (strict mode)
- **Styling**: CSS (consolidated in `src/styles/`)
- **File Access**: File System Access API (Chrome/Edge) + JSON file upload fallback
- **Storage**: localStorage for projects, edits, and flags
- **Analytics**: Umami

## Current Features (Implemented)

### Project Management
- [x] Project folder selection via File System Access API
- [x] Single JSON file upload (fallback for Firefox/Safari)
- [x] Auto-discover locale files in `/locales`, `/i18n`, `/public/locales`, `/src/locales`
- [x] Save/load projects from localStorage
- [x] Recent projects list on home screen
- [x] Project progress tracking

### Comparison View
- [x] Side-by-side base vs target locale comparison
- [x] Country flag emojis for locale codes
- [x] Missing key detection and highlighting
- [x] Filter by status (all, translated, missing, flagged)
- [x] Search/filter keys
- [x] Progress percentage display

### Editing
- [x] Inline cell editing
- [x] Auto-save edits to localStorage
- [x] Flag translations for review
- [x] Create new locale files from base template

### Export
- [x] Export as JSON (full or missing keys only)
- [x] Export as unified diff format (.diff)
- [x] Diff preview modal before download
- [x] Visual diff showing additions/changes

### UI/UX
- [x] Landing page with demo, features, FAQ
- [x] Browser compatibility warning (non-Chrome/Edge)
- [x] Dark theme
- [x] Responsive design

## File Structure

```
src/
├── components/
│   ├── LandingPage.tsx      # Marketing landing page
│   ├── FolderPicker.tsx     # Project/file selection
│   ├── CompareView.tsx      # Main comparison interface
│   ├── CreateLocaleModal.tsx # New locale creation
│   ├── DiffPreviewModal.tsx # Export preview
│   ├── FlagButton.tsx       # Flag toggle component
│   ├── BrowserWarning.tsx   # Compatibility notice
│   ├── WebsitePicker.tsx    # Website i18n (hidden)
│   └── NotFound.tsx         # 404 page
├── hooks/
│   ├── useProjects.ts       # Project CRUD operations
│   ├── useEdits.ts          # Edit state management
│   └── useFlags.ts          # Flag state management
├── utils/
│   ├── fileSystem.ts        # File System Access API
│   ├── localeDiscovery.ts   # Find locale files
│   ├── jsonParser.ts        # Parse flat/nested JSON
│   ├── diffUtils.ts         # Compare locales
│   ├── diffGenerator.ts     # Generate unified diffs
│   └── localeGenerator.ts   # Create new locales
├── styles/
│   ├── index.css            # Base styles & variables
│   └── components.css       # All component styles
├── types/
│   ├── locale.ts            # Locale file types
│   └── project.ts           # Project types
└── App.tsx                  # Main app with routing
```

## Key Types

```typescript
interface Project {
  id: string
  name: string
  files: LocaleFile[]
  createdAt: number
  updatedAt: number
}

interface LocaleFile {
  name: string           // e.g., "en"
  fileName: string       // e.g., "en.json"
  path: string
  data: LocaleData       // Original structure
  flatData: FlatLocaleData  // Normalized flat keys
}

type FlatLocaleData = Record<string, string>
```

## Commands

```bash
npm install     # Install dependencies
npm run dev     # Start dev server (port 5173)
npm run build   # Production build
npm run lint    # Run ESLint
npm run preview # Preview production build
```

## Coding Conventions

- Functional components with hooks
- Named exports preferred
- CSS consolidated in `src/styles/`
- localStorage for persistence (no backend)
- Flat key format internally for comparison
- TypeScript strict mode

## Future Considerations

- Team collaboration (may require server)
- Source code scanning for react-i18next patterns
- Real-time sync between team members
- Translation memory/suggestions
