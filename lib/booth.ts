export const HUES = {
  purple:  { a: '#a855f7', a2: '#c084fc', glow: '168,85,247' },
  cyan:    { a: '#22d3ee', a2: '#67e8f9', glow: '34,211,238' },
  magenta: { a: '#e879f9', a2: '#f0abfc', glow: '232,121,249' },
  green:   { a: '#4ade80', a2: '#86efac', glow: '74,222,128' },
  amber:   { a: '#fbbf24', a2: '#fcd34d', glow: '251,191,36' },
  rose:    { a: '#fb7185', a2: '#fda4af', glow: '251,113,133' },
} as const

export type HueName = keyof typeof HUES

const HUE_KEYS = Object.keys(HUES) as HueName[]

/** Deterministically pick a hue from a room slug */
export function slugHue(slug: string): HueName {
  const n = slug.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return HUE_KEYS[n % HUE_KEYS.length]
}

/** Return rgba(...) with given alpha from a hex color (falls back to purple for CSS vars) */
export function hexA(hex: string, alpha: number): string {
  if (!hex || hex.startsWith('var')) return `rgba(168,85,247,${alpha})`
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

/** User-color palette (cycles for monograms) */
export const USER_COLORS = [
  '#a855f7', '#22d3ee', '#e879f9', '#4ade80',
  '#fb7185', '#fbbf24', '#67e8f9', '#c084fc',
  '#f0abfc', '#86efac', '#fda4af', '#fcd34d',
]

export function userColor(username: string): string {
  const n = username.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return USER_COLORS[n % USER_COLORS.length]
}
