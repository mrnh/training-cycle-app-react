import { createContext } from 'react'

/**
 * Where the rest timer of the current exercise shows its countdown: the left of the bar at the
 * bottom of the screen (CurrentSetBar), an element given by SetsCard. null = in the card itself.
 */
export const TimerSlot = createContext(null)
