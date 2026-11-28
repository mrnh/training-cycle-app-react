import { beforeEach } from 'vitest'
import { setDateFormat, setRounding, setRoundingMode, setUnit } from '../src/format'

// The app keeps its display settings in module state; every test starts from the defaults.
beforeEach(() => {
  setUnit('kg')
  setDateFormat('dmy')
  setRounding(1)
  setRoundingMode('up')
})
