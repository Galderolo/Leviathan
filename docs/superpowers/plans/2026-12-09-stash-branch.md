# Create a branch from a stash — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A stash's menu offers *Create branch from stash…*: a branch at the commit the stash was made on, checked out, with the stash restored there and dropped (`git stash branch`).

**Architecture:** `stashBranch(repo, name, hash)` in the main process finds the stash by hash, returns a `ChangesBlock` when uncommitted changes are in its way (its own files first, then the checkout through `unlessBlocked`), and runs `git stash branch`. The renderer's `createBranchFromStash` asks for the name and runs it through `runPastChanges` with `askOpWay`, like a merge, so stashing or taking changes along and the undo record come for free.

**Tech Stack:** Electron + TypeScript, React renderer with a zustand store, vitest against real git repositories, Playwright for end-to-end.

Spec: `docs/superpowers/specs/2026-12-09-stash-branch-design.md`.

## Global Constraints

- Menu label: "Create branch from stash…" / "Crear rama desde el stash…", between *Pop stash* and the separator before *Delete stash* in `stashMenu`.
- The stash is named by its commit hash alone in the main-process API (`stashBranch(repo: string, name: string, hash: string): Promise<ChangesBlock | null>`).
- Nothing changes when uncommitted changes are in the way: no branch made, HEAD, files and stash list as before.
- One undo step for the whole action.
- Run vitest from PowerShell after `Set-Location D:\REPOS\Leviathan` (a lowercase `d:` working directory makes vitest fail to find its runner).
- Commit messages: Conventional Commits, no attribution lines.

---

### Task 1: `stashBranch` in the main process

**Files:**
- Modify: `src/main/git/repository.ts` (after `stashDrop`, around line 1236)
- Modify: `src/shared/api.ts` (interface next to `stashDrop` at line 202; table next to `stashDrop: true` at line 483)
- Modify: `src/main/ipc.ts` (next to `stashDrop` at line 191)
- Create: `tests/stashBranch.test.ts`
- Modify: `tests/undoFiles.test.ts` (in `describe('undoing stashes')`)

**Interfaces:**
- Consumes: `assertBranchName`, `assertSafeArg`, `run`, `stashRef`, `stashTrackedClashes`, `stashUntrackedClashes`, `unlessBlocked` (all in `repository.ts`); `ChangesBlock` from `src/shared/localChanges.ts`.
- Produces: `stashBranch(repo: string, name: string, hash: string): Promise<ChangesBlock | null>` exported from `repository.ts`, and `window.leviathan.stashBranch` with the same signature (via `api.ts` + `ipc.ts`).

- [ ] **Step 1: Write the failing tests** — `tests/stashBranch.test.ts`:

