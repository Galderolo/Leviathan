import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'

// The accounts module runs in Electron's main process: stand in for the parts it uses.
const userData = mkdtempSync(join(tmpdir(), 'leviathan-login-'))
vi.mock('electron', () => ({
  app: { getPath: () => userData },
  BrowserWindow: { getAllWindows: () => [] },
  safeStorage: {
    isAsyncEncryptionAvailable: async () => true,
    getSelectedStorageBackend: () => 'dpapi',
    encryptStringAsync: async (text: string) => Buffer.from(text.split('').reverse().join('')),
    decryptStringAsync: async (data: Buffer) => ({
      result: data.toString().split('').reverse().join(''),
      shouldReEncrypt: false
    })
  }
}))

const TOKEN = 'gho_from_device_flow'
let currentToken = TOKEN
let lastAuth: string | undefined
let authorized = false
// Holds the code request until released, to cancel while GitHub has not answered yet.
let codeGate: Promise<void> | null = null
let pollInterval = 0
let polls = 0
/** What GitHub adds to a token that expires (an app with expiring tokens), and its answer to a renewal. */
let expiring: Record<string, unknown> = {}
let renewed: Record<string, unknown> = {}
let renewals: Record<string, string>[] = []
vi.stubGlobal('fetch', async (url: string, init?: { headers?: Record<string, string>; body?: string }) => {
  const json = (body: unknown) => ({ ok: true, status: 200, json: async () => body })
  if (url === 'https://github.com/login/device/code') {
    if (codeGate) await codeGate
    return json({
      device_code: 'secret-device-code',
      user_code: 'WXYZ-9876',
      verification_uri: 'https://github.com/login/device',
      expires_in: 900,
      interval: pollInterval
    })
  }
  if (url === 'https://github.com/login/oauth/access_token') {
    const form = Object.fromEntries(new URLSearchParams(init?.body))
    if (form.grant_type === 'refresh_token') {
      renewals.push(form)
      if (typeof renewed.access_token === 'string') currentToken = renewed.access_token
      return json(renewed)
    }
    polls++
    return json(authorized ? { access_token: currentToken, ...expiring } : { error: 'authorization_pending' })
  }
  lastAuth = init?.headers?.Authorization
  if (url.startsWith('https://api.github.com/user/repos')) return json([])
  if (url === 'https://api.github.com/user' && init?.headers?.Authorization === `Bearer ${currentToken}`) {
    return json({ login: 'ana', id: 7, name: 'Ana' })
  }
  return { ok: false, status: 404, json: async () => ({}) }
})

const accounts = await import('../src/main/accounts')
const { GITHUB_CLIENT_ID } = await import('../src/shared/providers')

beforeEach(() => {
  authorized = false
  codeGate = null
  pollInterval = 0
  polls = 0
  currentToken = TOKEN
  expiring = {}
  renewed = {}
  renewals = []
  for (const a of accounts.listAccounts()) accounts.removeAccount(a.id)
})
afterAll(() => rmSync(userData, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }))

describe('signing in to GitHub from the browser', () => {
  it('shows a code, then adds the account once it is authorized', async () => {
    const started = await accounts.startGitHubLogin()
    expect(started).toEqual({
      userCode: 'WXYZ-9876',
      verificationUri: 'https://github.com/login/device',
      expiresIn: 900
    })
    expect(JSON.stringify(started)).not.toContain('secret-device-code')
    setTimeout(() => (authorized = true), 30)
    const account = await accounts.finishGitHubLogin()
    expect(account).toMatchObject({ provider: 'github', host: 'github.com', username: 'ana' })
    expect(JSON.stringify(account)).not.toContain(TOKEN)
    expect(accounts.listAccounts().map((a) => a.username)).toEqual(['ana'])
  })

  it('adds nothing when cancelled while waiting', async () => {
    await accounts.startGitHubLogin()
    const finishing = accounts.finishGitHubLogin()
    setTimeout(() => accounts.cancelGitHubLogin(), 30)
    await expect(finishing).rejects.toThrow(/cancelled/i)
    expect(accounts.listAccounts()).toEqual([])
  })

  it('cancels a previous sign-in when a new one starts', async () => {
    await accounts.startGitHubLogin()
    const first = accounts.finishGitHubLogin()
    await accounts.startGitHubLogin()
    await expect(first).rejects.toThrow(/cancelled/i)
    authorized = true
    expect((await accounts.finishGitHubLogin()).username).toBe('ana')
  })

  it('signing in again renews the token of the account instead of adding it twice', async () => {
    authorized = true
    await accounts.startGitHubLogin()
    const first = await accounts.finishGitHubLogin()
    await accounts.updateAccount(first.id, { name: 'Ana (personal)' })
    currentToken = 'gho_renewed_token'
    await accounts.startGitHubLogin()
    const again = await accounts.finishGitHubLogin()
    expect(again.id).toBe(first.id)
    expect(accounts.listAccounts()).toEqual([{ ...first, name: 'Ana (personal)' }])
    await accounts.listAccountRepos(first.id)
    expect(lastAuth).toBe('Bearer gho_renewed_token')
  })

  it('cancelling while the code is being requested stops the sign-in', async () => {
    let release!: () => void
    codeGate = new Promise((resolve) => (release = resolve))
    const starting = accounts.startGitHubLogin()
    await new Promise((resolve) => setTimeout(resolve, 20))
    accounts.cancelGitHubLogin()
    release()
    await expect(starting).rejects.toThrow(/cancelled/i)
    await expect(accounts.finishGitHubLogin()).rejects.toThrow(/no sign-in/i)
    expect(polls).toBe(0)
  })

  it('stops waiting as soon as it is cancelled', async () => {
    pollInterval = 5
    await accounts.startGitHubLogin()
    const finishing = accounts.finishGitHubLogin()
    const cancelledAt = Date.now() + 20
    setTimeout(() => accounts.cancelGitHubLogin(), 20)
    await expect(finishing).rejects.toThrow(/cancelled/i)
    expect(Date.now() - cancelledAt).toBeLessThan(500)
    expect(polls).toBe(0)
  })

  it('renews a token that expires before using it, and keeps the renewed one', async () => {
    // Expires within the renewal margin: the next use renews it.
    expiring = { expires_in: 60, refresh_token: 'ghr_first', refresh_token_expires_in: 15897600 }
    authorized = true
    await accounts.startGitHubLogin()
    const account = await accounts.finishGitHubLogin()
    renewed = { access_token: 'gho_renewed', expires_in: 28800, refresh_token: 'ghr_second' }
    await accounts.listAccountRepos(account.id)
    expect(lastAuth).toBe('Bearer gho_renewed')
    expect(renewals).toEqual([{ client_id: GITHUB_CLIENT_ID, grant_type: 'refresh_token', refresh_token: 'ghr_first' }])
    await accounts.listAccountRepos(account.id)
    expect(renewals).toHaveLength(1)
    expect(lastAuth).toBe('Bearer gho_renewed')
  })

  it('a renewal GitHub refuses is the server refusing the token, not a token unreadable here', async () => {
    expiring = { expires_in: 60, refresh_token: 'ghr_revoked' }
    authorized = true
    await accounts.startGitHubLogin()
    const account = await accounts.finishGitHubLogin()
    renewed = { error: 'bad_refresh_token' }
    await expect(accounts.listAccountRepos(account.id)).rejects.toThrow(/sign in again/)
    expect(await accounts.accountTokenState(account.id)).toEqual({ readable: true, reason: null })
  })

  it('cannot finish without starting', async () => {
    await expect(accounts.finishGitHubLogin()).rejects.toThrow(/no sign-in/i)
  })
})
