# Publishing to an organization or group — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let *Publish repository* (and the Welcome form) create the project in one of the user's organizations
(GitHub, Gitea) or groups (GitLab), not only in the account's own namespace.

**Architecture:**
- The provider client gains `listProjectOwners`, and `createProject` takes an owner. Bitbucket's workspaces become
  its owners, so one list serves all four providers.
- The main process lists the owners for the renderer, and again before creating, to check the pick and to find
  GitLab's group id.
- The renderer's publish hook loads the owners of any provider and shows an *Owner* select (*Workspace* on Bitbucket).

**Tech Stack:** Electron, TypeScript, React, vitest (node, fetch stubbed), Playwright e2e.

Spec: [2026-12-09-publish-owners-design.md](../specs/2026-12-09-publish-owners-design.md).

## Global Constraints

- Comments, strings and docs in plain English; UI strings in `en.ts` and `es.ts`.
- No `Co-Authored-By` or other attribution in commits.
- Run vitest from PowerShell after `Set-Location D:\REPOS\Leviathan`: `npx vitest run <file>`.
- Before merging, all of these pass: `npm run typecheck`, `npx prettier --check .`, the full vitest run, and the e2e
  test.
- Owner paths go into URLs only through `encodeURIComponent`.

---

### Task 1: Shared types and the provider client

**Files:**
- Modify: `src/shared/publish.ts` (`NewProject`, `PublishInput`, `projectLocation`, new `ProjectOwner`,
  `AccountOwners`)
- Modify: `src/main/accounts/providers.ts` (`listProjectOwners`, `createProject`)
- Test: `tests/providerClient.test.ts`, `tests/publish.test.ts`

**Interfaces:**
- Produces:
  - `interface ProjectOwner { path: string; id?: number }`
  - `interface AccountOwners { owners: string[]; refused: boolean }`
  - `NewProject.owner?: ProjectOwner`, replacing `workspace`.
  - `PublishInput.owner?: string`, replacing `workspace`.
  - `listProjectOwners(provider, host, token, fetchFn?): Promise<{ owners: ProjectOwner[]; refused: boolean }>`
  - `projectLocation(account, owner: string, name)`

- [ ] **Step 1: Failing tests.** In `tests/providerClient.test.ts`, `describe('listProjectOwners')`:
  - GitHub: `https://api.github.com/user/orgs?per_page=100` → `[{login:'zeta'},{login:'Alpha'}]` gives
    `[{path:'Alpha'},{path:'zeta'}]`, `refused: false`.
  - GitHub 403 on that URL gives `{ owners: [], refused: true }`; a 500 throws.
  - GitLab: `/groups?min_access_level=30&per_page=100`, a full page of 100, then `&page=2` with one more. Gives 101
    owners with their ids; a group without a numeric id is dropped.
  - Gitea: `/user/orgs?limit=50` with header `x-total-count: 3` and two rows, then `&page=2` with one. Reads
    `username`, else `name`.
  - Bitbucket: the workspaces, in their order.
  - `other`: `{ owners: [], refused: false }`, nothing asked.

  In `describe('createProject')`:
  - GitHub with `owner: { path: 'studio' }` posts to `/orgs/studio/repos`.
  - Gitea with an owner posts to `/orgs/studio/repos` with `default_branch`.
  - GitLab with `owner: { path: 'studio/games', id: 42 }` posts `namespace_id: 42`.
  - Bitbucket takes `owner: { path: 'team' }` where it took `workspace: 'team'`. That test and the
    admin-permission test change to `owner`.

  In `tests/publish.test.ts`: `projectLocation(github ana, 'studio', 'game')` is `github.com/studio/game`.
- [ ] **Step 2:** Run `npx vitest run tests/providerClient.test.ts tests/publish.test.ts`. Expected: FAIL
  (`listProjectOwners` not exported, wrong URLs).
