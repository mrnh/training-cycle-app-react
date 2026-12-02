import { useEffect, useRef } from 'react'

/**
 * A modal dialog with a form inside, used by every dialog in the app. Escape and a tap on the
 * backdrop call `onClose` (nothing is saved); submitting the form calls `onSubmit`, which saves
 * and closes itself. `focusInput` puts the cursor in the first field so the keyboard opens; otherwise the dialog
 * itself holds the focus, so nothing (a dropdown, a button) is activated on opening.
 */
export default function Sheet({ onClose, onSubmit, focusInput = false, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const d = ref.current
    d.showModal()
    // showModal() focuses the first control, which on iOS would open a dropdown's picker by itself
    if (focusInput) d.querySelector('input')?.focus()
    else d.focus()
    return () => d.open && d.close()
  }, [focusInput])

  return (
    <dialog ref={ref} className="sheet" tabIndex={-1} onCancel={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
      >
        {children}
      </form>
    </dialog>
  )
}
