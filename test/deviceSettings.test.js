import { beforeEach, describe, expect, it } from 'vitest'
import { hasAny, readChoice, readColor, readItem, writeItem } from '../src/deviceStorage'
import { ICONS, getAppIcon, getIconColor, getIconSymbol, getIconSymbolColor, isIconCustomised, iconQuery, adoptIconQuery, setAppIcon, setIconColor, setIconSymbol, setIconSymbolColor, symbolColorFor } from '../src/appIcon'
import { ACCENTS, getAccent, getCustomAccent, getTheme, setAccent, setCustomAccent, setTheme } from '../src/theme'
import { SYMBOLS } from '../src/iconSymbols'

// A stand-in for the browser: localStorage, and the few page elements the settings touch
const storage = new Map()
const root = { dataset: {}, style: { props: {}, setProperty(k, v) { this.props[k] = v }, removeProperty(k) { delete this.props[k] } } }
globalThis.localStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => void storage.set(k, String(v)),
  removeItem: (k) => void storage.delete(k),
}
globalThis.window = {}
globalThis.document = { documentElement: root, querySelector: () => null, createElement: () => ({}) }

beforeEach(() => {
  storage.clear()
  root.dataset = {}
  root.style.props = {}
})

describe('settings kept on this device', () => {
  it('reads what was written and removes on null', () => {
    writeItem('k', 'v')
    expect(readItem('k')).toBe('v')
    writeItem('k', null)
    expect(readItem('k')).toBeNull()
  })
  it('only accepts known choices and well-formed colors', () => {
    writeItem('c', 'blue')
    expect(readChoice('c', ['blue', 'red'], 'red')).toBe('blue')
    writeItem('c', 'green')
    expect(readChoice('c', ['blue', 'red'], 'red')).toBe('red')
    writeItem('col', '#AABBCC')
    expect(readColor('col')).toBe('#aabbcc')
    writeItem('col', 'red')
    expect(readColor('col')).toBeNull()
    expect(readColor('col', '#000000')).toBe('#000000')
    expect(hasAny(['x', 'col'])).toBe(true)
    expect(hasAny(['x', 'y'])).toBe(false)
  })
  it('works with the defaults when storage is blocked', () => {
    const real = globalThis.localStorage
    const blocked = () => { throw new Error('blocked') }
    globalThis.localStorage = { getItem: blocked, setItem: blocked, removeItem: blocked }
    expect(readItem('k')).toBeNull()
    expect(() => writeItem('k', 'v')).not.toThrow()
    expect(getTheme()).toBe('auto')
    expect(getAccent()).toBe('teal')
    expect(getAppIcon()).toBe('light')
    expect(isIconCustomised()).toBe(false)
    globalThis.localStorage = real
  })
})

describe('color mode and accent', () => {
  it('starts on Auto and teal', () => {
    expect(getTheme()).toBe('auto')
    expect(getAccent()).toBe('teal')
    expect(ACCENTS[0].id).toBe('teal')
  })
  it('stores the mode, except Auto which is the default', () => {
    setTheme('dark')
    expect(getTheme()).toBe('dark')
    expect(root.dataset.theme).toBe('dark')
    setTheme('light')
    expect(root.dataset.theme).toBe('light')
    setTheme('auto')
    expect(readItem('theme')).toBeNull()
    expect(root.dataset.theme).toBe('light') // no device preference in this test
  })
  it('stores an accent, except the default', () => {
    setAccent('blue')
    expect(getAccent()).toBe('blue')
    expect(root.dataset.accent).toBe('blue')
    setAccent('teal')
    expect(readItem('accent')).toBeNull()
    expect(getAccent()).toBe('teal')
  })
  it('ignores unknown stored accents', () => {
    writeItem('accent', 'neon')
    expect(getAccent()).toBe('teal')
  })
  it('a custom accent selects itself and is applied as --custom', () => {
    setCustomAccent('#112233')
    expect(getAccent()).toBe('custom')
    expect(getCustomAccent()).toBe('#112233')
    expect(root.style.props['--custom']).toBe('#112233')
    setAccent('pink')
    expect(getAccent()).toBe('pink')
    expect(root.style.props['--custom']).toBe('#112233') // kept for when it is picked again
  })
  it('"custom" without a picked color falls back to the default', () => {
    writeItem('accent', 'custom')
    expect(getAccent()).toBe('teal')
  })
})

describe('app icon', () => {
  it('is light until chosen', () => {
    expect(getAppIcon()).toBe('light')
    expect(ICONS.map((i) => i.id)).toEqual(['light', 'dark', 'custom'])
    expect(isIconCustomised()).toBe(false)
  })
  it('stores dark and custom, but not the default', () => {
    setAppIcon('dark')
    expect(getAppIcon()).toBe('dark')
    setAppIcon('light')
    expect(readItem('app-icon')).toBeNull()
  })
  it('picking a part of the custom icon selects the custom icon', () => {
    setIconColor('#ABCDEF')
    expect(getAppIcon()).toBe('custom')
    expect(getIconColor()).toBe('#abcdef')
    setAppIcon('light')
    setIconSymbol(SYMBOLS[2].id)
    expect(getAppIcon()).toBe('custom')
    expect(getIconSymbol()).toBe(SYMBOLS[2].id)
    setAppIcon('light')
    setIconSymbolColor('#FF0000')
    expect(getAppIcon()).toBe('custom')
    expect(getIconSymbolColor()).toBe('#ff0000')
    expect(isIconCustomised()).toBe(true)
  })
  it('falls back to the first symbol and the default color for unknown values', () => {
    writeItem('app-icon-symbol', 'nonsense')
    expect(getIconSymbol()).toBe(SYMBOLS[0].id)
    writeItem('app-icon-color', 'nope')
    expect(getIconColor()).toBe('#0b7285')
  })
  it('picks black or white for the symbol by contrast, unless a color is picked', () => {
    expect(symbolColorFor('#ffffff', null)).toBe('#000000')
    expect(symbolColorFor('#000000', null)).toBe('#ffffff')
    expect(symbolColorFor('#0b7285', null)).toBe('#ffffff')
    expect(symbolColorFor('#ffffff', '#ff0000')).toBe('#ff0000')
  })
})

describe('icon handed over in a link', () => {
  it('round-trips a custom icon', () => {
    setIconColor('#112233')
    setIconSymbol(SYMBOLS[1].id)
    setIconSymbolColor('#ffeedd')
    const q = iconQuery()
    storage.clear()
    expect(adoptIconQuery('?' + q)).toBe(true)
    expect([getAppIcon(), getIconColor(), getIconSymbol(), getIconSymbolColor()]).toEqual(['custom', '#112233', SYMBOLS[1].id, '#ffeedd'])
  })
  it('hands over the dark icon and ignores bad input', () => {
    setAppIcon('dark')
    expect(iconQuery()).toBe('icon=dark')
    storage.clear()
    expect(adoptIconQuery('?icon=dark')).toBe(true)
    expect(getAppIcon()).toBe('dark')
    expect(adoptIconQuery('?icon=evil')).toBe(false)
    expect(adoptIconQuery('')).toBe(false)
    adoptIconQuery('?icon=custom&icon-color=zzz&icon-symbol=nope')
    expect([getIconColor(), getIconSymbol()]).toEqual(['#0b7285', SYMBOLS[0].id])
  })
})
