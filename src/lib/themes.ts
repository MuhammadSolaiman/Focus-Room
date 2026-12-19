import type { ThemeId } from './types'

export interface RoomTheme {
  id: ThemeId
  season: string
  name: string
  room: string
  tagline: string
  description: string
  swatch: string
  dark: boolean
}

export const THEMES: RoomTheme[] = [
  {
    id: 'cozy',
    season: 'Autumn',
    name: 'Autumn',
    room: 'The Ember Room',
    tagline: 'Amber light. Warm tea. Steady work.',
    description: 'Low amber light, warm wood and slow dust in the air.',
    swatch: 'linear-gradient(140deg, #f4c48a 0%, #b06a3c 55%, #3a2114 100%)',
    dark: true,
  },
  {
    id: 'rainy',
    season: 'Monsoon',
    name: 'Monsoon',
    room: 'The Rain Window',
    tagline: 'Rain on the glass. A clear mind.',
    description: 'A blue monsoon night, city lights and rain on the window.',
    swatch: 'linear-gradient(140deg, #bfe3f5 0%, #5f97b8 55%, #152832 100%)',
    dark: true,
  },
  {
    id: 'forest',
    season: 'Summer',
    name: 'Summer',
    room: 'The Firefly Grove',
    tagline: 'Green quiet. Firefly light.',
    description: 'A deep green grove at dusk, with mist and drifting fireflies.',
    swatch: 'linear-gradient(140deg, #d3e8ba 0%, #6f9c6a 55%, #14251b 100%)',
    dark: true,
  },
  {
    id: 'minimal',
    season: 'Winter',
    name: 'Winter',
    room: 'The Paper Room',
    tagline: 'Pale light. Only the work.',
    description: 'Warm paper, fine lines and one quiet ring of rust.',
    swatch: 'linear-gradient(140deg, #fffdf8 0%, #e6dfd2 55%, #a8543a 100%)',
    dark: false,
  },
  {
    id: 'sky',
    season: 'Spring',
    name: 'Spring',
    room: 'The Blue Room',
    tagline: 'Clear sky. Calm blue focus.',
    description: 'Soft white paper, quiet blue lines and a bright blue accent.',
    swatch: 'linear-gradient(140deg, #e3eeff 0%, #7eaaf5 55%, #2f6fed 100%)',
    dark: false,
  },
]

export function themeById(id: ThemeId): RoomTheme {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0]
}
