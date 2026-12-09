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
