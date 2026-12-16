# Desktop notifications Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Desktop notifications, while no Leviathan window is focused, for long network operations the user started, new commits on the tracked remote branch and new pull requests found by the background fetch; a click leads back to them.

**Architecture:** Pure helpers in `src/shared/notifications.ts`; the renderer (`src/renderer/src/notify.ts`, hooks in `actions.ts`) decides what to announce and sends a `DesktopNotice` through the `notify` IPC method; the main process (`src/main/notifications.ts`) shows an Electron `Notification` unless a window is focused, and on click brings the window to the front and sends the target back (`IPC_NOTICE_CLICK`), which `openNoticeTarget` in `actions.ts` opens.

**Tech Stack:** Electron 3x (main `Notification`), React + zustand renderer, vitest, Playwright e2e.

## Global Constraints

- Spec: `docs/superpowers/specs/2026-12-16-desktop-notifications-design.md`.
- Threshold `OP_NOTICE_MS = 10_000`, git time only.
- Title: the repository's folder name (`basename`); "Leviathan" for a clone that failed.
- Texts cut to 250 characters in main.
- Settings `notifyOperations`, `notifyCommits`, `notifyPullRequests`, all `true` by default.
- e2e never shows anything on the desktop: `LEVIATHAN_BACKGROUND_WINDOW` records notices in `globalThis.leviathanNotices`.
- Run vitest from PowerShell with `Set-Location D:\REPOS\Leviathan`. No co-author lines in commits.

---

### Task 1: Shared helpers

**Files:**
- Create: `src/shared/notifications.ts`
- Test: `tests/notifications.test.ts`

**Interfaces:**
- Produces: `OP_NOTICE_MS`, `NoticeTarget`, `DesktopNotice`, `freshPullRequests(seen, items)`, `arrivedCommits(before, after)`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest'
import { arrivedCommits, freshPullRequests } from '../src/shared/notifications'
import type { HeadInfo, PullRequest } from '../src/shared/types'

const pr = (number: number): PullRequest => ({
  number,
  title: `PR ${number}`,
  author: 'ana',
  sourceBranch: `b${number}`,
  targetBranch: 'main',
  draft: false,
  url: `https://github.com/o/r/pull/${number}`,
  fromFork: false,
  updatedAt: '2026-12-16T00:00:00Z'
})
const head = (patch: Partial<HeadInfo> = {}): HeadInfo => ({
  branch: 'main',
  hash: 'h',
  detached: false,
  upstream: 'origin/main',
  ahead: 0,
  behind: 0,
  ...patch
})

describe('freshPullRequests', () => {
  it('takes the first list as the baseline: nothing is new', () => {
    const { fresh, seen } = freshPullRequests(undefined, [pr(1), pr(2)])
    expect(fresh).toEqual([])
    expect([...seen]).toEqual([pr(1).url, pr(2).url])
  })

  it('gives the ones not seen before, and remembers every one seen', () => {
    const first = freshPullRequests(undefined, [pr(1)]).seen
    const { fresh, seen } = freshPullRequests(first, [pr(1), pr(3)])
    expect(fresh).toEqual([pr(3)])
    // One closed since is still remembered: reopened, it is not announced again.
    expect(freshPullRequests(seen, [pr(3)]).fresh).toEqual([])
  })
})

describe('arrivedCommits', () => {
  it('counts how much behind grew', () => {
    expect(arrivedCommits(head({ behind: 1 }), head({ behind: 4 }))).toBe(3)
  })

  it('is 0 when behind did not grow, or the branch or its upstream changed', () => {
    expect(arrivedCommits(head({ behind: 4 }), head({ behind: 2 }))).toBe(0)
    expect(arrivedCommits(head(), head({ upstream: 'fork/main', behind: 2 }))).toBe(0)
    expect(arrivedCommits(head(), head({ branch: 'dev', behind: 2 }))).toBe(0)
    expect(arrivedCommits(head({ upstream: null }), head({ upstream: null, behind: 2 }))).toBe(0)
  })
})
```

- [ ] **Step 2: Run** `npx vitest run tests/notifications.test.ts` — expected FAIL (module missing).

- [ ] **Step 3: Implement** `src/shared/notifications.ts`:

```ts
import type { HeadInfo, PullRequest } from './types'

/** A network operation the user started is announced when git worked this long (dialogs before it not counted). */
export const OP_NOTICE_MS = 10_000

