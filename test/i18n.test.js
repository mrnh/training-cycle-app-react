import { afterEach, describe, expect, it, vi } from 'vitest'
import { getLanguage, setLanguage, t } from '../src/i18n'

// setLanguage also sets <html lang>
globalThis.document = { documentElement: {} }

afterEach(() => setLanguage(undefined))

describe('texts', () => {
  it('starts in American English and falls back to it for unknown languages', () => {
    expect(getLanguage()).toBe('en-US')
    setLanguage('fr')
    expect(getLanguage()).toBe('en-US')
    setLanguage('en') // the old name of American English
    expect(getLanguage()).toBe('en-US')
  })
  it('fills in variables', () => {
    expect(t('format.sessionName', { week: 2, session: 3 })).toBe('Session 2.3')
  })
  it('leaves an unknown variable as it is', () => {
    expect(t('format.sessionName', { week: 2 })).toBe('Session 2.{session}')
  })
  it('picks plural forms by count, in the current language', () => {
    expect(t('program.lifts', { count: 1 })).toBe('1 main lift')
    expect(t('program.lifts', { count: 3 })).toBe('3 main lifts')
    setLanguage('de')
    expect(t('program.lifts', { count: 3 })).toContain('3')
  })
  it('switches language, and British English only overrides what differs', () => {
    expect(t('settings.accentColor')).toBe('Accent color')
    setLanguage('en-GB')
    expect(t('settings.accentColor')).toBe('Accent colour')
    expect(t('common.cancel')).toBe('Cancel') // not overridden: American text
    setLanguage('de')
    expect(t('settings.accentColor')).toBe('Akzentfarbe')
  })
  it('shows the key and warns when a text is missing everywhere', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(t('no.such.text')).toBe('no.such.text')
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })
})
