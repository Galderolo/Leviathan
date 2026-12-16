import { BrowserWindow, Notification } from 'electron'
import { IPC_NOTICE_CLICK } from '../shared/api'
import type { DesktopNotice } from '../shared/notifications'

const MAX = 250

/** Shown and not yet clicked or closed: Electron drops the click handler of a notification that was collected. */
const shown = new Set<Notification>()

function cut(text: unknown): string {
  const s = String(text ?? '')
  return s.length > MAX ? `${s.slice(0, MAX - 1)}…` : s
}

/** In the end-to-end tests (window in the background) notices are kept here instead of shown on the desktop. */
function recorded(): DesktopNotice[] | null {
  if (!process.env.LEVIATHAN_BACKGROUND_WINDOW) return null
  const g = globalThis as { leviathanNotices?: DesktopNotice[] }
  return (g.leviathanNotices ??= [])
}

/** Brings the window to the front and tells it where the notification leads. */
function openNotice(notice: DesktopNotice): void {
  const win = BrowserWindow.getAllWindows().find((w) => !w.isDestroyed())
  if (!win) return
  if (win.isMinimized()) win.restore()
  win.show()
  win.focus()
  if (notice.target) win.webContents.send(IPC_NOTICE_CLICK, notice.target)
}

/** Shows `notice` on the desktop, unless a Leviathan window is focused (its toasts say it there). */
export function showNotice(notice: DesktopNotice): boolean {
  if (BrowserWindow.getAllWindows().some((w) => !w.isDestroyed() && w.isFocused())) return false
  const clean: DesktopNotice = { title: cut(notice.title), body: cut(notice.body), target: notice.target ?? null }
  const log = recorded()
  if (log) {
    log.push(clean)
    return true
  }
  if (!Notification.isSupported()) return false
  const n = new Notification({ title: clean.title, body: clean.body })
  shown.add(n)
  n.on('click', () => {
    shown.delete(n)
    openNotice(clean)
  })
  n.on('close', () => shown.delete(n))
  n.show()
  return true
}