- [ ] **Step 3: Implement.**
  - `src/shared/publish.ts`:
    ```ts
    /** Where a project can be created: an organization, a group (GitLab: `id`, to create in it) or a workspace. */
    export interface ProjectOwner { path: string; id?: number }
    /** An account's owners for the renderer: paths only. `refused`: the server would not list them with the token. */
    export interface AccountOwners { owners: string[]; refused: boolean }
    ```
    - In `NewProject`, `workspace?: string` becomes `owner?: ProjectOwner`.
    - In `PublishInput`, it becomes `owner?: string`.
    - `projectLocation`: `${host}/${owner || username}/${name}` (Bitbucket unchanged).
  - `src/main/accounts/providers.ts`:
    - `allRows(provider, host, path, size, token, fetchFn, max)` pages with `&page=N`. It stops on a page shorter
      than `size`, or at Gitea's `x-total-count`.
    - `OWNERS_MAX = 500`.
    - `listProjectOwners`:
      - Catches `/rejected the token \(403\)/` as `refused`.
      - Drops duplicates.
      - Sorts with `localeCompare(…, undefined, { sensitivity: 'base' })`; Bitbucket is not sorted.
    - `createProject`:
      - GitHub and Gitea post to `owner ? '/orgs/' + encodeURIComponent(owner.path) + '/repos' : '/user/repos'`.
      - GitLab adds `namespace_id: owner.id` when there is an owner.
      - Bitbucket uses `input.owner?.path`.
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: list the organizations and groups a project can be created in`.

### Task 2: GitHub asks for read:org

**Files:**
- Modify: `src/shared/providers.ts:46,88`
- Test: `tests/providers.test.ts:32,70`

- [ ] **Step 1:** Tests expect:
  - The token page URL `...scopes=repo,workflow,read:user,read:org&description=Leviathan`.
  - The scopes `['read:org', 'read:user', 'repo', 'workflow']`.
- [ ] **Step 2:** Run `npx vitest run tests/providers.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Set `GITHUB_SCOPES = 'repo workflow read:user read:org'` and update the URL. The comment says
  `read:org` lists the organizations to publish to.
- [ ] **Step 4:** Run it again. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: ask GitHub for read:org, to list the organizations`.

### Task 3: Main process — listing for the renderer, checking before creating

**Files:**
- Modify: `src/main/accounts/index.ts:276-281` (`listAccountWorkspaces` → `listAccountOwners`)
- Modify: `src/main/publish.ts` (validate `owner`, resolve it from the list)
- Modify: `src/shared/api.ts:253-254,509`, `src/main/ipc.ts:246`
- Test: `tests/publishRepository.test.ts`

**Interfaces:**
- Consumes: `listProjectOwners`, `ProjectOwner`, `AccountOwners` (Task 1).
- Produces: `api.listAccountOwners(id): Promise<AccountOwners>`.

- [ ] **Step 1: Failing tests.** The providers mock gains `listProjectOwners: vi.fn()`, which by default resolves
  `{ owners: [{ path: 'studio' }, { path: 'studio/games', id: 42 }], refused: false }`.
  - Without an owner, nothing is listed and `createProject` gets `owner: undefined`.
  - `owner: 'studio/games'` reaches `createProject` as `{ path: 'studio/games', id: 42 }`.
  - `owner: 'elsewhere'` is refused (`/cannot create a repository in elsewhere/`) and `createProject` is not called.
  - Bitbucket without an owner: `/workspace/`, as before.
  - `owner: 5` is refused as `Invalid repository to publish`.
- [ ] **Step 2:** Run `npx vitest run tests/publishRepository.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `validInput` takes `owner` as undefined or a string.
  - `publish()` runs this after `publishingAccount`:
    ```ts
    const wanted = input.owner?.trim() ?? ''
    if (account.provider === 'bitbucket' && !wanted) throw new Error('Pick the Bitbucket workspace the repository goes to')
    let owner: ProjectOwner | undefined
    if (wanted) {
      const { owners } = await listProjectOwners(account.provider, account.host, token)
      owner = owners.find((o) => o.path === wanted)
      if (!owner) throw new Error(`This account cannot create a repository in ${wanted}: it is not among its organizations, groups or workspaces`)
    }
    ```
    Then it passes `owner` to `createProject`.
  - `listAccountOwners(id)`:
    - `other` gives `{ owners: [], refused: false }`.
    - Otherwise it calls `listProjectOwners` with `freshToken` and maps the owners to their paths.
  - The API interface, the allow table and the IPC take the new name.
