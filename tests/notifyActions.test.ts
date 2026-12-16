import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_SETTINGS, type PullRequest, type RepoState } from '../src/shared/types'

let clock = 1_000_000
vi.spyOn(Date, 'now').mockImplementation(() => clock)
const head = { branch: 'main', hash: 'h1', detached: false, upstream: 'origin/main', ahead: 0, behind: 0 }
const originMain = {
  name: 'origin/main',
  fullName: 'refs/remotes/origin/main',
  type: 'remote',
  hash: 'h9',
  remote: 'origin'
}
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
  notify: vi.fn(async () => true),
  // Switching tabs saves them.
  saveSettings: vi.fn(async () => useStore.getState().settings)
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
