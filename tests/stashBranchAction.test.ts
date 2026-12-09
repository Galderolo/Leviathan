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
