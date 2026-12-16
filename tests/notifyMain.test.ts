import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const win = {
  focused: false,
  minimized: true,
  isDestroyed: () => false,
  isFocused: () => win.focused,
  isMinimized: () => win.minimized,
  restore: vi.fn(),
  show: vi.fn(),
  focus: vi.fn(),
  webContents: { send: vi.fn() }
}
const shown: { options: { title: string; body: string }; handlers: Record<string, () => void> }[] = []
vi.mock('electron', () => ({
  BrowserWindow: { getAllWindows: () => [win] },
  Notification: class {
    static isSupported = () => true
    handlers: Record<string, () => void> = {}
    constructor(public options: { title: string; body: string }) {}
    on(event: string, cb: () => void) {
      this.handlers[event] = cb
      return this
    }
    show() {
      shown.push(this)
    }
  }
}))

const { showNotice } = await import('../src/main/notifications')
const { IPC_NOTICE_CLICK } = await import('../src/shared/api')
const notice = { title: 'Heroina', body: 'Push finished', target: { repo: 'D:/r', kind: 'repo' as const } }

beforeEach(() => {
  shown.length = 0
  win.focused = false
  win.minimized = true
  vi.clearAllMocks()
})
afterEach(() => {
  delete process.env.LEVIATHAN_BACKGROUND_WINDOW
})

describe('desktop notifications', () => {
  it('shows nothing while a Leviathan window is focused', () => {
    win.focused = true
    expect(showNotice(notice)).toBe(false)
    expect(shown).toEqual([])
  })

  it('shows it otherwise, cut to 250 characters', () => {
    expect(showNotice({ ...notice, body: 'x'.repeat(400) })).toBe(true)
    expect(shown[0].options.title).toBe('Heroina')
    expect(shown[0].options.body).toHaveLength(250)
  })

  it('a click brings the window to the front and says where to go', () => {
    showNotice(notice)
    shown[0].handlers.click()
    expect(win.restore).toHaveBeenCalled()
    expect(win.show).toHaveBeenCalled()
    expect(win.focus).toHaveBeenCalled()
    expect(win.webContents.send).toHaveBeenCalledWith(IPC_NOTICE_CLICK, notice.target)
  })

  it('only records it while the window runs in the background for the tests', () => {
    process.env.LEVIATHAN_BACKGROUND_WINDOW = '1'
    expect(showNotice(notice)).toBe(true)
    expect(shown).toEqual([])
    expect((globalThis as { leviathanNotices?: unknown[] }).leviathanNotices).toEqual([notice])
  })
})