/** Where a click on a notification leads, in the repository `repo`. */
export type NoticeTarget =
  | { repo: string; kind: 'repo' }
  | { repo: string; kind: 'pr'; url: string }
  /** `name`: the remote branch, e.g. `origin/main`. */
  | { repo: string; kind: 'ref'; name: string }

/** A desktop notification, shown by the main process only while no Leviathan window is focused. */
export interface DesktopNotice {
  title: string
  body: string
  /** null: a click only brings the window to the front. */
  target: NoticeTarget | null
}

/**
 * The pull requests not seen before (by URL), and every one seen so far. Without `seen` the list is the baseline:
 * nothing is new.
 */
export function freshPullRequests(
  seen: ReadonlySet<string> | undefined,
  items: PullRequest[]
): { fresh: PullRequest[]; seen: Set<string> } {
  const fresh = seen ? items.filter((pr) => !seen.has(pr.url)) : []
  const next = new Set(seen ?? [])
  for (const pr of items) next.add(pr.url)
  return { fresh, seen: next }
}

/**
 * The commits the upstream of the current branch gained between two reads of HEAD: how much `behind` grew. 0 when it
 * did not, or the branch or its upstream is another one, or there is none.
 */
export function arrivedCommits(before: HeadInfo, after: HeadInfo): number {
  if (!after.upstream || before.upstream !== after.upstream || before.branch !== after.branch) return 0
  return Math.max(0, after.behind - before.behind)
}
```

- [ ] **Step 4: Run** the test — expected PASS.
- [ ] **Step 5: Commit** `feat: notification helpers (fresh pull requests, commits arrived)`.

### Task 2: Main process notifier and IPC

**Files:**
- Create: `src/main/notifications.ts`
- Modify: `src/shared/api.ts` (invoke `notify`, event `onNoticeClick`, `IPC_NOTICE_CLICK`), `src/preload/index.ts`, `src/main/ipc.ts` (handler), `src/main/index.ts` (`setAppUserModelId`)
- Test: `tests/notifyMain.test.ts`

**Interfaces:**
- Consumes: `DesktopNotice`, `NoticeTarget` (Task 1).
- Produces: `api.notify(notice: DesktopNotice): Promise<boolean>`, `api.onNoticeClick(cb: (target: NoticeTarget) => void): () => void`, `IPC_NOTICE_CLICK = 'leviathan:notice-click'`.

- [ ] **Step 1: Write the failing test** `tests/notifyMain.test.ts`:

```ts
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
```

- [ ] **Step 2: Run** — expected FAIL (module missing).

- [ ] **Step 3: Implement** `src/main/notifications.ts`:

```ts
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
```

`src/shared/api.ts`: in `LeviathanInvokeApi` next to `openExternal`:

```ts
  /** A desktop notification, shown unless a Leviathan window is focused; true when it was. */
  notify(notice: DesktopNotice): Promise<boolean>
```

in `METHODS`: `notify: true,`; in `LeviathanEventsApi`:

```ts
  /** A desktop notification was clicked: where it leads. */
  onNoticeClick(cb: (target: NoticeTarget) => void): () => void
```

constant `export const IPC_NOTICE_CLICK = 'leviathan:notice-click'` and the type import from `./notifications`.

`src/preload/index.ts`: import `IPC_NOTICE_CLICK`, add `onNoticeClick: (cb: (target: NoticeTarget) => void) => subscribe(IPC_NOTICE_CLICK, cb),`.

`src/main/ipc.ts` handlers, after `openExternal`:

```ts
  notify: async (notice) => {
    if (typeof notice?.title !== 'string' || typeof notice.body !== 'string') throw new Error('Invalid notification')
    return showNotice(notice)
  }
```

`src/main/index.ts`, before `requestSingleInstanceLock`:

```ts
// Windows shows notifications under the app's id: the one the installers give its shortcuts.
if (process.platform === 'win32') app.setAppUserModelId('org.leviathan.app')
```

- [ ] **Step 4: Run** the test and `npm run typecheck` — expected PASS.
- [ ] **Step 5: Commit** `feat: desktop notifications from the main process`.

### Task 3: Settings, renderer notices, hooks and clicks

**Files:**
- Create: `src/renderer/src/notify.ts`
- Modify: `src/shared/types.ts` (settings), `src/renderer/src/actions.ts` (`runOp`, `cloneRepository`, `fetchInBackground`, `loadPullRequests`, new `openNoticeTarget`), `src/renderer/src/App.tsx` (subscription), `src/renderer/src/components/SettingsModal.tsx` (General), `src/renderer/src/i18n/en.ts`, `src/renderer/src/i18n/es.ts`
- Test: `tests/notifyActions.test.ts`

**Interfaces:**
- Consumes: Task 1 helpers; `api.notify`, `api.onNoticeClick` (Task 2).
- Produces: `noticeOp(path: string | null, op: NoticeOp, outcome: OpOutcome, ms: number)`, `noticeCommits(path, before: HeadInfo, after: HeadInfo)`, `noticePullRequests(path, items: PullRequest[], announce: boolean)`, `openNoticeTarget(target: NoticeTarget)`, `loadPullRequests(path, opts?: { announce?: boolean })`.

- [ ] **Step 1: Write the failing test** `tests/notifyActions.test.ts` (API stubbed as in `tests/authExplain.test.ts`; `Date.now` driven by a `clock` the stubs move):

```ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_SETTINGS, type PullRequest, type RepoState } from '../src/shared/types'

