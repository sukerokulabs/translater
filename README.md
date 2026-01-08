# TransLater

> *Because they'll translate it... later.*

**Live at: [translater.sukerokulabs.com](https://translater.sukerokulabs.com)**

[![GitHub](https://img.shields.io/github/stars/sukerokulabs/translater?style=social)](https://github.com/sukerokulabs/translater)

## What is this?

TransLater is the app you build when your partner promises to help translate your app but mysteriously becomes "very busy" whenever you mention i18n files.

It's been 3 months. We're still waiting.

## Features

### Project Management
- **Folder selection** - Use File System Access API to browse your project
- **Single file upload** - Fallback for Firefox/Safari users
- **Auto-discovery** - Finds locale files in `/locales`, `/i18n`, `/public/locales`, `/src/locales`, and more
- **Project persistence** - Save/load projects from localStorage
- **Recent projects** - Quick access to your translation projects
- **Progress tracking** - See how much is done (or not done)

### Comparison View
- **Side-by-side diffing** - Compare base vs target locale
- **Country flag emojis** - Because flags are pretty 🇯🇵 🇺🇸 🇫🇷
- **Missing key detection** - Find those sneaky untranslated strings
- **Smart filtering** - Filter by all, translated, missing, or flagged
- **Search** - Find specific keys instantly
- **Progress percentage** - Know exactly how behind you are

### Editing
- **Inline editing** - Fix translations yourself (since nobody else will)
- **Auto-save** - Edits persist to localStorage automatically
- **Flag for review** - Mark translations that need attention
- **Create new locales** - Generate new locale files from your base template

### Export
- **JSON export** - Full file or missing keys only
- **Unified diff export** - Standard `.diff` format for git-friendly patches
- **Diff preview** - See what you're exporting before downloading
- **Visual diff** - Additions and changes clearly highlighted

### UI/UX
- **Landing page** - Demo, features, and FAQ all in one place
- **Dark theme** - Easy on the eyes during late-night translation sessions
- **Browser warnings** - Helpful notices for unsupported browsers
- **Responsive design** - Works on desktop and tablet

## Tech Stack

- React 18
- Vite (because life is too short for slow builds)
- TypeScript (strict mode, unlike your partner's deadlines)
- File System Access API (Chrome/Edge only)

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production (optimistic, aren't we?)
npm run build
```

## Usage

1. Open in Chrome or Edge
2. Click "Select Project Folder"
3. Point to your project with `/locales` folder
4. Watch the sad truth unfold
5. Edit missing translations yourself
6. Export and ship it

## Supported Locale Paths

TransLater automatically finds locale files in:
- `/locales`
- `/locale`
- `/i18n`
- `/public/locales`
- `/src/locales`
- `/src/i18n`

## Project Structure

```
src/
├── components/     # React components
├── hooks/          # Custom hooks (useFileSystem)
├── utils/          # i18n parsing & diff utilities
├── types/          # TypeScript definitions
└── locales/        # Ironic, isn't it?
```

## Browser Support

- Chrome 86+
- Edge 86+
- Opera 72+
- Firefox/Safari: Not supported (blame them, not us)

## Contributing

PRs welcome! Unlike some people's translation contributions.

## License

MIT - Free as the excuses you'll hear about why translations aren't done yet.

---

*Made with love from [SukerokuLabs](https://www.sukerokulabs.com/) Japan*

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-ffdd00?style=flat&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/sukerokulabs)