- [ ] **Step 4:** Run it again. Expected: PASS. Then `npm run typecheck`: the renderer fails until Task 4.
- [ ] **Step 5:** Commit together with Task 4 (the renderer does not compile in between).

### Task 4: Renderer — the Owner field

**Files:**
- Modify: `src/renderer/src/components/PublishDialog.tsx` (`usePublishChoice`, `PublishFields`)
- Modify: `src/renderer/src/i18n/en.ts`, `es.ts`

- [ ] **Step 1: Implement.**
  - `Workspaces` becomes
    `Owners = none | loading | ready { paths: string[]; refused: boolean } | error { message }`.
  - It is loaded for any account while `enabled`, through `api.listAccountOwners`.
  - Bitbucket:
    - Choices: the paths. The first is the default; Publish is blocked without one, as today.
    - Its loading, error and "no workspace" texts stay.
  - Other providers:
    - Choices: `''` (the account's own, labelled with the username), then the paths. The default is `''`.
    - Field labelled `publish.owner`, shown when there is a path.
    - Loading line `publish.loadingOwners`.
    - Error on a `publish-problem` line; Publish is not blocked by it.
    - `refused` shows a dim line: `publish.ownersRefusedGithub` on GitHub, otherwise `publish.ownersRefused`.
  - `PublishState`: `workspace`/`setWorkspace`/`workspaces` become `owner`/`setOwner`/`owners`. `input` carries
    `owner` when it is not `''`.
  - The location line: `projectLocation(account, publish.owner, name)`.
  - The strings:
    - `publish.owner`: 'Owner' / 'Propietario'.
    - `publish.loadingOwners`: 'Loading your organizations…' / 'Cargando tus organizaciones…'.
    - `publish.ownersRefusedGithub`: 'To publish to your organizations, sign in to GitHub again in Settings →
      Accounts, or use a token with read:org.' / 'Para publicar en tus organizaciones, vuelve a iniciar sesión con
      GitHub en Ajustes → Cuentas, o usa un token con read:org.'
    - `publish.ownersRefused`: 'To publish to your organizations or groups, the account needs a token that can list
      them (Settings → Accounts).' / 'Para publicar en tus organizaciones o grupos, la cuenta necesita un token que
      pueda verlos (Ajustes → Cuentas).'
- [ ] **Step 2:** Run `npm run typecheck` and the full vitest run. Expected: PASS.
- [ ] **Step 3:** Commit: `feat: pick the organization or group a repository is published to`.

### Task 5: End to end and docs

**Files:**
- Test: `e2e/app.spec.ts`, after 'an account without an API cannot publish a repository'.
- Modify: `CHANGELOG.md` (Unreleased, Added), `README.md` (the publish bullet), `docs/STATUS.md` (a bullet after
  "Branch from a stash").

- [ ] **Step 1: The e2e test.**
  - Skip on a Linux CI runner without a keyring.
  - Fake `globalThis.fetch` in the main process:
    - `GET https://api.github.com/user` → `{ login: 'ana', id: 5, name: 'Ana' }`.
    - `GET https://api.github.com/user/orgs?per_page=100` → `[{ login: 'studio' }]`.
    - `POST https://api.github.com/orgs/studio/repos` →
      `{ full_name: 'studio/game', clone_url: <a bare repo path>, html_url: 'https://github.com/studio/game' }`.
  - Add the account with `window.leviathan.addAccount`, reload, open a repository without remotes and press Push.
  - The Owner select:
    - Has `['', 'studio']`.
    - With 'studio' picked, the dialog shows `github.com/studio/game`.
    - Publish: the POST went to `/orgs/studio/repos`, and `origin` is the bare repo.
  - Then the fake answers the orgs list with 403. A new repository's dialog shows the sign-in-again note and no
    Owner field.
- [ ] **Step 2:** Build, then run the test with Playwright, the window off screen.
- [ ] **Step 3: Docs.**
  - CHANGELOG: **Publishing to an organization or group**. It says that GitHub sign-ins now ask for `read:org`, and
    that accounts signed in before must sign in again to see their organizations.
  - README and STATUS: matching bullets.
- [ ] **Step 4:** Prettier, typecheck, the full vitest run. Commit: `test: publish to an organization in the app; docs`.
