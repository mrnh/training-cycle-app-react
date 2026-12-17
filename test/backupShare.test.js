import { describe, expect, it, vi } from 'vitest'
import { shareBackup } from '../src/backup'

const file = { name: 'x.json' }

describe('shareBackup', () => {
  it('shares the file through the share sheet when the device can', async () => {
    const nav = { canShare: vi.fn(() => true), share: vi.fn(async () => {}) }
    expect(await shareBackup(file, nav)).toBe('shared')
    expect(nav.share).toHaveBeenCalledWith({ files: [file] })
  })
  it('reports a dismissed share sheet as cancelled, not as an error', async () => {
    const nav = { canShare: () => true, share: async () => { throw new DOMException('x', 'AbortError') } }
    expect(await shareBackup(file, nav)).toBe('cancelled')
  })
  it('falls back to a download when sharing files is not supported', async () => {
    expect(await shareBackup(file, {})).toBe('download')
    expect(await shareBackup(file, { canShare: () => false, share: vi.fn() })).toBe('download')
  })
  it('falls back to a download when sharing fails for another reason', async () => {
    const nav = { canShare: () => true, share: async () => { throw new DOMException('x', 'NotAllowedError') } }
    expect(await shareBackup(file, nav)).toBe('download')
  })
})