let clock = 1_000_000
vi.spyOn(Date, 'now').mockImplementation(() => clock)
const head = { branch: 'main', hash: 'h1', detached: false, upstream: 'origin/main', ahead: 0, behind: 0 }
const originMain = { name: 'origin/main', fullName: 'refs/remotes/origin/main', type: 'remote', hash: 'h9', remote: 'origin' }
const stateWith = (behind: number) =>
  ({
    head: { ...head, behind },
    refs: [originMain],
    stashes: [],
    remotes: [{ name: 'origin', fetchUrl: 'https://github.com/o/r.git', pushUrl: 'https://github.com/o/r.git' }],
    status: { staged: [], unstaged: [], conflicted: [] },
    operation: null,
    unpushed: []
  }) as unknown as RepoState
let state = stateWith(0)
let pullRequests: PullRequest[] = []
const pr = (number: number): PullRequest => ({
  number,
  title: `Fix ${number}`,
  author: 'ana',
  sourceBranch: `b${number}`,
  targetBranch: 'main',
  draft: false,
  url: `https://github.com/o/r/pull/${number}`,
  fromFork: false,
  updatedAt: ''
})
let fetchTakes = 0
let fetchFails: string | null = null
let afterFetch: RepoState | null = null
const stub: Record<string, ReturnType<typeof vi.fn>> = {
  getState: vi.fn(async () => state),
  fetch: vi.fn(async () => {
    clock += fetchTakes
    if (afterFetch) state = afterFetch
    if (fetchFails) throw new Error(fetchFails)
  }),
  getPullRequests: vi.fn(async () => ({ provider: 'github', remote: 'origin', items: pullRequests })),
  notify: vi.fn(async () => true)
}
vi.stubGlobal('window', {
  leviathan: new Proxy(stub, {
    get: (target, key: string) => target[key] ?? (() => Promise.reject(new Error(`${key}: not in this test`)))
  })
})
vi.stubGlobal('navigator', { language: 'en' })

const { fetchAll, fetchInBackground, loadPullRequests, openNoticeTarget } = await import('../src/renderer/src/actions')
const { newRepoView, useStore } = await import('../src/renderer/src/store')

const sent = () => stub.notify.mock.calls.map(([n]) => n)

function openRepo(path: string): void {
  useStore.setState((s) => ({
    repos: { ...s.repos, [path]: { ...newRepoView(path, 100), state } },
    tabs: [...s.tabs, { id: `tab-${path}`, path }]
  }))
}

beforeEach(() => {
  for (const fn of Object.values(stub)) fn.mockClear()
  state = stateWith(0)
  afterFetch = null
  fetchTakes = 0
  fetchFails = null
  pullRequests = []
  useStore.setState({
    settings: DEFAULT_SETTINGS,
    repos: {},
    tabs: [],
    activeTab: null,
    dialog: null,
    toasts: []
  })
})

describe('a long operation the user started', () => {
  it('is announced when git worked 10 seconds or more', async () => {
    openRepo('/work/Heroina')
    fetchTakes = 12_000
    await fetchAll('/work/Heroina')
    expect(sent()).toEqual([
      { title: 'Heroina', body: 'Fetch finished', target: { repo: '/work/Heroina', kind: 'repo' } }
    ])
  })

  it('is not when it was quick, or the setting is off', async () => {
    openRepo('/work/Heroina')
    fetchTakes = 2_000
    await fetchAll('/work/Heroina')
    useStore.setState((s) => ({ settings: { ...s.settings, notifyOperations: false } }))
    fetchTakes = 12_000
    await fetchAll('/work/Heroina')
    expect(sent()).toEqual([])
  })

  it('says why it failed, in one line', async () => {
    openRepo('/work/Heroina')
    fetchTakes = 12_000
    fetchFails = 'fatal: unable to access the remote\nmore details'
    await fetchAll('/work/Heroina')
    expect(sent()[0].body).toBe('Fetch failed: fatal: unable to access the remote')
  })
})