```ts
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import * as repo from '../src/main/git/repository'
import { git } from '../src/main/git/runner'

let dir: string

const read = (name: string) => readFileSync(join(dir, name), 'utf8')
const out = async (...args: string[]) => (await git(args, { cwd: dir })).stdout.trim()
const stashes = async () => (await out('stash', 'list', '--format=%H')).split('\n').filter(Boolean)

async function commitFile(name: string, content: string, message: string) {
  writeFileSync(join(dir, name), content)
  await repo.stage(dir, [name])
  await repo.commit(dir, message, false)
}

beforeEach(async () => {
  dir = await repo.initRepo(join(mkdtempSync(join(tmpdir(), 'leviathan-test-')), 'repo'), 'main')
  for (const [key, value] of [
    ['user.name', 'Test User'],
    ['user.email', 'test@example.com'],
    ['commit.gpgsign', 'false'],
    ['core.autocrlf', 'false']
  ]) {
    await git(['config', key, value], { cwd: dir })
  }
  await commitFile('a.txt', 'base\n', 'base')
})

afterEach(() => {
  rmSync(join(dir, '..'), { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
})

describe('creating a branch from a stash', () => {
  it('starts it at the commit the stash was made on, checks it out and restores the stash there', async () => {
    const base = await out('rev-parse', 'HEAD')
    writeFileSync(join(dir, 'a.txt'), 'staged\n')
    await repo.stage(dir, ['a.txt'])
    writeFileSync(join(dir, 'a.txt'), 'staged and more\n')
    writeFileSync(join(dir, 'new.txt'), 'new\n')
    await repo.stashSave(dir, 'work')
    const [hash] = await stashes()
    await commitFile('a.txt', 'moved on\n', 'later')

    expect(await repo.stashBranch(dir, 'from-stash', hash)).toBeNull()

    expect(await out('rev-parse', '--abbrev-ref', 'HEAD')).toBe('from-stash')
    expect(await out('rev-parse', 'HEAD')).toBe(base)
    expect(read('a.txt')).toBe('staged and more\n')
    expect(await out('show', ':a.txt')).toBe('staged')
    expect(read('new.txt')).toBe('new\n')
    expect(await stashes()).toEqual([])
  })

  it('finds the stash by its commit when another one was pushed on top', async () => {
    writeFileSync(join(dir, 'a.txt'), 'first\n')
    await repo.stashSave(dir, 'first')
    const [first] = await stashes()
    writeFileSync(join(dir, 'other.txt'), 'other\n')
    await repo.stashSave(dir, 'second')
    const [second] = await stashes()

    expect(await repo.stashBranch(dir, 'from-first', first)).toBeNull()

    expect(read('a.txt')).toBe('first\n')
    expect(existsSync(join(dir, 'other.txt'))).toBe(false)
    expect(await stashes()).toEqual([second])
  })

  it('takes along uncommitted changes that are not in its way', async () => {
    writeFileSync(join(dir, 'a.txt'), 'stashed\n')
    await repo.stashSave(dir, 'work')
    const [hash] = await stashes()
    writeFileSync(join(dir, 'c.txt'), 'mine\n')

    expect(await repo.stashBranch(dir, 'from-stash', hash)).toBeNull()

    expect(read('a.txt')).toBe('stashed\n')
    expect(read('c.txt')).toBe('mine\n')
  })

  it('refuses a branch name that is taken, and a stash no longer in the list', async () => {
    writeFileSync(join(dir, 'a.txt'), 'mine\n')
    await repo.stashSave(dir, 'work')
    const [hash] = await stashes()
    await git(['branch', 'taken'], { cwd: dir })

    await expect(repo.stashBranch(dir, 'taken', hash)).rejects.toThrow()
    expect(await stashes()).toEqual([hash])

    await git(['stash', 'drop', '-q'], { cwd: dir })
    await expect(repo.stashBranch(dir, 'fresh', hash)).rejects.toThrow('The stash list changed')
    expect(await out('branch', '--list', 'fresh')).toBe('')
  })

  it("returns what is in the way when uncommitted changes touch the stash's files, changing nothing", async () => {
    writeFileSync(join(dir, 'a.txt'), 'stashed\n')
    writeFileSync(join(dir, 'new.txt'), 'stashed new\n')
    await repo.stashSave(dir, 'work')
    const [hash] = await stashes()
    writeFileSync(join(dir, 'a.txt'), 'mine\n')
    writeFileSync(join(dir, 'new.txt'), 'mine new\n')

    const block = await repo.stashBranch(dir, 'from-stash', hash)

    expect(block).toMatchObject({ changed: ['a.txt'], untracked: ['new.txt'], folders: [], all: false })
    expect(await out('rev-parse', '--abbrev-ref', 'HEAD')).toBe('main')
    expect(await out('branch', '--list', 'from-stash')).toBe('')
    expect(read('a.txt')).toBe('mine\n')
    expect(read('new.txt')).toBe('mine new\n')
    expect(await stashes()).toEqual([hash])
  })

  it('returns what is in the way of the checkout, leaving no branch behind', async () => {
    writeFileSync(join(dir, 'a.txt'), 'stashed\n')
    await repo.stashSave(dir, 'work')
    const [hash] = await stashes()
    await commitFile('b.txt', 'later\n', 'later')
    writeFileSync(join(dir, 'b.txt'), 'mine\n')

    const block = await repo.stashBranch(dir, 'from-stash', hash)

    expect(block?.changed).toEqual(['b.txt'])
    expect(await out('rev-parse', '--abbrev-ref', 'HEAD')).toBe('main')
    expect(await out('branch', '--list', 'from-stash')).toBe('')
    expect(read('b.txt')).toBe('mine\n')
    expect(await stashes()).toEqual([hash])
  })
})
```

