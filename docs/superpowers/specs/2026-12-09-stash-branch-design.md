# Create a branch from a stash

Date: 2026-12-09. Status: design approved, plan next.

## Goal

Bring a stash back on a branch of its own, started at the commit the stash was made on, so its changes apply without
conflicts however far the current branch has moved since. Git's own `git stash branch` does the work.

Out of scope: picking another start point (that is *Apply* or *Pop* after a checkout), keeping the stash after it is
restored.

## What the user sees

- **Menu item** in `stashMenu` (`src/renderer/src/menus.ts`), between *Pop stash* and the separator before *Delete stash*:
  "Create branch from stash…" / "Crear rama desde el stash…". The menu is the same in the side panel and on the stash's
  row in the graph.
- **Dialog** (`formDialog`): title "Create branch from stash", one field, the branch name (placeholder
  `feature/my-change`), and a line saying where it starts: the short hash and subject of the stash's base commit.
  Confirm button "Create". An empty name does nothing; a name that is taken or not valid fails with the message
  `assertBranchName` already gives.
- **Done:** the new branch is checked out, the stash's changes are back (what was staged in it is staged again, its
  untracked files are back), and the stash is gone from the list. The changes view is shown (`selectWip`).
- **Uncommitted changes** of the working tree go along to the new branch, as in any checkout. When they are in
  the way, either of the checkout or of the stash's own files, nothing is done and the usual dialog of merge and squash merge comes (`askOpWay`): *Stash them* or *Take them
  along*, then it runs again. *Take them along* stashes them, creates the branch from the picked stash, and pops them
  on the new branch.
- **Conflicts** while restoring (not expected at the stash's own base, but git may report them): git keeps the stash;
  a toast says so, as after *Pop*, and the conflicts are shown.
- **Undo:** one step: back to the previous branch, the new branch deleted, the files as they were, the stash back in
  the list. Redo does it again.

## Main process

### `stashBranch(repo, name, hash): Promise<ChangesBlock | null>` in `src/main/git/repository.ts`

The stash is named by its commit `hash` alone: `runPastChanges` may push a stash of its own before running the
operation again, which moves every index down by one.

1. `assertBranchName(repo, name)`; `assertSafeArg(hash, 'commit')`.
2. Find the stash's index: `git stash list --format=%H`, the line equal to `hash`. None: throw "The stash list changed.
   Refresh and try again." (the message of `verifiedStashRef`).
3. Look for uncommitted changes in its way, before git changes anything (`git stash branch` checks out first and
   applies second: a refused apply would leave the branch made and checked out):
   - `changed`: `stashTrackedClashes(repo, index, hash)`, the files the stash changes that have uncommitted changes;
   - `untracked`: `stashUntrackedClashes(repo, index, hash)`, the stash's untracked files that exist now.
   Either not empty: return `{ message, changed, untracked, folders: [], all: false }`, `message` saying the stash's
   files have uncommitted changes.
4. `unlessBlocked(repo, ['stash', 'branch', name, 'stash@{<index>}'])`: a checkout refused for changes in its way comes
   back as its `ChangesBlock` with nothing done (checked: git then leaves no branch behind).

`git stash branch` checks out `-b <name> <stash>^1`, applies with `--index`, and drops the stash only when that
succeeds.

Wired as usual: `ipc.ts`, `src/shared/api.ts` (`stashBranch(repo: string, name: string, hash: string)`), the preload
bridge.

## Renderer

`createBranchFromStash(path, stash)` in `src/renderer/src/actions.ts`:

1. The dialog above; the base commit's subject from the loaded commits when there, else the short hash alone.
2. `runPastChanges(path, () => api.stashBranch(path, name, stash.hash), { label: t('undo.stashBranch', { name }),
   paths, ask: (block) => askOpWay(t('dlg.whatStashBranch', { name }), block), quiet })`, `paths` the stash's files
   (`api.stashPaths`), for undo to bring them back.
3. `quiet` notes conflicts left by the restore, as `restoreStash` does: then the toast `toast.stashConflicts`.
4. Done: `selectWip(path)`.

New strings in `en.ts` and `es.ts`: `menu.stashBranch`, `dlg.stashBranchTitle`, `dlg.stashBranchStart`,
`dlg.whatStashBranch`, `undo.stashBranch`, and the main-process message of step 3 if it is shown.

## Tests

- `tests/` (vitest, real git repositories, as the other stash tests):
  - the branch starts at the stash's base commit although HEAD moved on, is checked out, has the stash's tracked,
    staged and untracked changes back (staged ones staged), and the stash is gone;
  - a stash found by hash after another stash was pushed on top;
  - a taken name, and a stash no longer in the list, throw;
  - a tracked file with uncommitted changes that the stash also changes, and an untracked file that the stash also
    has: a `ChangesBlock`, nothing changed (no branch, HEAD and stash list as before);
  - changes in the way of the checkout only: a `ChangesBlock`, and no branch left behind.
- Undo (the undo tests' harness): undo brings back branch, files and stash; redo does it again.
- End-to-end (Playwright): from a stash's menu in the side panel, *Create branch from stash…*, type a name, the new
  branch is current, the changes are there and the stash is gone.