describe('the background fetch', () => {
  it('announces commits the tracked branch gained', async () => {
    openRepo('/work/Poker')
    afterFetch = stateWith(3)
    await fetchInBackground('/work/Poker')
    expect(sent()).toContainEqual({
      title: 'Poker',
      body: 'origin/main has 3 new commits',
      target: { repo: '/work/Poker', kind: 'ref', name: 'origin/main' }
    })
  })

  it('announces a pull request opened since the first list, not the ones already there', async () => {
    openRepo('/work/MMO')
    pullRequests = [pr(1)]
    await loadPullRequests('/work/MMO')
    pullRequests = [pr(1), pr(2)]
    await fetchInBackground('/work/MMO')
    await vi.waitFor(() => expect(sent()).toHaveLength(1))
    expect(sent()[0]).toEqual({
      title: 'MMO',
      body: 'New pull request #2: Fix 2 (ana)',
      target: { repo: '/work/MMO', kind: 'pr', url: pr(2).url }
    })
  })
})

describe('a click on a notification', () => {
  it('opens the tab, then the review of the pull request or the remote branch', async () => {
    openRepo('/work/Art')
    openRepo('/work/WOW')
    useStore.setState({ activeTab: 'tab-/work/Art' })
    pullRequests = [pr(5)]
    await loadPullRequests('/work/WOW')

    openNoticeTarget({ repo: '/work/WOW', kind: 'pr', url: pr(5).url })
    expect(useStore.getState().activeTab).toBe('tab-/work/WOW')
    expect(useStore.getState().repos['/work/WOW'].review?.number).toBe(5)

    openNoticeTarget({ repo: '/work/WOW', kind: 'ref', name: 'origin/main' })
    expect(useStore.getState().repos['/work/WOW'].highlight).toBe('refs/remotes/origin/main')
  })
})
```

- [ ] **Step 2: Run** — expected FAIL (`openNoticeTarget` missing, no notify calls).

- [ ] **Step 3: Implement.**

`src/shared/types.ts` — in `Settings` after `avatars`:

```ts
  /** Desktop notifications, while no Leviathan window is focused: long operations the user started... */
  notifyOperations: boolean
  /** ...new commits on the remote branch the current branch tracks (background fetch)... */
  notifyCommits: boolean
  /** ...and new pull requests (background fetch). */
  notifyPullRequests: boolean
```

and in `DEFAULT_SETTINGS`: `notifyOperations: true, notifyCommits: true, notifyPullRequests: true`.

`src/renderer/src/notify.ts`:

```ts
import { arrivedCommits, freshPullRequests, OP_NOTICE_MS, type DesktopNotice } from '../../shared/notifications'
import type { HeadInfo, PullRequest } from '../../shared/types'
import { t } from './i18n'
import { useStore } from './store'
import { basename } from './utils'

const api = window.leviathan

export type NoticeOp = 'fetch' | 'pull' | 'push' | 'clone'
export type OpOutcome = { ok: true } | { conflicts: true } | { error: string }

const OP_NAMES = { fetch: 'notice.fetch', pull: 'notice.pull', push: 'notice.push', clone: 'notice.clone' } as const

function send(notice: DesktopNotice): void {
  void api.notify(notice).catch(() => {})
}

/** A network operation the user started ended: told when git worked OP_NOTICE_MS or more. */
export function noticeOp(path: string | null, op: NoticeOp, outcome: OpOutcome, ms: number): void {
  if (ms < OP_NOTICE_MS || !useStore.getState().settings.notifyOperations) return
  const name = t(OP_NAMES[op])
  const body =
    'ok' in outcome
      ? t('notice.done', { op: name })
      : 'conflicts' in outcome
        ? t('notice.conflicts', { op: name })
        : t('notice.failed', { op: name, error: outcome.error.split('\n')[0].trim() })
  send({ title: path ? basename(path) : 'Leviathan', body, target: path ? { repo: path, kind: 'repo' } : null })
}

