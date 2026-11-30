import { useState } from 'react'
import Segmented from '../../components/Segmented'
import ScreenHeader from '../../components/ScreenHeader'
import { SYMBOLS } from '../../iconSymbols'
import { update } from '../../store'
import { useStored } from '../../useStored'
import { ICONS, customIconUrl, isIconCustomised, placeholderIconUrl, getAppIcon, iconQuery, getIconColor, getIconSymbol, getIconSymbolColor, setIconSymbolColor, symbolColorFor, setAppIcon, setIconColor, setIconSymbol } from '../../appIcon'
import { ACCENTS, THEMES, getAccent, getCustomAccent, getTheme, setAccent, setCustomAccent, setTheme } from '../../theme'
import { t } from '../../i18n'

const PAGE = 'mrnh.github.io/training-cycle-app-react/'
// An installed iPhone app keeps every link inside its scope in the app itself. The x-safari-https
// scheme makes iOS open Safari instead; everywhere else a normal link works.
const appPageUrl = () => (typeof navigator !== 'undefined' && navigator.standalone ? 'x-safari-https://' : 'https://') + PAGE + '?' + iconQuery()

/** Settings → Appearance & behavior: mode, accent color, keep screen on, and the app icon. */
export default function Appearance({ state, onBack }) {
  const [theme, changeTheme] = useStored(getTheme, setTheme)
  return (
    <div className="screen">
      <ScreenHeader title={t('settings.appearance')} backLabel={t('settings.back')} onBack={onBack} />
      <section className="card">
        <div className="pref">
          <div className="row unit-row">
            <h3>{t('settings.mode')}</h3>
            <Segmented label={t('settings.mode')} options={THEMES.map((x) => ({ id: x.id, label: t(`settings.theme.${x.id}`) }))} value={theme} onChange={changeTheme} />
          </div>
          <p className="muted small">{t('settings.modeHint')}</p>
        </div>
        <AccentPicker />
        {'wakeLock' in navigator && (
          <div className="pref">
            <div className="row unit-row">
              <h3>{t('settings.keepScreen')}</h3>
              <Segmented
                label={t('settings.keepScreenAria')}
                options={[
                  { id: false, label: t('settings.off') },
                  { id: true, label: t('settings.on') },
                ]}
                value={state.keepAwake !== false}
                onChange={(on) => update((d) => void (d.keepAwake = on))}
              />
            </div>
            <p className="muted small">{t('settings.keepScreenHint')}</p>
          </div>
        )}
      </section>
      <section className="card">
        <AppIconPicker />
      </section>
    </div>
  )
}

/** The accent colors, and the picker for a color of one's own. */
function AccentPicker() {
  const [accent, changeAccent, setAccentState] = useStored(getAccent, setAccent)
  const [custom, setCustomState] = useState(getCustomAccent) // the picked colour, or null
  const pickCustom = (hex) => {
    setCustomAccent(hex)
    setCustomState(hex)
    setAccentState('custom')
  }
  return (
    <div className="pref">
      <h3>{t('settings.accentColor')}</h3>
      <div className="swatches" role="radiogroup" aria-label={t('settings.accentColor')}>
        {ACCENTS.map((x) => (
          <button
            key={x.id}
            className="swatch"
            role="radio"
            aria-checked={accent === x.id}
            aria-label={t(`settings.accent.${x.id}`)}
            data-accent={x.id}
            onClick={() => changeAccent(x.id)}
          />
        ))}
        {/* Tapping opens the system colour picker; the colour applies while picking */}
        <label className="swatch" data-accent="custom" style={custom ? { '--custom': custom } : undefined} data-checked={accent === 'custom'} data-picked={custom ? '' : undefined}>
          <input
            type="color"
            aria-label={accent === 'custom' ? t('settings.customColorSelected') : t('settings.customColor')}
            value={custom ?? '#0b7285'}
            onClick={() => custom && changeAccent('custom')}
            onChange={(e) => pickCustom(e.target.value)}
          />
        </label>
      </div>
      <p className="muted small">
        {accent === 'custom'
          ? t('settings.accentCustomHint')
          : t('settings.accentHint', { name: t(`settings.accent.${accent}`) })}
      </p>
    </div>
  )
}

