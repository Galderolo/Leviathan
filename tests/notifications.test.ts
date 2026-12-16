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