And in `tests/undoFiles.test.ts`, inside `describe('undoing stashes', …)`, after the test "brings a dropped stash back":

```ts
  it('undoes creating a branch from a stash: back on the branch, no new branch, the stash back', async () => {
    writeFileSync(join(dir, 'a.txt'), 'mine\n')
    writeFileSync(join(dir, 'new.txt'), 'new\n')
    await repo.stashSave(dir, 'work')
    const [saved] = await stashes()
    writeFileSync(join(dir, 'a.txt'), 'later\n')
    await repo.stage(dir, ['a.txt'])
    await repo.commit(dir, 'later', false)
    const head = async () => (await git(['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: dir })).stdout.trim()

    const paths = await repo.stashPaths(dir, 0, saved)
    const change = await track(() => repo.stashBranch(dir, 'from-stash', saved), paths)
    expect(await head()).toBe('from-stash')
    expect(read('a.txt')).toBe('mine\n')

    await repo.applyChange(dir, invertChange(change))
    expect(await head()).toBe('main')
    expect((await git(['branch', '--list', 'from-stash'], { cwd: dir })).stdout).toBe('')
    expect(read('a.txt')).toBe('later\n')
    expect(existsSync(join(dir, 'new.txt'))).toBe(false)
    expect(await stashes()).toEqual([saved])
    expect(await status()).toBe('')

    await repo.applyChange(dir, change)
    expect(await head()).toBe('from-stash')
    expect(read('a.txt')).toBe('mine\n')
    expect(read('new.txt')).toBe('new\n')
    expect(await stashes()).toEqual([])
  })
```

- [ ] **Step 2: Run them to see them fail**

Run (PowerShell): `Set-Location D:\REPOS\Leviathan; npx vitest run tests/stashBranch.test.ts tests/undoFiles.test.ts`
Expected: FAIL, `repo.stashBranch is not a function` (and a TypeScript complaint in the editor).

- [ ] **Step 3: Implement** — in `src/main/git/repository.ts`, after `stashDrop`:

```ts
/**
 * `git stash branch`: a branch `name` at the commit the stash was made on, checked out, with the stash restored there
 * (staged changes staged again) and dropped. The stash is found by `hash`: a stash pushed meanwhile (changes set
 * aside to run this) moves every index down. Uncommitted changes in its way come back as what blocked it, with
 * nothing done: those of the stash's own files are looked for first, because git checks out before it applies and a
 * refused apply would leave the branch made and checked out.
 */
export async function stashBranch(repo: string, name: string, hash: string): Promise<ChangesBlock | null> {
  await assertBranchName(repo, name)
  assertSafeArg(hash, 'commit')
  const index = (await run(repo, ['stash', 'list', '--format=%H'])).split('\n').indexOf(hash)
  if (index < 0) throw new Error('The stash list changed. Refresh and try again.')
  const changed = await stashTrackedClashes(repo, index, hash)
  const untracked = await stashUntrackedClashes(repo, index, hash)
  if (changed.length || untracked.length) {
    return {
      message: 'The stash changes files that have uncommitted changes here.',
      changed,
      untracked,
      folders: [],
      all: false
    }
  }
  return unlessBlocked(repo, ['stash', 'branch', name, stashRef(index)])
}
```

In `src/shared/api.ts`, in the interface after `stashDrop(...)`:

```ts
  /** A branch at the commit the stash was made on, with the stash restored and dropped; null when done. */
  stashBranch(repo: string, name: string, hash: string): Promise<ChangesBlock | null>
```

