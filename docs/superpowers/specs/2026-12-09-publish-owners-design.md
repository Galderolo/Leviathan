# Publishing to an organization or group — design

**Date:** 2026-12-09. **Status:** approved by the user.

Publishing a repository (0.25.0, [design](2026-11-22-publish-repository-design.md)) creates the project in the
account's own namespace only (Bitbucket: in a workspace). This adds the choice of owner: one of the user's
organizations (GitHub, Gitea) or groups (GitLab, subgroups included).

## What the user sees

- **A new "Owner" field** in *Publish repository* and in the Welcome form's publish part, after the account:
  - The account's own namespace first, picked by default.
  - Then the organizations or groups, alphabetically. GitLab subgroups show their whole path (`studio/games`), and
    only groups where the user is at least Developer are listed.
- **Bitbucket** is unchanged: its *Workspace* field already does this (shown when there is more than one, required).
- **Only the account's own:** the field is hidden, as the workspace field is today with a single workspace.
- **The location line** under the name follows the owner: `github.com/studio/game`, `gitlab.com/studio/games/game`.
- **While the list loads** a dim line with a spinner says so. Publishing is not held back meanwhile: it goes to the
  owner picked, the account's own until the list is in.
- **Listing fails:** only the account's own namespace, the error on one line. Publishing to it still works.

## GitHub's new permission

- Listing a user's organizations (`GET /user/orgs`) needs `read:org` (or `user`) for OAuth and classic tokens;
  without it GitHub answers 403.
- The GitHub sign-in asks for `read:org` too (`GITHUB_SCOPES`), and the token page link has it ticked.
- **Accounts signed in before:** the 403 is no error. The list holds only the account's own, with a note: "To
  publish to your organizations, sign in to GitHub again in Settings → Accounts, or use a token with read:org."
- The same 403 from Gitea or GitLab (a token scoped without organizations) gives a provider-neutral note.
- **Organizations that restrict OAuth apps:** GitHub refuses the creation with its own message, which shows in the
  dialog like any refusal; the dialog stays open.

## Inside

- **`listProjectOwners(provider, host, token)`** (providers.ts) → `{ owners: { path, id? }[], refused }`:
  - GitHub: `GET /user/orgs?per_page=100` (`login`).
  - Gitea: `GET /user/orgs?limit=50` (`username`, or `name`).
  - GitLab: `GET /groups?min_access_level=30&per_page=100` (`full_path`, and `id` for creating).
  - All three page by page, up to 500 (Gitea's page size may be below the one asked: X-Total-Count says when to
    stop), duplicates dropped, sorted alphabetically.
  - Bitbucket: its workspaces, in the order they come today.
  - `refused`: the server answered 403 to the list (no read:org): owners empty.
- **`listAccountOwners(id)`** (IPC, replaces `listAccountWorkspaces`) → `{ owners: string[], refused }`: the paths
  only; GitLab's ids stay in the main process.
- **`PublishInput.owner`** (replaces `workspace`): a path from that list; missing or empty is the account's own
  (Bitbucket: required). `NewProject.owner`: `{ path, id? }`.
- **Before creating,** the main process lists the owners again and refuses one that is not in the list. That is
  also where GitLab's group id comes from.
- **Creating:**
  - GitHub and Gitea: `POST /orgs/{owner}/repos` (same body as `/user/repos`; Gitea's `default_branch` too).
  - GitLab: `POST /projects` with `namespace_id`.
  - Bitbucket: as today, `POST /repositories/{workspace}/{slug}`.
- `projectLocation(account, owner, name)`: the owner when there is one, otherwise the account's username.

## Testing

- **Providers (fetch stubbed):**
  - Listing per provider: paging, sorting, GitLab's ids, Gitea's `username`/`name`, the 403 refusal (and that any
    other error is thrown).
  - Creating in an organization or group per provider.
- **Main publish:** the owner reaches `createProject` with its id. One that is not listed is refused before anything
  is created.
- **Shared:** `projectLocation` with an owner.
- **Scopes:** `GITHUB_SCOPES` and the token page link have `read:org`.
- **End to end:** GitHub faked in the main process (as the pull request test does):
  - The Owner field lists the user and an organization.
  - The location line follows the owner picked.
  - Publishing creates through `/orgs/{org}/repos` and adds the answer as `origin`.
  - A 403 on the list shows the sign-in-again note and no field.

## Out of scope

- Telling ahead whether the user may create projects in an organization or group (GitHub's member privileges,
  GitLab's project creation level, Gitea's team rights). The server refuses with its own message.
- Bitbucket projects inside a workspace.
