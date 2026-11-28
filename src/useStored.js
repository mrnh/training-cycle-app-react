import { useState } from 'react'

/**
 * A setting kept outside the app data (theme.js, per device) mirrored into React state: [value,
 * change, setValue]. `change(v)` stores v and shows it; `setValue(v)` only shows it, for when
 * something else already stored it.
 */
export function useStored(read, write) {
  const [value, setValue] = useState(read)
  const change = (v) => {
    write(v)
    setValue(v)
  }
  return [value, change, setValue]
}
