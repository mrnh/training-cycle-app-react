import { applyIcon } from './appIcon'
import { readChoice, readColor, writeItem } from './deviceStorage'

/*
 * Light or dark look and accent color. Auto follows the device, or it is set by hand. The choice is
 * kept on this device only (deviceStorage.js). The page always carries the resolved theme as
 * <html data-theme="light|dark">; the dark colors are under `:root[data-theme='dark']` in
 * index.css. index.html applies it before the first paint (same logic as `resolve` below), so
 * there is no flash of the wrong theme.
 */
export const THEMES = [
  { id: 'auto' },
  { id: 'light' },
  { id: 'dark' },
]
// Accent colors; the colors themselves are in index.css. The first is the default. The sixth
// choice, 'custom', is any color the user picks.
export const ACCENTS = [
  { id: 'teal' },
  { id: 'blue' },
  { id: 'purple' },
  { id: 'pink' },
  { id: 'graphite' },
]
const THEME_KEY = 'theme'
const ACCENT_KEY = 'accent' // a preset id, or 'custom'
const CUSTOM_KEY = 'accent-custom' // the picked color as #rrggbb
const COLORS = { light: '#f4f4f8', dark: '#121217' } // browser bar color = page background
const systemDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches
const resolve = (theme) => (theme === 'dark' || (theme === 'auto' && systemDark()) ? 'dark' : 'light')

export const getTheme = () => readChoice(THEME_KEY, THEMES.map((x) => x.id), 'auto')
/** The color picked for the custom accent as #rrggbb, or null if none was picked yet. */
export const getCustomAccent = () => readColor(CUSTOM_KEY)
/** A preset id, or 'custom' (only once a color was picked). */
export function getAccent() {
  const accent = readChoice(ACCENT_KEY, [...ACCENTS.map((x) => x.id), 'custom'], ACCENTS[0].id)
  return accent === 'custom' && !getCustomAccent() ? ACCENTS[0].id : accent
}

function apply(theme) {
  const resolved = resolve(theme)
  const root = document.documentElement
  root.dataset.theme = resolved
  root.dataset.accent = getAccent()
  // The picked color; index.css derives a readable accent from it for each theme
  const custom = getCustomAccent()
  if (custom) root.style.setProperty('--custom', custom)
  else root.style.removeProperty('--custom')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[resolved])
}

/** Apply the saved theme and follow the device while it is Auto. Call once at startup. */
export function startTheme() {
  apply(getTheme())
  applyIcon()
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => apply(getTheme()))
}

export function setTheme(theme) {
  writeItem(THEME_KEY, theme === 'auto' ? null : theme)
  apply(theme)
}

export function setAccent(accent) {
  writeItem(ACCENT_KEY, accent === ACCENTS[0].id ? null : accent)
  apply(getTheme())
}

/** Use a color picked by the user as the accent (it becomes the selected accent). */
export function setCustomAccent(hex) {
  writeItem(CUSTOM_KEY, hex.toLowerCase())
  writeItem(ACCENT_KEY, 'custom')
  apply(getTheme())
}
