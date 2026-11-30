import { SYMBOLS } from './iconSymbols'
import { hasAny, readChoice, readColor, readItem, writeItem } from './deviceStorage'

/*
 * The app icon: the home-screen icon is fixed when the app is installed, so the choice only changes
 * what the browser offers for the next install (apple-touch-icon for iOS, a second manifest for
 * Android). 'custom' is the symbol the user picks on a color they pick, drawn here as a PNG and
 * handed to iOS as a data URL; Android installs keep the light icon, since its icons come from the
 * manifest file. Kept on this device only (deviceStorage.js).
 */
export const ICONS = [
  { id: 'light' },
  { id: 'dark' },
  { id: 'custom' },
]
const ICON_KEY = 'app-icon'
const ICON_COLOR_KEY = 'app-icon-color' // background of the custom icon as #rrggbb
const ICON_SYMBOL_KEY = 'app-icon-symbol'
const SYMBOL_COLOR_KEY = 'app-icon-symbol-color' // symbol colour of the custom icon; none = black or white by contrast
export const DEFAULT_ICON_COLOR = '#0b7285' // teal, like the default accent
const symbolById = (id) => SYMBOLS.find((x) => x.id === id) ?? SYMBOLS[0]

export const getAppIcon = () => readChoice(ICON_KEY, ICONS.map((x) => x.id), 'light')
export const getIconColor = () => readColor(ICON_COLOR_KEY, DEFAULT_ICON_COLOR)
export const getIconSymbol = () => symbolById(readItem(ICON_SYMBOL_KEY)).id
/** The symbol colour picked for the custom icon as #rrggbb, or null while it follows the background. */
export const getIconSymbolColor = () => readColor(SYMBOL_COLOR_KEY)

/** Whether anything of the custom icon was picked yet; until then the Custom tile shows an invitation to design one. */
export const isIconCustomised = () => hasAny([ICON_COLOR_KEY, ICON_SYMBOL_KEY, SYMBOL_COLOR_KEY])

/** The symbol colour in effect: the picked one, or black or white, whichever reads better on the background. */
export function symbolColorFor(background, picked = getIconSymbolColor()) {
  if (picked) return picked
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(background.slice(i, i + 2), 16))
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#000000' : '#ffffff'
}

/** Choose light, dark or custom. */
export function setAppIcon(icon) {
  writeItem(ICON_KEY, icon === 'light' ? null : icon)
  applyIcon()
}

// Picking any part of the custom icon also selects the custom icon
function pickForCustom(key, value) {
  writeItem(key, value)
  writeItem(ICON_KEY, 'custom')
  applyIcon()
}
/** Symbol of the custom icon. */
export const setIconSymbol = (id) => pickForCustom(ICON_SYMBOL_KEY, id)
/** Background colour of the custom icon. */
export const setIconColor = (hex) => pickForCustom(ICON_COLOR_KEY, hex.toLowerCase())
/** Symbol colour of the custom icon. */
export const setIconSymbolColor = (hex) => pickForCustom(SYMBOL_COLOR_KEY, hex.toLowerCase())

/** The initial look of the Custom tile: diagonal rainbow stripes with a semi-transparent plus (PNG data URL). */
export function placeholderIconUrl(size) {
  const g = document.createElement('canvas').getContext?.('2d')
  if (!g) return null
  g.canvas.width = g.canvas.height = size
  const bands = 7
  const w = (size * 1.5) / bands
  g.translate(size / 2, size / 2)
  g.rotate(-Math.PI / 4)
  for (let i = 0; i < bands; i++) {
    g.fillStyle = `hsl(${Math.round((i * 360) / bands)} 60% 66%)`
    g.fillRect(-size * 0.75 + i * w, -size, w + 1, size * 2)
  }
  g.rotate(Math.PI / 4)
  g.fillStyle = 'rgb(255 255 255 / 0.75)'
  const k = size / 512
  for (const [x, y, bw, bh] of [[146, 234, 220, 44], [234, 146, 44, 220]]) {
    g.beginPath()
    if (g.roundRect) g.roundRect((x - 256) * k, (y - 256) * k, bw * k, bh * k, 12 * k)
    else g.rect((x - 256) * k, (y - 256) * k, bw * k, bh * k)
    g.fill()
  }
  return g.canvas.toDataURL('image/png')
}

/** The custom icon as a PNG data URL (null where canvas is unavailable): the symbol on a full-bleed colour. */
export function customIconUrl(color, symbol, size, symbolColor = getIconSymbolColor()) {
  const g = document.createElement('canvas').getContext?.('2d')
  if (!g) return null
  g.canvas.width = g.canvas.height = size
  g.fillStyle = color
  g.fillRect(0, 0, size, size)
  g.fillStyle = symbolColorFor(color, symbolColor)
  g.scale(size / 512, size / 512)
  const sym = symbolById(symbol)
  g.fill(new Path2D(sym.d), sym.evenodd ? 'evenodd' : 'nonzero')
  return g.canvas.toDataURL('image/png')
}

const HEX = /^[0-9a-f]{6}$/i

/**
 * The chosen icon as a URL query (no leading ?). An installed iPhone app and Safari keep separate
 * storage, so the icon is handed over in the link that opens the app page in Safari.
 */
export function iconQuery() {
  const icon = getAppIcon()
  const q = new URLSearchParams({ icon })
  if (icon === 'custom') {
    q.set('icon-color', getIconColor().slice(1))
    q.set('icon-symbol', getIconSymbol())
    const picked = getIconSymbolColor()
    if (picked) q.set('icon-symbol-color', picked.slice(1))
  }
  return q.toString()
}

/** Take over an icon handed in by iconQuery() (anything invalid is ignored). Returns whether there was one. */
export function adoptIconQuery(search) {
  const q = new URLSearchParams(search)
  const icon = q.get('icon')
  if (!ICONS.some((x) => x.id === icon)) return false
  const hex = (name) => (HEX.test(q.get(name)) ? `#${q.get(name).toLowerCase()}` : null)
  writeItem(ICON_KEY, icon === 'light' ? null : icon)
  if (icon === 'custom') {
    const symbol = q.get('icon-symbol')
    writeItem(ICON_COLOR_KEY, hex('icon-color'))
    writeItem(ICON_SYMBOL_KEY, SYMBOLS.some((x) => x.id === symbol) ? symbol : null)
    writeItem(SYMBOL_COLOR_KEY, hex('icon-symbol-color'))
  }
  return true
}

/** Point the page's icon links (iOS home screen, favicon, manifest) at the chosen icon. */
export function applyIcon() {
  // Custom before anything is picked has no icon of its own yet: the light one stays
  const icon = getAppIcon() === 'custom' && !isIconCustomised() ? 'light' : getAppIcon()
  const suffix = icon === 'dark' ? '-dark' : ''
  // The page's own hrefs are remembered, since a custom icon replaces them with a data URL
  const set = (rel, file, custom, type) => {
    const el = document.querySelector(`link[rel="${rel}"]`)
    if (!el) return
    el.dataset.base ??= el.getAttribute('href')
    const href = custom ?? el.dataset.base.replace(/[^/]*$/, file)
    el.setAttribute('href', href)
    if (type) el.setAttribute('type', custom ? 'image/png' : type)
  }
  const png = icon === 'custom' ? customIconUrl(getIconColor(), getIconSymbol(), 180) : null
  set('apple-touch-icon', `apple-touch-icon${suffix}.png`, png)
  set('manifest', `manifest${suffix}.webmanifest`)
  set('icon', `favicon${suffix}.svg`, png, 'image/svg+xml')
}