and in the table after `stashDrop: true,`:

```ts
  stashBranch: true,
```

In `src/main/ipc.ts`, after the `stashDrop` line:

```ts
  stashBranch: (path, name, hash) => repo.stashBranch(path, name, hash),
```

- [ ] **Step 4: Run the tests to see them pass**

Run (PowerShell): `Set-Location D:\REPOS\Leviathan; npx vitest run tests/stashBranch.test.ts tests/undoFiles.test.ts; npm run typecheck`
Expected: all PASS, typecheck clean. The undo test needs no change to `applyChange`: it puts the files back to HEAD before moving HEAD and writes them after (`filesToHead`, `moveRefsAndHead`, `writeFiles`, `moveStashes`). If it fails, read `applyChange` in `repository.ts` (around line 1949) before changing anything.

- [ ] **Step 5: Commit**

```bash
git add src/main/git/repository.ts src/shared/api.ts src/main/ipc.ts tests/stashBranch.test.ts tests/undoFiles.test.ts
git commit -m "feat: create a branch from a stash in the main process"
```

---

### Task 2: The action, its menu item and its strings

**Files:**
- Modify: `src/renderer/src/actions.ts` (new `createBranchFromStash`, after `dropStash`, around line 1594)
- Modify: `src/renderer/src/menus.ts:363-370` (`stashMenu`, and the import list at the top)
- Modify: `src/renderer/src/i18n/en.ts`, `src/renderer/src/i18n/es.ts`
- Create: `tests/stashBranchAction.test.ts`

**Interfaces:**
- Consumes: `window.leviathan.stashBranch(repo, name, hash)` from Task 1; `runPastChanges`, `askOpWay`, `formDialog`, `toast`, `selectWip`, `getRepo`, `t` (already in `actions.ts`).
- Produces: `createBranchFromStash(path: string, stash: Stash): Promise<boolean>` exported from `actions.ts`.

- [ ] **Step 1: Write the failing test** — `tests/stashBranchAction.test.ts`:

```ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ChangesBlock } from '../src/shared/localChanges'
import { DEFAULT_SETTINGS, type RepoState, type Stash } from '../src/shared/types'

// The renderer reads its API from the preload bridge; what this test does not need fails at once.
const picked: Stash = {
  index: 0,
  ref: 'stash@{0}',
  hash: 'picked',
  baseHash: 'b4se0123456789',
  message: 'On main: work',
  date: 0
}
let stashes: Stash[] = []
let conflicted: { path: string; status: string }[] = []
const block: ChangesBlock = {
  message: 'The stash changes files that have uncommitted changes here.',
  changed: ['a.txt'],
  untracked: [],
  folders: [],
  all: false
}
const state = () =>
  ({
    head: { branch: 'main', hash: 'h1', detached: false, upstream: null, ahead: 0, behind: 0 },
    refs: [],
    stashes,
    remotes: [],
    status: { staged: [], unstaged: [{ path: 'a.txt', status: 'M' }], conflicted },
    operation: null,
    unpushed: []
  }) as unknown as RepoState
const stub: Record<string, ReturnType<typeof vi.fn>> = {
  getState: vi.fn(async () => state()),
  stashBranch: vi.fn(),
  stashSave: vi.fn(async () => {
    stashes = [
      { ...picked, index: 0, hash: 'mine', message: 'WIP on main' },
      ...stashes.map((s) => ({ ...s, index: s.index + 1 }))
    ]
  }),
  stashPop: vi.fn(async () => {}),
  stashTrackedClashes: vi.fn(async () => []),
  stashUntrackedClashes: vi.fn(async () => []),
  stashPaths: vi.fn(async () => ['a.txt'])
}
vi.stubGlobal('window', {
  leviathan: new Proxy(stub, {
    get: (target, key: string) => target[key] ?? (() => Promise.reject(new Error(`${key}: not in this test`)))
  })
})
vi.stubGlobal('navigator', { language: 'en' })

const { createBranchFromStash } = await import('../src/renderer/src/actions')
const { newRepoView, useStore } = await import('../src/renderer/src/store')

/** Waits for the dialog and answers it: a button's key, field values, or null to cancel. */
async function answer(choice: string | Record<string, string> | null) {
  await vi.waitFor(() => expect(useStore.getState().dialog).not.toBeNull())
  const dialog = useStore.getState().dialog!
  dialog.resolve(typeof choice === 'string' ? { choice } : choice)
  return dialog
}

beforeEach(() => {
  for (const fn of Object.values(stub)) fn.mockClear()
  stub.stashBranch.mockReset()
  stashes = [picked]
  conflicted = []
  useStore.setState({
    settings: DEFAULT_SETTINGS,
    repos: { '/r': { ...newRepoView('/r', 100), state: state() } },
    tabs: [{ id: '/r', path: '/r' }],
    activeTab: '/r',
    dialog: null,
    toasts: []
  })
})

describe('creating a branch from a stash', () => {
  it('asks for the name, says where the branch starts, and makes it', async () => {
    stub.stashBranch.mockResolvedValue(null)
    const going = createBranchFromStash('/r', picked)
    const dialog = await answer({ name: ' from-stash ' })

    expect(dialog.message).toContain('b4se012')
    expect(await going).toBe(true)
    expect(stub.stashBranch).toHaveBeenCalledWith('/r', 'from-stash', 'picked')
  })

  it('does nothing without a name', async () => {
    const going = createBranchFromStash('/r', picked)
    await answer({ name: '  ' })

    expect(await going).toBe(false)
    expect(stub.stashBranch).not.toHaveBeenCalled()
  })

  it('takes changes in the way along: stashed, the branch made from the picked stash, then popped', async () => {
    stub.stashBranch.mockResolvedValueOnce(block).mockResolvedValueOnce(null)
    const going = createBranchFromStash('/r', picked)
    await answer({ name: 'from-stash' })
    const asked = await answer('carry')

    expect(asked.list).toEqual(['a.txt'])
    expect(await going).toBe(true)
    expect(stub.stashBranch).toHaveBeenCalledTimes(2)
    expect(stub.stashBranch).toHaveBeenLastCalledWith('/r', 'from-stash', 'picked')
    expect(stub.stashSave).toHaveBeenCalledWith('/r', null)
    expect(stub.stashPop).toHaveBeenCalledWith('/r', 0, 'mine')
    expect(stub.stashBranch.mock.invocationCallOrder[1]).toBeLessThan(stub.stashPop.mock.invocationCallOrder[0])
  })

  it('says so when restoring the stash leaves conflicts', async () => {
    stub.stashBranch.mockImplementationOnce(async () => {
      conflicted = [{ path: 'a.txt', status: 'U' }]
      throw new Error('CONFLICT (content): Merge conflict in a.txt')
    })
    const going = createBranchFromStash('/r', picked)
    await answer({ name: 'from-stash' })

    await going
    const texts = useStore.getState().toasts.map((t) => [t.kind, t.text])
    expect(texts).toContainEqual(['info', expect.stringContaining('The stash clashes')])
    expect(texts).not.toContainEqual(['error', expect.stringContaining('CONFLICT')])
  })
})
```

- [ ] **Step 2: Run it to see it fail**

Run (PowerShell): `Set-Location D:\REPOS\Leviathan; npx vitest run tests/stashBranchAction.test.ts`
Expected: FAIL, `createBranchFromStash is not a function`.

- [ ] **Step 3: Implement**

Strings, `src/renderer/src/i18n/en.ts` — next to `'menu.stashPop'`:

```ts
  'menu.stashBranch': 'Create branch from stash…',
```

next to `'dlg.newBranch'`:

```ts
  'dlg.stashBranchTitle': 'Create branch from stash',
  'dlg.stashBranchStart':
    'The branch starts at {commit}, the commit the stash was made on. The stash is applied there and deleted.',
```