/** After a background fetch: the commits the tracked remote branch gained. */
export function noticeCommits(path: string, before: HeadInfo, after: HeadInfo): void {
  const count = arrivedCommits(before, after)
  if (!count || !after.upstream || !useStore.getState().settings.notifyCommits) return
  send({
    title: basename(path),
    body: t('notice.commits', { branch: after.upstream, count }),
    target: { repo: path, kind: 'ref', name: after.upstream }
  })
}

/** The pull requests seen in each repository this session; the first list loaded is the baseline. */
const seenPullRequests = new Map<string, Set<string>>()

/** Every list loaded goes through here; with `announce` (after a background fetch) the new ones are told. */
export function noticePullRequests(path: string, items: PullRequest[], announce: boolean): void {
  const { fresh, seen } = freshPullRequests(seenPullRequests.get(path), items)
  seenPullRequests.set(path, seen)
  if (!announce || !fresh.length || !useStore.getState().settings.notifyPullRequests) return
  const [first] = fresh
  send(
    fresh.length === 1
      ? {
          title: basename(path),
          body: t('notice.pullRequest', { number: first.number, title: first.title, author: first.author }),
          target: { repo: path, kind: 'pr', url: first.url }
        }
      : {
          title: basename(path),
          body: t('notice.pullRequests', { count: fresh.length, titles: fresh.map((p) => p.title).join(', ') }),
          target: { repo: path, kind: 'repo' }
        }
  )
}
```

`src/renderer/src/actions.ts`:

- import `{ noticeCommits, noticeOp, noticePullRequests }` from `./notify` and `type NoticeTarget` from `../../shared/notifications`.
- `runOp`: before `try`, `const noticed = opts.busy === 'fetch' || opts.busy === 'pull' || opts.busy === 'push' ? opts.busy : null` and `let startedAt = Date.now()`; after `await backgroundFetches.idle(path)` set `startedAt = Date.now()`; after the success toast `if (noticed) noticeOp(path, noticed, { ok: true }, Date.now() - startedAt)`; first line of `catch`: `const ms = Date.now() - startedAt`; after `stopped` is known: `if (noticed) noticeOp(path, noticed, stopped?.conflicts ? { conflicts: true } : { error: errorMessage(err) }, ms)`.
- `cloneRepository`: `const startedAt = Date.now()` before `api.cloneRepo`; after it `noticeOp(path, 'clone', { ok: true }, Date.now() - startedAt)`; in `catch` `noticeOp(null, 'clone', { error: errorMessage(err) }, Date.now() - startedAt)`.
- `fetchInBackground`: `const before = getRepo(path)?.state?.head` before `api.fetch`; after `refreshRepo`: `const after = getRepo(path)?.state?.head; if (before && after) noticeCommits(path, before, after)`; `void loadPullRequests(path, { announce: true })`.
- `loadPullRequests(path: string, opts: { announce?: boolean } = {})`: after `patchRepo(path, { pullRequests: ... })` on success: `if (result) noticePullRequests(path, result.items, !!opts.announce)`.
- new:

```ts
/** A click on a desktop notification: the repository's tab, and the pull request or the remote branch it told of. */
export function openNoticeTarget(target: NoticeTarget): void {
  const tab = useStore.getState().tabs.find((x) => x.path === target.repo)
  if (!tab) return
  setActiveTab(tab.id)
  const view = getRepo(target.repo)
  if (target.kind === 'pr') {
    const pr = view?.pullRequests?.items.find((p) => p.url === target.url)
    if (pr) openReview(target.repo, pr)
  } else if (target.kind === 'ref') {
    const ref = view?.state?.refs.find((r) => r.type === 'remote' && r.name === target.name)
    if (ref) selectRef(target.repo, ref)
  }
}
```

`src/renderer/src/App.tsx`: `const offNotice = api.onNoticeClick((target) => openNoticeTarget(target))` with the other subscriptions, `offNotice()` in the cleanup; import `openNoticeTarget`.

`SettingsModal.tsx`, General, after the avatars field:

```tsx
      <div className="field">
        <span>{t('settings.notifications')}</span>
        {NOTICE_SETTINGS.map(([key, label]) => (
          <label key={key} className="checkbox-row">
            <input type="checkbox" checked={settings[key]} onChange={(e) => void saveSettings({ [key]: e.target.checked })} />
            {t(label)}
          </label>
        ))}
        <div className="dim small">{t('settings.notificationsHint')}</div>
      </div>
