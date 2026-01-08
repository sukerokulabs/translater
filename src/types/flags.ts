// Flag types for marking translations that need attention

export type FlagType = 'needs-review' | 'bad-translation' | 'approved'

export interface Flag {
  type: FlagType
  comment?: string
  timestamp: number
}

// Map of translation keys to their flags
export interface FlaggedKeys {
  [key: string]: Flag
}

// Flag metadata for UI display
export interface FlagConfig {
  type: FlagType
  label: string
  icon: string
  color: string
  description: string
}

export const FLAG_CONFIGS: FlagConfig[] = [
  {
    type: 'needs-review',
    label: 'Needs Review',
    icon: '!',
    color: 'var(--accent-amber)',
    description: 'Translation needs attention'
  },
  {
    type: 'bad-translation',
    label: 'Bad Translation',
    icon: '×',
    color: 'var(--accent-coral)',
    description: 'Poor quality or machine translation'
  },
  {
    type: 'approved',
    label: 'Approved',
    icon: '✓',
    color: 'var(--accent-teal)',
    description: 'Reviewed and confirmed correct'
  }
]

export function getFlagConfig(type: FlagType): FlagConfig {
  return FLAG_CONFIGS.find(c => c.type === type) || FLAG_CONFIGS[0]
}
