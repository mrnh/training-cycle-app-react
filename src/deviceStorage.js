/*
 * Settings kept on this device only (localStorage), not in the app data, so a backup doesn't
 * carry them to another device: color mode, accent, app icon, History sort order. Storage can be
 * blocked (private windows, cleared site data): reads then give the fallback and writes do
 * nothing, so the app still works with its defaults.
 */
const HEX = /^#[0-9a-f]{6}$/i

/** The stored text, or null when there is none (or storage is blocked). */
export function readItem(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Store text; null removes the entry. */
export function writeItem(key, value) {
  try {
    if (value == null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Storage blocked: the setting applies until the app is closed
  }
}

/** The stored text when it is one of `choices`, else the fallback. */
export function readChoice(key, choices, fallback) {
  const value = readItem(key)
  return choices.includes(value) ? value : fallback
}

/** The stored color as lower-case #rrggbb, else the fallback. */
export function readColor(key, fallback = null) {
  const value = readItem(key)
  return HEX.test(value) ? value.toLowerCase() : fallback
}

/** Whether any of the keys has a stored value. */
export const hasAny = (keys) => keys.some((key) => readItem(key) !== null)