```

with, at module level:

```ts
const NOTICE_SETTINGS = [
  ['notifyOperations', 'settings.notifyOperations'],
  ['notifyCommits', 'settings.notifyCommits'],
  ['notifyPullRequests', 'settings.notifyPullRequests']
] as const
```

i18n (`en.ts` / `es.ts`):

| key | en | es |
|---|---|---|
| `notice.fetch` | Fetch | Fetch |
| `notice.pull` | Pull | Pull |
| `notice.push` | Push | Push |
| `notice.clone` | Clone | Clonado |
| `notice.done` | {op} finished | {op} terminado |
| `notice.conflicts` | {op} stopped for conflicts | {op} parado por conflictos |
| `notice.failed` | {op} failed: {error} | {op} falló: {error} |
| `notice.commits_one` | {branch} has a new commit | {branch} tiene un commit nuevo |
| `notice.commits` | {branch} has {count} new commits | {branch} tiene {count} commits nuevos |
| `notice.pullRequest` | New pull request #{number}: {title} ({author}) | Pull request nueva #{number}: {title} ({author}) |
| `notice.pullRequests` | {count} new pull requests: {titles} | {count} pull requests nuevas: {titles} |
| `settings.notifications` | Desktop notifications | Notificaciones de escritorio |
| `settings.notifyOperations` | Long operations finished (fetch, pull, push, clone) | Operaciones largas terminadas (fetch, pull, push, clonado) |
| `settings.notifyCommits` | New commits on the remote branch you track | Commits nuevos en la rama remota que sigues |
| `settings.notifyPullRequests` | New pull requests | Pull requests nuevas |
| `settings.notificationsHint` | Only while Leviathan is not the active window. | Solo mientras Leviathan no es la ventana activa. |

- [ ] **Step 4: Run** the test, the whole suite (`npx vitest run`) and `npm run typecheck` — expected PASS.
- [ ] **Step 5: Commit** `feat: desktop notifications for long operations, new commits and pull requests`.

### Task 4: End-to-end, docs

**Files:**
- Modify: `e2e/app.spec.ts`, `CHANGELOG.md` (Unreleased → Added), `docs/STATUS.md` (a section *Desktop notifications*)

- [ ] **Step 1: e2e test**, in `e2e/app.spec.ts`:

```ts
test('tells of new commits on the tracked branch from the background fetch, and a click shows the branch', async () => {
  const origin = join(box.root, 'origin.git')
  box.git(box.root, 'init', '-q', '--bare', '-b', 'main', origin)
  const game = box.repo('game', { 'a.txt': 'one\n' })
  box.git(game, 'remote', 'add', 'origin', origin)
  box.git(game, 'push', '-q', '-u', 'origin', 'main')
  const other = join(box.root, 'other')
  box.git(box.root, 'clone', '-q', origin, other)
  for (const name of ['b', 'c']) {
    box.write(other, { [`${name}.txt`]: 'theirs\n' })
    box.git(other, 'add', '.')
    box.git(other, 'commit', '-qm', name)
  }
  box.git(other, 'push', '-q')
  ;({ app, page } = await launch(box, [game], { autoFetchMinutes: 1 }))

  const notices = () => app!.evaluate(() => (globalThis as { leviathanNotices?: unknown[] }).leviathanNotices ?? [])
  await expect.poll(notices, { timeout: 20_000 }).toEqual([
    { title: 'game', body: 'origin/main has 2 new commits', target: { repo: game, kind: 'ref', name: 'origin/main' } }
  ])
  await app!.evaluate(({ BrowserWindow }, target) => {
    BrowserWindow.getAllWindows()[0].webContents.send('leviathan:notice-click', target)
  }, { repo: game, kind: 'ref', name: 'origin/main' })
  await expect(page.locator('.graph-row.row-commit.selected')).toContainText('c')
})
```

(Check the selected-row class in the graph component and the path form the app stores — `launch` passes `game` as given — before running; adjust the selector to the one the graph uses.)

- [ ] **Step 2: Run** `npm run build` then `npx playwright test -c e2e/playwright.config.ts -g "new commits on the tracked branch"` — expected PASS.
- [ ] **Step 3: Docs.** CHANGELOG `[Unreleased]` → `### Added`: a **Desktop notifications** entry (what, when, click, Settings). STATUS.md: a *Desktop notifications* section (design summary and code pointers: `src/shared/notifications.ts`, `src/main/notifications.ts`, `src/renderer/src/notify.ts`, `openNoticeTarget`; e2e records in `globalThis.leviathanNotices`; Windows AUMID).
- [ ] **Step 4: Full run**: `npx vitest run`, `npm run typecheck`, the whole e2e suite.
- [ ] **Step 5: Commit** `test: desktop notifications in the app; docs`.