/** The app icon: light, dark, or a custom one (background color, symbol, symbol color). */
function AppIconPicker() {
  const [appIcon, changeAppIcon, setAppIconState] = useStored(getAppIcon, setAppIcon)
  const [customised, setCustomised] = useState(isIconCustomised) // anything of the custom icon picked yet
  const [iconColor, , setIconColorState] = useStored(getIconColor, setIconColor)
  const [iconSymbol, , setIconSymbolState] = useStored(getIconSymbol, setIconSymbol)
  const [symbolColor, , setSymbolColorState] = useStored(getIconSymbolColor, setIconSymbolColor) // picked colour, or null = by contrast
  // Picking any part of the custom icon selects the custom icon (theme.js stores that too)
  const pick = (store, show) => (value) => {
    store(value)
    show(value)
    setCustomised(true)
    setAppIconState('custom')
  }
  const pickIconSymbol = pick(setIconSymbol, setIconSymbolState)
  const pickSymbolColor = pick(setIconSymbolColor, setSymbolColorState)
  const pickIconColor = pick(setIconColor, setIconColorState)

  return (
    <div className="pref">
      <h3>{t('settings.appIcon')}</h3>
      <div className="icon-choices" role="radiogroup" aria-label={t('settings.appIcon')}>
        {ICONS.map((x) => (
          <button key={x.id} className="icon-choice" role="radio" aria-checked={appIcon === x.id} onClick={() => changeAppIcon(x.id)}>
            <img
              src={(x.id === 'custom' && (customised ? customIconUrl(iconColor, iconSymbol, 128, symbolColor) : placeholderIconUrl(128))) || `${import.meta.env.BASE_URL}${x.id === 'dark' ? 'icon-dark.svg' : 'icon.svg'}`}
              alt=""
              width="64"
              height="64"
            />
            <span>{t(`settings.icon.${x.id}`)}</span>
          </button>
        ))}
      </div>
      {appIcon === 'custom' && (
        <div className="icon-custom">
          <div className="row unit-row">
            <h3>{t('settings.backgroundColor')}</h3>
            <label className="color-dot" style={{ '--dot': iconColor }}>
              <input type="color" aria-label={t('settings.iconColorAria')} value={iconColor} onChange={(e) => pickIconColor(e.target.value)} />
            </label>
          </div>
          <h3>{t('settings.symbolHeading')}</h3>
          <div className="symbol-grid" role="radiogroup" aria-label={t('settings.symbolGroup')}>
            {SYMBOLS.map((x) => (
              <button
                key={x.id}
                className="symbol-choice"
                role="radio"
                aria-checked={iconSymbol === x.id}
                aria-label={t(`settings.symbol.${x.id}`)}
                onClick={() => pickIconSymbol(x.id)}
              >
                <svg viewBox="0 0 512 512" width="28" height="28" aria-hidden="true" fill="currentColor">
                  <path d={x.d} fillRule={x.evenodd ? 'evenodd' : 'nonzero'} />
                </svg>
              </button>
            ))}
          </div>
          <div className="row unit-row">
            <h3>{t('settings.symbolColor')}</h3>
            <label className="color-dot" style={{ '--dot': symbolColorFor(iconColor, symbolColor) }}>
              <input
                type="color"
                aria-label={t('settings.symbolColor')}
                value={symbolColorFor(iconColor, symbolColor)}
                onChange={(e) => pickSymbolColor(e.target.value)}
              />
            </label>
          </div>
        </div>
      )}
      <p className="muted small">
        {t('settings.iconHintBefore')}
        <a href={appPageUrl()} target="_blank" rel="noreferrer">{t('settings.iconHintLink')}</a>
        {t('settings.iconHintAfter')}
      </p>
    </div>
  )
}