next to `'dlg.whatMerge'`:

```ts
  'dlg.whatStashBranch': 'Creating branch {name} from the stash',
```

next to `'undo.createBranch'`:

```ts
  'undo.stashBranch': 'create branch {name} from a stash',
```

`src/renderer/src/i18n/es.ts`, at the same places:

```ts
  'menu.stashBranch': 'Crear rama desde el stash…',
```

```ts
  'dlg.stashBranchTitle': 'Crear rama desde el stash',
  'dlg.stashBranchStart':
    'La rama empieza en {commit}, el commit sobre el que se hizo el stash. El stash se aplica allí y se borra.',
```

```ts
  'dlg.whatStashBranch': 'Crear la rama {name} desde el stash',
```

```ts
  'undo.stashBranch': 'crear rama {name} desde un stash',
```

Action, `src/renderer/src/actions.ts`, after `dropStash`:

```ts
/**
 * `git stash branch`: asks for a name and makes a branch at the commit `stash` was made on, with the stash restored
 * there and dropped. Uncommitted changes in the way are asked about as for a merge (`askOpWay`). Conflicts left by
 * restoring it keep the stash, as after Pop.
 */
export async function createBranchFromStash(path: string, stash: Stash): Promise<boolean> {
  const short = stash.baseHash.slice(0, 7)
  const base = getRepo(path)?.commits.find((c) => c.hash === stash.baseHash)
  const values = await formDialog({
    title: t('dlg.stashBranchTitle'),
    message: t('dlg.stashBranchStart', { commit: base ? `${short} "${base.subject}"` : short }),
    confirmText: t('dlg.create'),
    fields: [{ key: 'name', label: t('dlg.branchName'), placeholder: 'feature/my-change' }]
  })
  const name = values?.name?.trim()
  if (!name) return false
  const paths = await api.stashPaths(path, stash.index, stash.hash).catch(() => [])
  const hadConflicts = !!getRepo(path)?.state?.status.conflicted.length
  let clashed = false
  const ok = await runPastChanges(path, () => api.stashBranch(path, name, stash.hash), {
    label: t('undo.stashBranch', { name }),
    paths,
    ask: (block) => askOpWay(t('dlg.whatStashBranch', { name }), block),
    quiet: (_, after) => (clashed = !hadConflicts && !!after?.status.conflicted.length)
  })
  if (clashed) toast('info', t('toast.stashConflicts'))
  if (ok || clashed) selectWip(path)
  return ok
}
```

Menu, `src/renderer/src/menus.ts`: add `createBranchFromStash` to the import from `./actions` (alphabetical, after `checkoutCommit`), and in `stashMenu`:

```ts
export function stashMenu(path: string, stash: Stash): MenuItem[] {
  return [
    { label: t('menu.stashApply'), onClick: () => void applyStash(path, stash) },
    { label: t('menu.stashPop'), onClick: () => void popStash(path, stash) },
    { label: t('menu.stashBranch'), onClick: () => void createBranchFromStash(path, stash) },
    { separator: true },
    { label: t('menu.stashDrop'), danger: true, onClick: () => void dropStash(path, stash) }
  ]
}
```

- [ ] **Step 4: Run the tests to see them pass**

Run (PowerShell): `Set-Location D:\REPOS\Leviathan; npx vitest run tests/stashBranchAction.test.ts tests/checkoutBlockedActions.test.ts; npm run typecheck`
Expected: all PASS, typecheck clean (es.ts is typed by en.ts's keys: a missing string fails here).

- [ ] **Step 5: Commit**

```bash
git add src/renderer/src/actions.ts src/renderer/src/menus.ts src/renderer/src/i18n/en.ts src/renderer/src/i18n/es.ts tests/stashBranchAction.test.ts
git commit -m "feat: create a branch from a stash from its menu"
```

---

### Task 3: End-to-end test and documentation

**Files:**
- Modify: `e2e/app.spec.ts` (after the test "stashes the changes and pops them back", around line 336)
- Modify: `CHANGELOG.md` (`## [Unreleased]`), `README.md:40`, `docs/STATUS.md` (feature bullets, after the *Fixup into an older commit* bullet at line 59)

**Interfaces:**
- Consumes: the menu item "Create branch from stash…" (Task 2) and `stashBranch` (Task 1).
- Produces: nothing used by other tasks.

- [ ] **Step 1: Write the end-to-end test** — in `e2e/app.spec.ts`:

```ts
test('creates a branch from a stash, at the commit it was made on', async () => {
  const repo = box.repo('game', { 'a.txt': 'one\n' })
  box.write(repo, { 'a.txt': 'mine\n', 'new.txt': 'new\n' })
  box.git(repo, 'stash', 'push', '--include-untracked', '-q', '-m', 'work')
  const base = box.git(repo, 'rev-parse', 'HEAD')
  box.write(repo, { 'a.txt': 'later\n' })
  box.git(repo, 'commit', '-qam', 'later')
  await open(repo)

  await page.locator('.graph-row.row-stash').click({ button: 'right' })
  await menuItem('Create branch from stash…').click()
  await page.locator('.modal input').first().fill('from-stash')
  await page.locator('.modal .btn-primary').click()

  await expect.poll(() => box.branch(repo)).toBe('from-stash')
  // While git drops the stash, refs/stash is half gone and git fails to list it: poll for an answer, not an error.
  await expect.poll(() => stashList(repo)).toBe('')
  expect(box.git(repo, 'rev-parse', 'HEAD')).toBe(base)
  expect(box.read(repo, 'a.txt')).toBe('mine\n')
  expect(box.read(repo, 'new.txt')).toBe('new\n')
})
```

- [ ] **Step 2: Build and run it**

Run (PowerShell): `Set-Location D:\REPOS\Leviathan; npm run build; npx playwright test -c e2e/playwright.config.ts -g "creates a branch from a stash"`
Expected: 1 passed. The app's window runs off screen and inactive (`LEVIATHAN_BACKGROUND_WINDOW`, set by `e2e/app.ts`).

- [ ] **Step 3: Documentation**

`CHANGELOG.md`, under `## [Unreleased]`:

```markdown
### Added

- **A branch from a stash**: *Create branch from stash…* in a stash's menu makes a branch at the commit the stash was made on, checks it out and brings the stash back there (what was staged in it staged again), then deletes it. Its changes apply without conflicts however far the branch moved since. Uncommitted changes in the way can be stashed or taken along, as for a merge, and Undo takes it all back in one step.
```

`README.md` line 40, the Stash bullet:

```markdown
- **Stash**: save (including untracked files), apply, pop, delete, or bring one back on a branch of its own, at the commit it was made on.
```

`docs/STATUS.md`, a bullet after the *Fixup into an older commit* one:

```markdown
- **Branch from a stash**: *Create branch from stash…* in `stashMenu` asks for a name (the dialog names the stash's base commit) and runs `stashBranch` through `runPastChanges` / `askOpWay`, recorded for undo with the stash's files. `stashBranch` (`repository.ts`) finds the stash by hash (a stash pushed to set changes aside moves the indexes), returns a `ChangesBlock` when uncommitted changes touch the stash's files (`stashTrackedClashes`, `stashUntrackedClashes`: `git stash branch` checks out before it applies, and a refused apply would leave the branch made) and runs `git stash branch` through `unlessBlocked` (a refused checkout leaves no branch). Code: `createBranchFromStash` in `actions.ts`.
```

- [ ] **Step 4: Full check**

Run (PowerShell): `Set-Location D:\REPOS\Leviathan; npm test; npm run typecheck; npm run format:check`
Expected: every test passes (939 + the new ones), typecheck clean, formatting clean (`npx prettier --write` on the files touched if not).

- [ ] **Step 5: Commit**

```bash
git add e2e/app.spec.ts CHANGELOG.md README.md docs/STATUS.md
git commit -m "test: create a branch from a stash in the app; docs"
```
