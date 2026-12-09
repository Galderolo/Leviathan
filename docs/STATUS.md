# Development status

Snapshot of where Leviathan stands and what comes next, so a new working session can pick up without digging through history. Last updated: 2026-12-09, with 0.25.1 released (939 tests, 78 end-to-end). Work goes on `feat/…` / `fix/…` branches pushed to GitHub and merged into `main` with a merge commit.

For long-term ideas see [ROADMAP.md](ROADMAP.md); for user-facing changes see [CHANGELOG.md](../CHANGELOG.md).

**Name.** The app shows as *Git Leviathan* (after 0.19.0): Windows' Start search finds apps by the start of each word of their name, so both "git" and "lev" find it. Only what people see changed: the shortcuts (`nsis.shortcutName`, renamed in place on update), the uninstall entry, the installers' file names, the macOS display name (`CFBundleDisplayName`), the Linux menu entry, the window title and the app's texts. `productName`, `appId`, the executable, the install and user data folders (`%APPDATA%\Leviathan`), the `leviathan` command, the GitHub repository and the OAuth apps' names stay Leviathan, so updates land on the same install and keep settings and accounts (on macOS the token key lives in the keychain under the app's name).

## Released

| Version | Date | Highlights |
|---|---|---|
| 0.1.0 | 2026-10-21 | Graph, staging (files, hunks, lines), commit, branches, merge/rebase, pull/push, stash, tags, clone/init |
| 0.2.0 | 2026-10-21 | Accounts (encrypted tokens, per-repo identity and HTTPS auth), fetch button, branch start point, branch dates |
| 0.3.0 | 2026-10-21 | Undo/redo, conflict editor, interactive rebase, pull requests, pull without checkout, unpushed-commit marks, new icon (no macOS installers) |
| 0.3.1 | 2026-10-22 | Same app as 0.3.0, with the macOS installers |
| 0.4.0 | 2026-10-22 | Sign in with GitHub, multi-file selection, close pull requests, file history and blame, word highlights and side-by-side diffs |
| 0.5.0 | 2026-10-22 | Automatic updates from the GitHub releases, graph focus (hide/solo branches, branch highlight, PR badges) |
| 0.6.0 | 2026-10-22 | Git LFS: tracked files, locks (mine / others, force unlock), patterns, warnings for big or non-LFS staged files, setup |
| 0.7.0 | 2026-10-22 | Big repositories (virtual file lists, ahead/behind cache, index stat refresh, ignored-folder churn), Ctrl+P / Ctrl+L, push after commit |
| 0.8.0 | 2026-10-22 | Submodules (state, update, open, commit lists in diffs, clone with them), side panel keeps folders collapsed |
| 0.8.1 | 2026-10-22 | Fixes: branch highlight follows the branch after a pull; submodule folders compared by real path |
| 0.9.0 | 2026-10-22 | What's new (release notes from GitHub or bundled), update checks every 30 min and on focus, no refresh while git holds the index |
| 0.9.1 | 2026-10-22 | Polish: clear buttons on search boxes, SSH keys folded, discard on submodules, LFS without git-lfs, lockable confirmation |
| 0.9.2 | 2026-10-22 | Graph column keeps room for six lanes; a release still being published is not an update error |
| 0.9.3 | 2026-10-22 | Resizable BRANCH / TAG and GRAPH columns (remembered), wide graphs scroll sideways |
| 0.9.4 | 2026-10-23 | Fixes: conflict stops are not errors, checkout shows what came along, Push counts unpushed commits, stashes list untracked files |
| 0.10.0 | 2026-10-23 | External editor, diff and merge tools, `leviathan .` from a terminal, one window per profile, discard asks with a count |
| 0.11.0 | 2026-10-23 | Sign in with GitLab, stash some files, Settings in sections saved at once |
| 0.12.0 | 2026-10-23 | Bitbucket Cloud accounts and pull requests, stash mine and apply, VS Code as diff/merge tool fixed |
| 0.13.0 | 2026-10-23 | Pull request review in the app, rebase drag and drop and edit, syntax highlighting, pull and push when a push is refused, editors found off the PATH, LFS servers without locks |
| 0.14.0 | 2026-10-23 | Security: no program is started from a repository folder on Windows; choose the terminal, folder history, merge methods the project allows |
| 0.15.0 | 2026-10-26 | Reorder tabs by dragging, commits to pull and push on each tab, whole file in diffs |
| 0.15.1 | 2026-10-26 | Security: SSH key passphrase off ssh-keygen's command line; background fetch no longer clashes with pull/push; asks before whole-file conflict takes and drop checkout-merge; rebase stop reasons; history/blame say when cut short; dialogs keep fast typing |
| 0.16.0 | 2026-10-26 | Edit conflicts by hand, pick the commit identity (the owning account's by default), blame before a change, optional avatars from every provider and Gravatar, SSH aliases recognised, async safeStorage |
| 0.17.0 | 2026-10-27 | Keyboard shortcuts (Space stages, arrows go through files), install git-lfs from the app, graph columns hidden, moved and resized, commit message template, narrow windows keep the graph; two polish batches of fixes |
| 0.18.0 | 2026-10-28 | Settings per repository: auto-fetch, pull mode, push after commit, commits loaded, avatars, editor, terminal and diff tool |
| 0.18.1 | 2026-10-28 | Settings per repository keep only what depends on the project (terminal and avatars general again), apart at the bottom of Settings |
| 0.19.0 | 2026-10-28 | A terminal inside the app (one per repository), change marks beside the diff's scrollbar, polish batch 4 (LFS beside other tools' hooks, installer messages, stopping file history and blame, settings saved while Windows holds the file), resolving a conflict no longer closes the next file |
| 0.20.0 | 2026-10-28 | The app shows as Git Leviathan (shortcuts renamed on update; folders, settings and accounts unchanged) |
| 0.21.0 | 2026-10-29 | Images in the diff (TGA too, Git LFS ones, conflicted ones, swipe and overlay), a dialog for uncommitted changes in the way of a checkout, pull, merge, rebase, cherry-pick or revert, interactive rebase with merges, deleting branches whose remote branch is gone, undo for discards and stashes, several consoles in the terminal, polish batches 5 and 6 |
| 0.22.0 | 2026-11-03 | Conflict editor coloured as a diff (folds, marks by the scrollbar, Alt+↑/↓), compare commits / branches / a commit with my changes, squash merge, several commits cherry-picked or reverted at once, worktrees, the local-changes dialog for the interactive rebase and Checkout and merge, Push right after opening asks where to publish |
| 0.22.1 | 2026-11-04 | A token the server refused is explained, with *Sign in again*; a stored token that cannot be read says why |
| 0.23.0 | 2026-11-04 | Signed commits (shown verified or not, signing set per repository or for all), search in the changes (`git log -S`), reflog to get lost commits back, guided bisect; Windows OpenSSH asks for passphrases, interactive rebase with merges opens with uncommitted changes, compare with my changes lists untracked files |
| 0.23.1 | 2026-11-05 | Updates offered while the next version is being built, the question about a new SSH host whole again on Windows, a bisect whose good commit comes after the bad one, interactive rebase with merges and `rebase.updateRefs`, compare leaves out a repository inside the working tree |
| 0.24.0 | 2026-11-14 | Fixup: add the staged changes to an older commit from its menu; undo of a rebase, cherry-pick or revert that stopped part way, undo and redo all or nothing, the squashed messages of a commit that ends up empty kept, every Gitea pull request listed, faster changed files with many LFS locks, a repository keeps its account whatever the case of its path on Windows, the Linux AppImage keeps its place when it updates |
| 0.25.0 | 2026-11-22 | Publish a repository made on this computer to a GitHub, GitLab, Bitbucket or Gitea account: Push creates the project, adds it as origin and pushes; also from New repository |
| 0.25.1 | 2026-12-09 | Security: a file name with a double quote, opened in an editor started by a batch file (VS Code's `code.cmd`), can no longer run commands on Windows (cross-spawn 7.1.2) |

All are published as pre-releases on GitHub. The 0.2.0 release has no Linux installers: the three build jobs ran in parallel and the Linux one most likely uploaded to a second draft release. The 0.3.0 release has no macOS installers: it was published while the macOS build was still waiting for a runner, and that build only uploaded into drafts. Since 0.3.1 the builds keep their installers as artifacts and a last job uploads them all and publishes, whatever the state of the release.

## Done in 0.3.0

All of these went through a final whole-branch review; Critical and Important findings were fixed with a failing test first.

- **Undo / redo** (Ctrl+Z / Ctrl+Shift+Z): commits, amends, checkouts, branch and tag changes, merges, rebases, cherry-picks, reverts, resets, pulls, and discards (files, hunks, all changes) and stashes (save, apply, pop, delete). Discards and stashes are recorded with a copy of the files they touch (`getSnapshot(repo, paths)`, or `getSnapshot(repo, 'changes')` for those of everything: every change git sees at that moment, as the last refresh may have missed some; their bytes as blobs, `hash-object -w --no-filters`, and their index entries) and the stash list; applying writes them back (`unpack-file`, `update-index --index-info`) and drops or stores stashes again (`stash store`). Files over 50 MB (`UNDO_FILE_MAX`) and symlinks get no copy: then nothing is recorded and the app says so. It refuses to undo while an operation is in progress, keeps branch settings (upstream) when branches are deleted, created or renamed, and undoing a merge commit brings the merge back. Code: `src/shared/undo.ts`, `applyChange` / `getSnapshot` in `src/main/git/repository.ts`, `src/renderer/src/undoStack.ts`.
- **Conflict editor**: current and incoming versions side by side or one over the other (the diff's layout setting), choices per block or the whole file (including deletions and submodules). The file is drawn as a diff of its two sides (`conflictLayout` in `src/renderer/src/conflictLayout.ts`: common lines as context, the current side as removed lines, the incoming one as added, numbered in each version), so it is highlighted and its changed words marked as a diff is; common lines farther than 3 from a conflict fold away. It opens at the first conflict; "Conflict 1 of 3" with arrows and Alt+↑/↓ go from one to the next, and `ChangeRuler` marks the blocks by the scrollbar (orange, green once resolved). Files over 2 MB or not in UTF-8 can only take a side, and a save is refused if the file changed since it was opened. Code: `src/shared/conflicts.ts`, `components/ConflictView.tsx`.
- **Interactive rebase**: right-click a commit → reorder (arrows, Alt+↑/↓ or drag by the grip), reword, edit, squash, fixup, drop. `edit` makes git stop without an error after applying the commit: git leaves `rebase-merge/amend`, which `getState` reports as `editing`; the app then shows the banner (the WIP row stays while any operation is in progress, `wipShown`) and the user amends and continues (0.13.0). No editor is ever opened; the todo list and messages are prepared in `<gitdir>/leviathan-rebase/` and applied with `GIT_SEQUENCE_EDITOR=cp`. With merges in the range, git's own `--rebase-merges` list is the plan: `rebaseScript` lets git make it with an editor that copies it and fails, in a throwaway clone sharing the objects with nothing checked out (a sparse checkout of nothing), so uncommitted changes here do not stop it and nothing here changes; hooks are off for it, `parseRebaseScript` reads it, and `planRebaseWithMerges` keeps its `label` / `reset` / `merge -C` lines and plans each run of a branch's commits as `planRebase` plans a whole rebase. The dialog then shows the merges as fixed rows and a dashed line where a merged branch starts; commits are not moved (a squash or fixup melds only into a commit of its own branch, `rebaseProblemWithMerges`). Code: `src/shared/rebase.ts`, `interactiveRebase` in `repository.ts`, `components/RebaseDialog.tsx`.
- **Fixup into an older commit**: right-click a commit → *Fixup: add staged changes here*, shown while something is staged and nothing is under way. `fixupInfo` checks on click: the commit is on the branch, no merge and no pending `fixup!` / `squash!` / `amend!` subject from it to HEAD, and how many of the commits rewritten are on a remote (asked first). `fixupCommit` runs `git commit --fixup` (hooks and signing as any commit; "Commit unsigned" passes `--no-gpg-sign` to the rebase too), then `git rebase -i --autosquash --autostash` with `GIT_SEQUENCE_EDITOR=true` (over a user's `sequence.editor`), and checks that the fixup commit was melded (else a soft reset back). A rebase that did not start is soft-reset back; one that stopped gets `<rebase-merge>/leviathan-fixup` with the fixup commit, so `abortOperation` soft-resets it away (git deletes that folder when the rebase ends, so an abort in a terminal leaves the `fixup!` commit, which Undo takes away). Recorded for undo `soft`, leaving the stash list out (`leavingStashes`: an autostash git could not apply stays in the list). Code: `src/main/git/fixup.ts`, `src/shared/fixup.ts`, `fixupInto` in `actions.ts`.
- **Branch from a stash**: *Create branch from stash…* in `stashMenu` asks for a name (the dialog names the stash's base commit) and runs `stashBranch` through `runPastChanges` / `askOpWay`, recorded for undo with the stash's files. `stashBranch` (`repository.ts`) finds the stash by hash (a stash pushed to set changes aside moves the indexes), returns a `ChangesBlock` when uncommitted changes touch the stash's files (`stashTrackedClashes`, `stashUntrackedClashes`: `git stash branch` checks out before it applies, and a refused apply would leave the branch made) and runs `git stash branch` through `unlessBlocked` (a refused checkout leaves no branch). Code: `createBranchFromStash` in `actions.ts`.
- **Publishing to an organization or group**: `listProjectOwners` (`providers.ts`) lists where the token's user can create a project besides its own namespace: GitHub's and Gitea's organizations (`/user/orgs`), GitLab's groups with `min_access_level=30` (`full_path` and `id`), page by page up to 500, alphabetically; Bitbucket's workspaces. A 403 on the list is `refused` (GitHub without `read:org`, now in `GITHUB_SCOPES`), not an error. The renderer gets the paths (`listAccountOwners`) and sends one as `PublishInput.owner`; `publish()` lists again and refuses one not in the list, which also gives GitLab's group id. `createProject` posts to `/orgs/{owner}/repos` (GitHub, Gitea) or sends `namespace_id` (GitLab). UI: the *Owner* select in `PublishFields` (`PublishDialog.tsx`), *Workspace* on Bitbucket.
- **Pull requests** (GitHub, GitLab, Gitea) through the stored accounts: a side-panel section listing open PRs (click shows the branch, double-click checks it out, menu opens it in the browser), and "Create pull request…" on a branch, which pushes first when needed. GitLab tokens need the `api` scope. Code: `src/shared/forge.ts`, `src/main/accounts/providers.ts`, `src/main/accounts/index.ts`, `checkoutPullRequest` in `repository.ts`.
- **Pull a branch that is not checked out** (branch menu → *Pull … (fast-forward)*); the toast after a pull names the branch and says when it was already up to date, and the graph scrolls to the new tip.
- **Unpushed commits** show a small ↑ at the end of their message in the graph.
- **New app icon** (`resources/icon.png`, `src/renderer/public/leviathan.png`).
- **Release workflow**: a first job creates a draft with the CHANGELOG notes, the three builds keep their installers as artifacts, and a last job uploads them and publishes the release (0.3.1).

## Git LFS (0.6.0)

Code: `src/shared/lfs.ts` (attributes and lock parsing), `src/main/git/lfs.ts` (git-lfs commands), `lfsFiles` / `largeFiles` in `getState`, `src/renderer/src/lfsView.ts`, the LFS section in `LeftPanel.tsx`, `LfsWarnings` in `RightPanel.tsx`. Tests run against a fake LFS lock server (`tests/lfsRepo.test.ts`, `lfs.url` pointing at 127.0.0.1) and skip when git-lfs is missing.

Things worth knowing about git-lfs (3.5):
- `git lfs locks --json` hides errors: an unreachable server, or one without `/locks/verify`, lists nothing with exit code 0. `getLfsLocks` asks again without `--json` when the list is empty, and falls back to unverified locks (owner shown, mine/theirs unknown).
- Unlocking a lockable file that does not exist locally fails after the server already released it (git-lfs cannot reset its permissions): `lfsUnlock` lists the locks again and treats a vanished lock as success.
- The user's own locks are released by path, so git-lfs refuses while the file has uncommitted changes; someone else's are released by id with `--force`.
- Patterns are read from the attributes files directly (works without git-lfs, never installs hooks as a side effect); `.git/info/attributes` is not read.
- Locks load without prompts when a repository opens and after a fetch; the reload button in the section may ask for credentials.
- Once a file goes through LFS, git compares its staged content with the cleaned (pointer) working copy and always reports a change. Before staging a file again through LFS, `changedSinceStaged` compares raw bytes (`hash-object --no-filters`) so a staged version is never replaced by a different working copy.
- Staged blob sizes are cached by hash in the main process (`src/main/git/staged.ts`), so a refresh with thousands of staged files does not ask git for every size again.
- Attribute macros (`[attr]lfs filter=lfs …`) are expanded when defined in the root `.gitattributes`, as git does.

Installing git-lfs from the app (code: `src/main/lfsInstall.ts`, pure helpers in `src/shared/lfsInstall.ts`; the question and the actions in `askToInstallGitLfs` / `installGitLfs` in `actions.ts`):
- The active tab's repository asks once per session when it uses LFS and git-lfs is missing (`lfsAsked`); the LFS section and `LfsWarnings` offer the same install. What the app can do is asked once at start (`getLfsInstallOffer`): Windows the official zip; macOS Homebrew (else the download page); Linux `pkexec` with apt-get, dnf, zypper or pacman (without pkexec, the command to type; pkexec exiting 126/127 turns into that command too).
- Windows: `git-lfs-windows-<arch>-v<version>.zip` from the latest release on GitHub, checked against the release's `sha256sums.asc` (trust is HTTPS to GitHub: the file's PGP signature is not verified), extracted with Windows' own `tar.exe` into `%LOCALAPPDATA%\Programs\Git LFS` and added to the user's PATH (`addToUserPath` in `cli.ts`). It is not in Windows' installed apps; removing it is deleting that folder. The official `.exe` installer is not used: run without questions it refuses a git outside Program Files (a per-user Git for Windows, Scoop).
- After installing: `git lfs install` for the user, then the repository is set up (`setupLfs`: hooks, real files instead of pointers) and every open repository reads its LFS info again; nothing needs a restart, since git is spawned with the main process's PATH, which gains the new folder.
- git-lfs installed where the app's PATH does not look (Homebrew's folders for an app opened from the Finder, the per-user folder before the PATH change reaches this process) is found by `lfsVersion` through `locateProgram('git-lfs')`. Coming back to the window re-reads the LFS info of repositories that miss git-lfs (`recheckGitLfs`, every 10 s at most), so one installed by hand is noticed and its locks load.
- `LEVIATHAN_E2E_NO_GIT_LFS` makes the main process act as if git-lfs were missing, for the end-to-end test only (git for Windows ships git-lfs next to git).

## Big repositories (0.7.0)

Measured on real Unity projects (read-only, fingerprinted before and after) and on a synthetic repository (30 000 commits, 20 000 files, 1 500 branches with upstreams, 1 500 tags; generator kept outside the repo). What changed and why:
- **Virtual file lists** (`components/VirtualRows.tsx`, `virtualRows.ts`): only rows near the visible part of the scrolling container are rendered (rows are 25 px, `FILE_ROW_HEIGHT`). The side panel and the working-tree lists subscribe only to what they show (`useShallow`), so typing a commit message does not redraw them.
- **Virtual side panel** (`TreeView` in `LeftPanel.tsx`, `visibleTreeRows` in `utils.ts`): the branch, remote and tag trees are flattened into the rows that show (folded folders hide theirs) and drawn with `VirtualRows` at 24 px (`.side-row`). With 4 500 refs: 34 580 DOM nodes down to 375, folding a section from 0.7–0.9 s to about 20 ms, typing four letters in the filter from 1.4 s to 65 ms (0.13.0).
- **Ahead/behind cache** (`src/main/git/refs.ts`): `%(upstream:track)` is only asked for branches whose tip or upstream moved; `%(upstream:short)` is never asked (git checks every short name against all refs, 0.6 s with 4 500 refs), the short name is derived from `%(upstream)`.
- **Index stat refresh** (`shouldRefreshIndex` / `refreshIndexStat` in `repository.ts`): statuses never write the index (`GIT_OPTIONAL_LOCKS=0`), so stale stat info made every status re-read files (for LFS files, through `git-lfs filter-process`, about a second on Windows). After a status of 500 ms or more, at most every 5 minutes, `getState` runs `update-index -q --refresh`; the app's other commands in that repository wait for it (`holdingIndex` in `runner.ts`).
- **Index lock**: `add`, `commit`, `restore`, `reset`, `rm`, `mv`, `apply`, `update-index`, `checkout` and `switch` are retried for up to 2 s when another git holds `index.lock` (they fail before changing anything).
- **Watcher** (`watcher.ts`): working-tree changes are checked with `git check-ignore` before refreshing (all of them at once through stdin; folders not reported get a second try with a trailing slash so folder patterns match), and a refresh happens at least every 2 s while changes keep coming. When a burst overflows the OS change buffer, Windows reports changes without a path: those only refresh once things are quiet.
- **Refresh coalescing** (`coalesce.ts`, `refreshRepo`): a refresh asked for while one runs becomes a single extra refresh after it; everyone waiting gets that one.

Known minor issues left from the review (none loses work):
- An upstream outside `refs/remotes` / `refs/heads` (custom fetch refspec) is cached as gone: its ahead/behind is not recomputed when only the upstream moves.
- `VirtualRows` recomputes on scroll, resize and count changes only: if content above a commit's file list changes height by more than the overscan without any of those, part of the list stays blank until a scroll.
- Up to 200 branch names go on one command line when recomputing ahead/behind; refnames averaging over ~160 characters would exceed Windows' limit.
- The index-lock retry matches git's message in stderr, so a hook printing that same message would make a command run twice.
- The 500 ms "slow status" trigger also fires when status is slow for other reasons (many untracked files): the refresh then holds the index for nothing, once every 5 minutes.
- Caches per repository (ahead/behind, last index refresh) are not dropped when a tab closes.

## Submodules (0.8.0)

Code: `src/shared/submodules.ts` (`.gitmodules` and gitlink parsing), `src/main/git/submodules.ts` (`getSubmodules`, `updateSubmodules`), `submoduleChange` in `getDiff`, the SUBMODULES section in `LeftPanel.tsx`, `SubmoduleSummary` in `DiffView.tsx`. Tests need `protocol.file.allow=always` for local submodule URLs (git refuses the file protocol for submodules by default); they set it in a scratch global config.
- Without `.gitmodules` nothing runs. The list loads on `git` refreshes, and on every refresh once a repository has submodules (edits inside them change their state).
- A submodule counts as initialized only when its folder has its own `.git` and `rev-parse --show-toplevel` is that folder; otherwise git would answer for the parent.
- Diffs always use `--submodule=short` (a user's `diff.submodule=log` would change the output); the commit list comes from `git log` inside the submodule, at most 100 each way.

- Updating refuses when a submodule that is on another commit has commits on no branch, tag or remote (`rev-list -1 HEAD --not --branches --tags --remotes`): `submodule update` would leave them behind silently.
- Cloning never uses `--recurse-submodules`: the clone is made, the account bound, then `initSubmodules` runs, so one submodule that cannot be fetched only produces a warning.
- Per-repository git arguments (accounts) pick the innermost repository, so a submodule open in its own tab uses its own account.

Known minor issues:
- The stale note counts submodules set to `update = none` and ones the user deinitialized on purpose; *Update all* re-initializes the latter.
- The submodule list loads twice after an update; commit lists capped at 100 give no "and more" sign.
- A renamed submodule's diff in a commit shows "No changes" (git prints no `index` line for a pure rename).
- `submodule update` paths are validated but not literal (`GIT_LITERAL_PATHSPECS`), and *Open in a new tab* on a submodule deinitialized outside the app focuses the parent instead.

## Pull request review (0.13.0)

Code: `fetchPullRequestRange` / `getRangeFiles` in `repository.ts`, the review functions at the end of `src/main/accounts/providers.ts` and `accounts/index.ts`, `components/PullRequestView.tsx`.
- Files and diff come from git, not from provider diff APIs: the pull request (the same source as checkout: `refs/pull/N/head`, GitLab's merge request ref, Bitbucket's branch) is fetched into `refs/leviathan/review/N` — not checkout's `refs/leviathan/pulls/N`, which tells whether `pr/N` has commits of its own — with its target branch; the range is merge-base..head, shown with the usual viewer. Nothing is checked out. The ref is deleted when the review ends however it ends (the review's component unmounting), and a new review drops any left from one that did not end (the app closed).
- The merge dialog offers what the project allows, its default first (`allowedMergeMethods`): GitHub's `allow_merge_commit` / `allow_squash_merge` / `allow_rebase_merge`, GitLab's `squash_option`, the target branch's `merge_strategies` / `default_merge_strategy` on Bitbucket, Gitea's `allow_*` and `default_merge_style`. Settings the token cannot read offer every method.
- The conversation comes from the provider: general comments and comments on lines (shown read-only with a link to their file), GitLab's system notes and Bitbucket's deleted and pending comments left out. Comment, approve, merge: GitHub `issues/N/comments`, `pulls/N/reviews` (APPROVE), `pulls/N/merge`; GitLab notes, `approve`, `merge` (`squash`; no rebase there); Bitbucket `comments`, `approve`, `merge` (`merge_commit` / `squash` / `rebase_fast_forward`); Gitea `issues/N/comments`, `pulls/N/reviews` (APPROVED), `pulls/N/merge` (`Do`). Merging checks the pull request is still the one the review showed, like closing one.
- The E2E test is skipped on Linux CI: the runner has no keyring, and the app does not keep tokens only obfuscated. It fakes GitHub without network: `GIT_SSH_COMMAND` runs `git upload-pack` on a local bare repository behind `git@github.com:org/app.git`, and `fetch` is replaced in the main process.

Known minor issues:
- Comments cannot be written on a line yet, and Markdown in comments shows as plain text.
- At most one page of comments is read (100; Gitea 50); GitLab keeps the newest.
- Approving and merging name the reviewed commit (GitHub `commit_id` / `sha`, GitLab `sha`, Gitea `commit_id` / `head_commit_id`; Bitbucket is checked first), so a pull request that moved on is refused.
- A project that only allows a method the app does not offer (Bitbucket's fast-forward, GitLab's fast-forward merge) still gets the usual choices, and the server's refusal.

## Syntax highlighting (0.13.0)

Code: `src/shared/syntax.ts` (language by file name, highlight.js output to classed text per line, merged with the changed-words marking), `src/renderer/src/syntax.ts` (highlight.js core with the registered languages, per hunk), `LineText` in `components/DiffLines.tsx`, the `--syn-*` colours in `app.css`.
- Each side of a hunk (context and removed lines; context and added lines) is highlighted as one piece of code, so comments and strings spanning lines stay right inside a hunk; one that starts before the hunk is not known.
- Text is never injected as HTML: highlight.js's output is turned into text pieces with a class, and pieces that do not add up to the line fall back to the plain text.
- Plain beyond 2 000 characters per line, 100 000 per hunk or 300 000 per diff. Unknown extensions are not guessed (no auto-detection). Shaders use GLSL's grammar, the closest highlight.js has to HLSL.

## Bitbucket Cloud (0.12.0; tried with a real account: identity, repository list, git authentication)

Code: the `bitbucket` branches in `src/main/accounts/providers.ts`, `bitbucketIdentity` / `bitbucketRepos` there, the Bitbucket case of `checkoutPullRequest`. Researched in October 2026:
- App passwords stopped working in June 2026. Accounts use Atlassian API tokens with scopes (`read:user`, `read:workspace`, `read:repository`, `write:repository`, `read:pullrequest`, `write:pullrequest`, all `:bitbucket`), sent to the API as `Authorization: Bearer`; git takes them as the password of the Bitbucket username (case-sensitive, the one in remote URLs such as `https://user@bitbucket.org/…`), so that username is the account's and the form lets the user type it.
- Sign-in from the browser would need an OAuth consumer whose secret ships in the app: not done.
- `/user` gives the username, `/user/emails` the primary confirmed email (Bitbucket has no no-reply address; without that scope the form asks for the email). The account-wide repository list is gone: repositories come from `/user/workspaces`, then `/repositories/{workspace}` per workspace, most recently updated first (at most 50 workspaces, 100 repositories; no `role=member`, which left out repositories the user owns). Clone URLs are built without the username Bitbucket puts in its clone links: git would use it over the account bound to the repository.
- Pull requests: `/pullrequests?state=OPEN`, created with `source` / `destination` branches (and `draft`), closed with `/decline`; the main branch is `mainbranch.name`. Bitbucket keeps no pull request refs: a same-repository pull request is fetched from its branch (also as `pr/N` when a local branch of that name holds other work); one from a fork asks to add the fork as a remote.
- `state=OPEN` includes draft pull requests (checked on a public repository in October 2026; an Atlassian ticket said it did not). A token missing scopes gets a 403 naming them (`error.detail.required`). A nickname is not a username: without `username` from the API, the form asks for it.
- Bitbucket Data Center has another API: only `bitbucket.org`; a server goes as "Other".

## External tools (0.10.0)

Code: `src/shared/externalTools.ts` (editor presets, command templates, `git difftool` / `mergetool` arguments), `src/main/tools.ts` (launching), `src/main/cli.ts` (the command-line folder and the Windows PATH install), `components/ExternalToolsSettings.tsx`.
- The editor command is split like a shell would but run without one (cross-spawn, which also finds `.cmd` shims such as `code.cmd`). `{file}`, `{line}` and `{folder}` are filled in, in one pass; without a file, the file and line arguments (and the option right before them) are left out so the editor gets the folder. On Windows a program missing from the PATH still starts (cross-spawn falls back to cmd.exe) and only fails when cmd exits, so the launch waits up to a second for that before reporting success. A program the PATH does not find is looked for where its installer puts it (`findProgram` in `src/main/programs.ts`: Rider from JetBrains' installer or Toolbox, Visual Studio, Sublime Text, Notepad++, VS Code, Cursor; the newest version folder first) (0.13.0).
- Program search (`src/main/programSearch.ts`, imported first by `index.ts`): Windows looks for a program named without a path in the working folder before the PATH, and every git command runs with a repository as working folder, so a committed `git.exe` would run on opening it (it did up to 0.13.0). The main process sets `NoDefaultCurrentDirectoryInExePath=1` before anything starts; libuv, cmd and the programs they start honour it (`tests/programSearch.test.ts` and an end-to-end test plant `whoami.exe` as `git.exe`). On top of that, `locateProgram` returns full paths and cmd is started as `ComSpec`.
- Terminals (`openTerminal` in `tools.ts`, presets per platform in `terminalPresets`): with none chosen, the system's (`openSystemTerminal` in `shell.ts`: cmd, Terminal, the first Linux terminal found). A chosen one is found with `locateProgram` first (Git Bash lives outside the PATH, `wt` is an app execution alias in `WindowsApps`), so a missing one is reported instead of Windows' own error box, and starts in the repository's folder (`{folder}` also gives its path). On Windows it goes through `cmd /d /s /c "start "" …"` run verbatim (`windowsStartLine`): a console program started straight from the app gets no window. Arguments are quoted for cmd and quotes are refused; cmd still expands `%…%`, so the Windows presets never put the folder on the command line (`wt -d .`, `git-bash --cd=.`).
- Diff and merge tools go through `git difftool -y` / `git mergetool -y` (`--tool=` when one is picked in Settings; `mergetool.keepBackup=false`), so git's own tool settings and paths apply. With no tool in Settings nor in git's config (`diff.tool` or, as git difftool falls back to it, `merge.tool`), the app says so instead of letting git prompt. A commit's renamed file passes both paths; hashes are checked. Paths are literal (`GIT_LITERAL_PATHSPECS`), and `MSYS=noglob` stops Git for Windows' sh from expanding `[id].tsx` into another file's name when the tool starts. `git mergetool` itself loops over its files unquoted, so names with `[ ] * ?` are refused for the merge tool (the conflict editor handles them).
- One instance per profile (`requestSingleInstanceLock`): `leviathan <folder>` while the app runs hands the folder to the open window (`second-instance`). Folders wait in a queue until the window has restored its saved tabs and asks for them (`takeLaunchFolders`), and again after a reload; opened earlier, they raced with that restore and the saved tabs were overwritten. In development the first argument that is not a switch is electron's app folder and is skipped.
- Windows: *Add the leviathan command* writes `<userData>\bin\leviathan.cmd` (`start "" "<exe>" --cwd="%CD%\." %*`; the portable build's own `.exe`, not its temporary copy) and appends that folder to the user PATH in the registry, kept unexpanded (`REG_EXPAND_SZ`), then announces the change. `--cwd` is where the command was typed: the portable build runs from a temporary folder. cmd reads the file in the console code page, so the path names `%LOCALAPPDATA%`, `%APPDATA%` or `%USERPROFILE%` instead of folders that may have accents, and other non-ASCII paths are refused. The PATH is read back as base64 of UTF-16: PowerShell writes text to a pipe in the console code page, which garbled entries with accents. Only new terminals see it. `tests/cliInstall.test.ts` uses a scratch registry key, never the real PATH.

Known minor issues:
- Uninstalling the app leaves `leviathan.cmd` and its PATH entry behind.
- Tools that need a terminal (vimdiff…) cannot work: there is no terminal for them.
- On macOS and Linux the suggested symlink starts the binary itself, so the first instance stays attached to that terminal.
- A staged rename opens in the diff tool as a new file (only the new path is passed).
- The merge tool refuses files whose name has `[ ] * ?` (see above).
- A repository on a network or WSL path (`\\server\…`, `\\wsl.localhost\…`) opens the terminal in `C:\Windows`: cmd, which starts it, cannot work in such a folder.

## Keyboard shortcuts

`src/renderer/src/shortcuts.ts` holds them: `globalShortcut` reads the app-wide ones (Ctrl or ⌘ alike), handled in `App.tsx` unless a modal is open; `fileKey` the ones of a changed-files list, handled by `listKeys` in `RightPanel.tsx` once the list has the focus (a click on it gives it); `SHORTCUT_GROUPS` is the list Settings shows (F1, or Ctrl+/, which Spanish keyboards type with Shift). After Space or Delete the next file of the list opens (`nextAfter`), so a run of files goes by with the keys alone. Undo and redo in a text box stay the box's own.

## Terminal

A console below the graph (`components/TerminalPanel.tsx`), one per repository, toggled by the toolbar button or Ctrl + the key left of 1 (`code === 'Backquote'`, whatever it types). The main process runs it with node-pty (`src/main/terminal.ts`: `Terminals`, `shellFor`, `integratedShell`, `terminalEnv`; loaded on first use, so the app still works if the native module cannot load); the window draws it with xterm.js (`src/renderer/src/terminals.ts`, loaded on first use too). Sessions live outside React: a tab switch or hiding the panel only moves the terminal's element, and the console goes on; closing the tab ends it. Output reaches the window as `terminal-data` events; keys typed go back with `terminalWrite`. While the focus is in the terminal, the app's shortcuts are the shell's except the one that hides it; `terminalKey` keeps copy (with a selection) and paste.

- Shell: on Windows the terminal chosen in Settings when it is cmd, PowerShell 7 or Git Bash (next to the git on the PATH) and installed, Windows PowerShell otherwise; `$SHELL` elsewhere, as a login shell on macOS. `ELECTRON_*` variables are left out of its environment.
- On Windows, node-pty keeps a thread alive until a console is killed, also one that ended on its own: `Terminals` kills those too, and every console is stopped on `window-all-closed` and on `will-quit` (`app.quit()` skips the former), or the app would not exit. Its console drops what is typed before the program in it starts.
- Packaging: node-pty is unpacked from the asar (its helpers run from disk) without its sources and debug symbols (about 6.5 MB), and `npmRebuild: false`: it is a Node-API module, prebuilt for Windows and macOS and compiled by `npm ci` on Linux (so Linux contributors need a C++ toolchain). Its macOS `spawn-helper` is published without the execute bit ("posix_spawnp failed"): `scripts/fix-node-pty.cjs`, run as `postinstall`, sets it, and packaging keeps it.
- Several consoles per repository, in tabs (`RepoView.consoles`, `activeConsole`; sessions keyed by the tab's `key`, not the main process's id, so a restarted console keeps its tab); closing the last one hides the panel. URLs in the output are links (`@xterm/addon-web-links`), opened with Ctrl+click (⌘ on macOS, `opensLink`) through `openExternal`. Font size: `settings.terminalFontSize` (9–24, `terminalFontSize`), in Settings → External tools.
- Not done: splitting the panel, restoring consoles after a restart.
- Each console killed on Windows prints "AttachConsole failed" from node-pty's `conpty_console_list_agent` (it then falls back to the shell's own process). A test build used for a while exited with code 127 when its window was closed (twice); closing it in tests, with or without consoles, exits with 0. Not reproduced.

## Settings per repository

A repository can have its own auto-fetch interval, pull mode, push after commit, commits loaded at a time, editor and diff tool (Settings → This repository, apart at the bottom of the list, or the toolbar's repository menu). Only what depends on the project: the terminal, avatars (0.18.0 had them per repository too; values saved then are ignored), accounts, SSH keys, shortcuts and the rest stay general. They are kept in `settings.repoSettings` by repository path, only the values that differ: "Same as general" removes the value, so the repository follows the general setting again even when it changes later. `src/shared/repoSettings.ts` has `settingsFor` (the settings as a repository sees them, used by the renderer and by `src/main/tools.ts`), `ownSettings` (values of the wrong kind in a hand-edited file are ignored) and `withRepoSetting`. A mode picked in the Pull menu, or the commit box's push checkbox, changes the repository's own value when it has one and the general one otherwise (`saveSettingFor` in `actions.ts`). A repository's values stay when its tab closes, as its account does. The section is `components/RepoSettingsSection.tsx`.

## Changes in the way of a checkout, merge, pull, rebase, cherry-pick or revert

When git refuses one of these because uncommitted changes would be overwritten (it changes nothing), the operation returns what is in the way instead of failing: `unlessBlocked` in `repository.ts` runs it with `LC_ALL=C` and `parseChangesBlock` (`src/shared/localChanges.ts`) reads git's lists (one tab before each name, under "… by checkout:" or "… by merge:") into changed files, untracked files and folders whose untracked files would be lost; a rebase (or a pull that rebases) refuses for any change and names none (`all`). The app then asks (`runPastChanges` in `actions.ts`, a dialog with `choices`). For a checkout (branches, remote branches, commits, pull requests; `switchTo` / `askCheckoutWay`): stash and check out, take them along (stash, check out, pop: a clash leaves conflicts and keeps the stash, which `restoreStash` says for any stash), or discard the files in the way (`restoreFromHead`: back to HEAD, staged changes too; not offered for folders, whose untracked files are not copied for undo). For the others (`askOpWay`): stash them and bring them back once it is done (when it stops for conflicts they wait in the stash, and the app says so), or only stash them. Stashing or discarding and the operation run again are recorded as one change, so one Undo goes back to where it was with the changes as they were; a failure the second time is reported after it is recorded. The interactive rebase (`interactiveRebase` returns a block for any tracked change, `startInteractiveRebase` asks the same; when it stops at a commit to edit or for conflicts the changes wait in the stash) and *Checkout and merge* (either step) go through it too.

## Worktrees

`src/main/git/worktrees.ts` lists them (`git worktree list --porcelain`, `parseWorktrees` in `src/shared/worktrees.ts`; the folder open here marked with `samePath`), adds one (`git worktree add <folder> <branch>`; a remote branch gets a local one following it, `--track -b`, unless one of that name exists), removes one (`git worktree remove`, in English so the app sees git's "use --force" and asks before forcing; never the folder open here) and prunes those whose folder is gone. A branch's menu offers *Open … in a new worktree…* (not for one checked out in a worktree already: git refuses), with the folder `worktreeFolder` suggests next to the repository's, then opens it as a repository in a new tab. The WORKTREES section (`view.worktrees`, read with each full refresh) shows only with more than one; removing one closes its tab first.

## Several commits picked

`picked` in a repository's view holds the commits picked together in the graph (`pickCommits` in `src/renderer/src/commitPicks.ts`: Ctrl/⌘ toggles one, the one selected before kept; Shift takes the run between the selected one and the clicked one, in the graph's order). Two or more are marked (`.graph-row.picked`); a right-click on one of them opens `pickedMenu` instead of selecting it: cherry-pick (oldest first, `oldestFirst`) or revert (newest first) them all in one git command (`cherryPick` / `revert` take several hashes), as one change to undo and through `runPastChanges`, or copy their SHAs. Neither is offered with a merge commit among them; a plain click, the arrows or the operation ends the picks.

## Squash merge

`squashMergeRef` in `actions.ts` runs `git merge --squash` (`mergeSquash`), which stages the branch's changes and leaves no merge under way (only git's `SQUASH_MSG`, which the app does not read). `squashInfo` gives, beforehand, the subjects of the commits it brings (`HEAD..<branch>`, for the commit box's message when nothing is typed in it) and the files they change (`HEAD...<branch>`), copied so Undo puts them back; with uncommitted changes in the way it goes through `runPastChanges` as a merge does. Clashes leave conflicted files (no operation banner): the app says so and shows them.

## Comparing

`compare` in a repository's view (`Comparison`: two commits, or a commit and the working tree when `to` is null) shows `CompareView.tsx` in the center panel: `compareFiles` lists what differs (`git diff --name-status` between the two, or from the commit to the working tree, staged or not, with the new files git does not track, `ls-files --others --exclude-standard`, whose diff is all added as in the uncommitted changes) and each file's diff comes from `getDiff` with a commit source (`parent` being the other side) or a `tree` source (`git diff <base> -- <path>`, read again as the files change). Opened from a commit's menu (*Compare with …, selected before*: the graph's right-click selects the row, so the menu gets the selection from before it; the older of the two goes first; *Compare with my changes*) or a branch's (*Compare {current} with {branch}*, tip to tip). Opening a diff, a file history or a review closes it; Esc too.

## Images in the diff

A file whose extension is an image a browser draws (`imageType` in `src/shared/images.ts`: png, jpg/jpeg, gif, webp, bmp, ico, avif, and tga, which the main process reads with `decodeTga` in `src/shared/tga.ts` and sends as a PNG made by `encodePng` in `src/main/png.ts`, up to 4096 × 4096) shows as its pictures instead of the diff text (`ImageDiff.tsx`; two of the same size also with a divider or one over the other, `ImageCompare`, the mode kept in `localStorage`; in `DiffView` and in `ReadOnlyDiff` when given the diff's source: file and folder history, pull request review). `getImages` in `repository.ts` reads the two sides the diff compares (`imageSides`: index and folder for unstaged, HEAD and index for staged, parent and commit, a stash's third parent for its new files; a conflict's sides are the index's stages 2 and 3, which the conflict editor shows as current and incoming, Git LFS pointers included) with `cat-file` (bytes, `binary` in the runner) and sends them as data URLs, up to 20 MB each (`IMAGE_PREVIEW_MAX`). A Git LFS pointer is shown through its object in `lfs/objects` of the common git folder (or `lfs.storage`), never downloaded: one missing says so. Not covered: psd, exr and other formats browsers do not draw, SVG (a text diff).

## Branches whose remote branch is gone

Fetch prunes (`--prune`), so a branch deleted on the server leaves its local branch with an upstream that git reports as `[gone]` (the ✕ in the side panel, with a tooltip). `goneBranches` in `actions.ts` lists those, apart from the one checked out; a branch never pushed has no upstream, so it is never among them. *Delete branches whose remote branch is gone…* (LOCAL header button, shown only when there are some, and the menu of such a branch) asks with a checklist (a `checklist` field of the generic dialog): `commitsOnlyOn` counts each branch's commits that no other branch, remote branch or tag has (`rev-list --count <branch> --not --exclude=<branch> --branches --remotes --tags`), and a branch with any comes unchecked with the count. The deletes are forced and recorded as one change; undo brings each branch back with its settings (`moveRef`).

## Signed commits

`src/main/git/signing.ts`. A commit's signature (`readSignature`, `getCommitSignature`, asked for only by the commit shown in the right panel: checking runs gpg or ssh-keygen) is found in its raw header (`gpgsig`, `signatureFormat` in `src/shared/signing.ts`, since git's `%G?` says N for an SSH signature it cannot check) and checked with `git show --format=%G?…` (timeout 20 s, no prompts). Without an allowed signers file, an SSH signature is checked against an empty one made in a temp folder of its own, which tells valid (`U`) from bad (`B`); a valid one whose key's fingerprint (`sshFingerprint`) is one of the user's `~/.ssh/*.pub` reads as verified, "your key". Signing is git's own config (`commit.gpgsign`, `gpg.format`, `user.signingkey`), read per level with `git config --show-scope -z --get-regexp` (`signingFromConfig`) and written to the global config (Settings → General) or the repository's (Settings → This repository, "Same as general" unsets the three there). GPG keys come from `gpg --list-secret-keys --with-colons` (`parseGpgSecretKeys`) with the gpg git uses (`gpg.program`, or the one git for Windows ships in `usr\bin`), not started at all without a GnuPG folder (it would start gpg-agent, which keeps the app's output pipes open). A commit that fails to sign (`signingFailed`) asks to commit without signing once (`--no-gpg-sign`). On Windows `SSH_ASKPASS` is `askpass.cmd`, which both Windows' OpenSSH (CreateProcess) and git for Windows' ssh can run, so a key's passphrase is asked for in the app. cmd hands a batch file only the first line of an argument, and a new host's question has three: the `.cmd` copies cmd's own command line (`!CMDCMDLINE!`, delayed expansion, then off again so a `!` in the prompt survives) into `LEVIATHAN_ASKPASS_CMDLINE`, and `askpass-client.js` takes the whole prompt from it (`promptFromCmdLine`, both the plain and the quoted-again shape) when it starts as the arguments do. Not covered: signed tags, the graph marking signed commits (checking each one would be slow), X.509 beyond reading what git says.

## Searching in the changes

The search box's toggle (`searchMode` in a repository's view: `message`, filtering as typed with `matchesFilter`, or `changes`) runs `searchChanges` in `repository.ts` on Enter: `git log -i -S<text>` over what the graph walks (`logRevs`, shared with `getLog`: the branches hidden or the one shown alone), hashes only, at most `CHANGE_SEARCH_MAX` (1000, `more` beyond). A newer search of the repository stops the one before (`LatestRun` in `ipc.ts`), and clearing the box or switching back stops it too. `changeSearch` holds its text and what it found (null hashes while it runs: a spinner in the box); the graph dims the rest only while the box still holds that text, and Enter / Shift+Enter (`nextChangeMatch` in `actions.ts`) go through them in the graph's order after the selected commit, the older ones not loaded last, loading up to five pages of commits to show one. Merges are not searched (git's pickaxe leaves them out without `-m`).

## Reflog

The repository menu's *Reflog* sets `reflog` in a repository's view: `ReflogView` takes the center panel below a diff, a file view, a comparison or a review (those opened from it show over it and Esc comes back to it; `showCommitInGraph` closes it). `getReflog` in `src/main/git/reflog.ts` reads `git log -g --date=unix HEAD` (the time of each move from its `HEAD@{<time>}` selector, at most `REFLOG_MAX`, 500, `more` beyond) and marks `lost` the commits `git rev-list --stdin --not --branches --tags --remotes HEAD` still lists: on no branch, tag or remote branch, nor checked out (the app's own `refs/leviathan/` refs do not count). It is read again whenever HEAD or a ref moves. `reflogKind` in `src/shared/reflog.ts` names the move from git's action for its label; "moving from a to b" and "moving to x" are said in the app's words, the rest as git wrote it. An entry's menu is `commitMenu`. Only HEAD's reflog is listed: a deleted branch's own reflog goes with it, and the commits made on it are found through HEAD's.

## Bisect

`RepoState.bisect` (`currentBisect` in `repository.ts`, read on every refresh only when `BISECT_START` is in the git dir, so per worktree) holds where it started, git's terms (`BISECT_TERMS`, for a bisect started with `--term-old`/`--term-new` in a terminal), the commits marked (`refs/bisect/<bad>`, `<good>-*`, `skip-*`), what is left (`git rev-list --bisect-vars`), and `firstBad` once only the bad one is left, or `suspects` when only skipped ones are (git exits with 2 then: `bisectMark` takes it as done). `bisectStart` (refused while one is under way: git would drop it), `bisectMark` (the checked-out commit, or one picked in the graph) and `bisectReset` go through `unlessBlocked`: a block from uncommitted changes in the way of the next checkout is offered to be stashed (`runBisect` in `actions.ts`) and the step runs again. When the first checkout of a start fails, git undoes the start; when a mark's checkout fails, the mark stays and marking the same commit again only moves on. `BisectBar` sits under the toolbar across the window; the graph's marks are `bisectMarks` plus the commit to test (HEAD) and the suspects. Bisect steps are not recorded for undo: they move HEAD and git's own refs together, and *Stop bisecting* goes back.

## Undo / redo

What it records and how it is applied is in *Done in 0.3.0* above; its open problems are under Known minor issues.

- One undo or redo runs at a time per repository (`historyRuns` in `actions.ts`): a press while one is applied is ignored.
- An action recorded for undo waits for a background fetch under way, and none starts until it is recorded (`recording` in `actions.ts`): otherwise the tags it brought were part of the change.
- Undoing the first commit of a branch with no commits before (an empty repository) deletes the branch again (`update-ref -d`) and keeps its files staged, as any undone commit does.
- Undoing a hard reset brings back the uncommitted changes of tracked files it dropped; redoing it sets those files to HEAD first (`filesToHead`), as `reset --keep` refuses local changes.
- An action that leaves a rebase, cherry-pick or revert under way (stopped for conflicts or at a commit to edit: `leftUnderWay`, from `Snapshot.operation`) is kept in the view as `stopped` (the snapshot before it and the undo entry on top then) and recorded by the first refresh that finds no operation under way (`settleStoppedAction`), however it ended: continued in the app or a terminal, or aborted (no change, nothing recorded). Its entry replaces those recorded while it was under way (`settleStopped`: an amend at a commit to edit, the commit that ended a cherry-pick). A merge is not waited for: the commit that concludes it is recorded, and undoing that brings the merge back. No background fetch starts while it waits (`whileRecording` holds the same guard as `recordUndo`), but tags brought by a fetch asked for by hand meanwhile are part of it, and undoing it deletes them. `stopped` lives only in the window: closing the app while stopped loses it.

## Accounts

- Tokens go through Electron's asynchronous safeStorage (`encryptStringAsync`, `decryptStringAsync`, `isAsyncEncryptionAvailable`); `AccountStore` encrypts a secret again when `shouldReEncrypt` says its key rotated. On Windows both calls write the same `v10` format, checked both ways, so an older version still reads tokens saved by this one.
- Commit identity (`getCommitIdentity`, `setCommitIdentity`, `ensureDefaultIdentity` in `src/main/accounts/index.ts`, `src/main/git/identity.ts`, `src/shared/identity.ts`): a repository without a local `user.name`/`user.email` and not bound to an account is bound, when opened, to the account that owns its project (first path part = username, no request) or else the first on that host whose token may push (`canPush`: GitHub/Gitea `permissions.push`, GitLab Developer or above, Bitbucket write/admin). Nothing found is remembered for the session only. A local identity is never replaced; renaming an account only updates the repositories that still have its old identity. Picking an identity typed or the global one keeps the binding (its token still serves push and pull).
- SSH aliases: `SshHosts` (`src/main/git/sshHosts.ts`) rewrites SSH remote URLs with the host `ssh -G <alias>` reports (once per name per session; names that could read as an option are never passed) before the accounts module looks for the account of a repository (pull requests, default identity, avatars, and `repoUsesHost` for the "this account's host is not among the remotes" hint after binding an account).
- A repository's credentials (`setRepoGitArgs` in `src/main/git/runner.ts`) go to every git command run in it or in a folder inside it; with nested repositories the innermost one wins (`argsForCwd`), so a submodule opened in its own tab may use another account than its parent.
- Publish repository (2026-11-22): Push in a repository without remotes, or *Also publish to an account* in New repository, creates the project on the user's account through the API (`createProject` in `src/main/accounts/providers.ts`, `src/main/publish.ts`), adds it as `origin` and binds the repository to the account (keeping an identity of its own). The user's own namespace, or since 2026-12-09 one of its organizations or groups; HTTPS remote. Bitbucket needs `admin:repository:bitbucket`.

## Avatars

Off by default (`settings.avatars`): `getAvatars` in the main process asks nothing until then. Sources per email (`avatarSources`, `src/main/avatars.ts`): GitHub no-reply address -> `avatars.githubusercontent.com/u/<id>`, an own GitHub account's email -> `github.com/<user>.png`, then the repository's server through its account (`authorAvatar`: GitHub and Gitea by the author of one of their commits, Bitbucket by the user of that commit's author, GitLab by email with `/avatar`), then Gravatar (SHA-256, `d=404`). Pictures come to the window as data: URLs (its CSP allows no remote images), cached in `avatars.json` in the profile: found for 7 days, none for 1 day, an unreachable server not at all. Asked once per email per session.

## Automatic updates

The Linux AppImage is named `GitLeviathan.AppImage`, with no version, so an update replaces it where it is (`electron-builder.yml`, `tests/appImageName.test.ts`).

Update checks (`locateRelease` in `src/main/autoUpdate.ts`, `newestPublished` in `src/shared/updates.ts`): before each one the app reads GitHub's releases feed and points electron-updater (generic provider, one range per request as GitHub's own provider) at the newest of the first five tags whose update file for this platform can be downloaded; a draft's cannot. electron-updater's GitHub provider takes the newest tag of the feed, so a tag pushed before its release was published hid every update until the installers were up. When the feed cannot be read, the GitHub provider is used as before. An update already found stays on show while later checks fail.

## Next steps

### 1. Pull requests on real servers

Pull requests were tested for real on a private GitHub repository (create as draft, list, check out by double-click, close). Still untested with a real server: GitLab merge requests and Gitea. Deleting a pull request's branch does not close it on GitHub: *Close pull request…* in its menu does.

### 2. Releasing the next version

1. On a `release/x.y.z` branch: set the version in `package.json` and `package-lock.json` (`npm version x.y.z --no-git-tag-version`), rename `## [Unreleased]` in `CHANGELOG.md` to `## [x.y.z] - <date>` with an empty `[Unreleased]` above it, and add the version to the table above and to the line at the top. Commit as `release: x.y.z`.
2. Push the branch, merge it into `main` with `--no-ff` once CI on `main` is green, and push `main` (no tag).
3. Run the Release workflow on `main`: Actions → Release → *Run workflow* (or `gh workflow run release.yml --ref main`, or a `POST` to `https://api.github.com/repos/Galderolo/Leviathan/actions/workflows/release.yml/dispatches` with `{"ref":"main"}` and a token that may write to the repository). It refuses another branch and a version whose tag already exists. It creates a draft with the CHANGELOG notes for the commit, builds Windows, macOS and Linux and, when all three succeed, uploads the installers and publishes the release as a pre-release; publishing creates the tag `vx.y.z` on that commit (`git fetch --tags` to have it here). Do not push the tag nor publish the draft by hand: GitHub's releases feed lists a tag as soon as it exists, and copies up to 0.23.0 look only at the newest tag listed, so until the installers are up they see no update at all (since 0.23.1 the app looks for the newest release that is published). If a build fails, the release stays an empty draft with no tag: fix on `main` and run the workflow again, which reuses the draft for the new commit. Since 2026-11-04 the workflows use the Node 24 actions (`checkout@v7`, `setup-node@v7`, `upload-artifact@v7`, `download-artifact@v8`, which fails on an artifact whose digest does not match); 0.22.1 was the last release built with the older ones; 0.23.0 is the first built with them.

### 3. Sign in with the browser

Done for GitHub: Settings → Accounts → *Sign in with GitHub* runs the OAuth device flow with the project's OAuth App (client ID in `src/shared/providers.ts`, scopes `repo read:user`); the token goes straight into the encrypted account store. Code: `src/main/accounts/oauth.ts`, `startGitHubLogin` / `finishGitHubLogin` in `src/main/accounts/index.ts`.

GitLab.com (0.11.0; tried with a real account: sign-in, a forced renewal, and a clone of a private repository without prompts): gitlab.com answers the device flow with `access_denied` for this application, so *Sign in with GitLab* uses the authorization code flow with PKCE. The app listens on `127.0.0.1:47231` (the redirect URI registered with the application, ID `GITLAB_CLIENT_ID` in `src/shared/providers.ts`, scopes `api read_user write_repository`) before the browser is sent anywhere, so a busy port fails at once; only a callback with this sign-in's `state` is taken. GitLab's access tokens last two hours: the renewal token is stored encrypted next to it (`AccountStore.renewal`) and `TokenSource` renews five minutes before expiry, one renewal at a time per account (GitLab replaces the renewal token each time). Askpass asks for a token only once an account matches the prompt, so an unrelated expired account is never renewed. OAuth tokens work for git over HTTPS with the real username (GitLab only checks the password) and for the API as `Authorization: Bearer`, which also takes personal access tokens. Code: `src/main/accounts/gitlabOAuth.ts`, `src/main/accounts/tokens.ts`, `startGitLabLogin` / `finishGitLabLogin` in `src/main/accounts/index.ts`.

Still to do: GitHub Enterprise and self-managed GitLab (each server needs its own application).

### 4. Small decisions pending

- Optionally bring the UI accent colour (teal) closer to the blue of the new icon.
- Whether the checkboxes in the staged list should leave files out of the commit (see Multi-file selection below), or go.
- Whether releases stop being pre-releases (`--prerelease` in `.github/workflows/release.yml`), now or at 1.0. Updates find them either way.

Set aside on 2026-10-26, not to be brought up again unless asked: a Windows `.zip` target; commit messages written by AI; author profiles per group of repositories (the commit identity picker and the owning account's identity by default cover it); translations by the maintainer (more languages come from native speakers).

Set aside on 2026-10-29 by the user, until someone asks: signing in with the browser to GitHub Enterprise or a GitLab of one's own (each server would need an OAuth app made there and its client ID typed in, more work than the token those servers already take; the Accounts section says how); code signing (paid: Azure Trusted Signing or a certificate for Windows, Apple Developer for macOS), so installers still show the SmartScreen warning and macOS asks to open the app with a right click the first time.

### 5. Polishing (planned after 0.23.1)

Fixes from Known minor issues below, on `fix/…` branches, each with a test that fails first, released together when asked:

1. Interactive rebase: when the commit a squash group melds into ends up empty, its messages are lost; merge them into the previous commit.
2. Interactive rebase: a rebase that stopped for a conflict and was continued cannot be undone; record it.
3. Undo / redo: apply a change in one `git update-ref --stdin` transaction, so a failure leaves nothing half done.
4. Pull requests on Gitea: a server whose page limit is below 50 lists only its first page; ask its limit (`GET /api/v1/settings/api`, `max_response_items`) or keep going while pages come back full.
5. Automatic updates on Linux: an AppImage update with a new file name breaks launchers; look at keeping the path (the CI check that the AppImage has no `package-type` file is done).
6. Git LFS: lock lookups per file row are linear in the number of locks; index them by path.

Order, by size (each with about 15 minutes of checks on top: vitest, build, e2e): fix 6 (10 min), fix 4 (15–20 min) and the CI check of fix 5 (10–15 min), together in one session; then fixes 1 (30–45 min), 3 (45 min or more: the core of undo) and 2 (45–60 min), on their own. Keeping the AppImage's path (fix 5) needs looking into first. Done on 2026-11-11 (`fix/minor-issues`): fix 6 (`lockFor` indexes each list of locks by path once), fix 4 (Gitea's `X-Total-Count`) and the CI check of fix 5 (the Release workflow extracts the AppImage and fails when it has `resources/package-type`, which the deb target writes into the folder both are made from, or no `app-update.yml`); fix 1 (`fix/rebase-squash-empty`: when a group's own commit was dropped and HEAD still moved, the commit the squashed ones melded into is amended with its message and theirs, `squashed-<n>` in `planRebase`); fix 3 (`fix/undo-atomic`: the refs of a change move in one transaction, put back when the reset or checkout after them fails); fix 2 (`fix/undo-continued-rebase`: see *Undo / redo* above). Done on 2026-11-14 (`fix/appimage-path`): fix 5, the AppImage is `GitLeviathan.AppImage`, with no version, which electron-updater's `AppImageUpdater` overwrites in place (a name with a version gets a file of the new name; `tests/appImageName.test.ts` checks the name). An AppImage of 0.23.x or earlier moves once, to that name, as its own updater installs 0.24.0. The list below was pruned on 2026-11-11: what was done went, and what only described how something works moved to its feature's section.

## Known minor issues

Found by reviews and left for later; none loses work. Good first contributions.

**Undo / redo**
- Applying a change moves its refs in one `update-ref --stdin` transaction (`moveRefs`, each checked against where the change found it) and puts them back when moving HEAD fails (`moveRefsBack`); the files and stashes written after that are not undone if writing them fails, nor are branch settings.
- Discarding everything during a merge or rebase is not recorded (it ends the operation).
- Undoing a branch rename restarts its reflog. Undoing a merge commit that could have fast-forwarded brings it back as `--no-ff` (`MERGE_MODE`), so committing again makes a merge.

**Conflict editor**
- `=======` inside the current side is read as the separator (git and other editors share this ambiguity).
- Whole-file buttons ask first when the file is not what git left (`conflictFileEdited`: git's result made again with `git merge-file --object-id` from the index stages, compared without marker labels or CRs). Before git 2.43 (no `--object-id`), a merge driver, `-X` options or LFS files it cannot be made again, so they always ask.
- No line limit: up to 2 MB is rendered as one element per line once its folds are opened (code is coloured up to 300 000 characters, as a diff).
- *Edit by hand* is a plain text box (no highlighting) over the whole file, starting from `draftConflicts` (chosen blocks resolved, the others with their markers as they were). A text box keeps LF only: the save puts back the line ending most of the file had (`lineEnding`, `withLineEnding`), so a file mixing CRLF and LF comes out with one of them. A save refused because the file changed keeps the typed text on screen; *Back to blocks* reads the file again.

**Interactive rebase**
- A merge, cherry-pick, revert or rebase that stops for something other than conflicts shows only git's reason (`stopReason`: its errors, without progress, hints, or lines naming commands); a line git words differently in another version may still slip through.
- With merges in the range, commits keep their places (no reordering) and a merge keeps its message; a squash or fixup cannot cross a merge or a branch start.

**Git LFS**
- Loading locks can take up to four git-lfs runs (verify, then without it), and an interactive reload without a credential helper may ask several times. A host without the locks API (Bitbucket Cloud) is told apart by git-lfs's message (`NO_LOCKING_API` in `src/main/git/lfs.ts`: "not found", "not supported", 404), so a different wording from a server would show as an error again (0.13.0).
- An own lock on a file deleted locally (deletion not committed) is released by id, skipping git-lfs's uncommitted-changes check.
- A hook of another tool (husky…) stops `git lfs install` at the first one, setting none up. *Set up* then writes the missing hooks as git-lfs would, downloads the files and offers git-lfs's instructions (`git lfs update --manual`) for the other tool's hooks, which stay as they were: the section says "not set up" until those lines are added by hand. A hook that is husky's wrapper is read as it is (the lines may live in `.husky/pre-push`).

**Pull requests**
- 403 messages are generic (no Gitea scope). A 401 in the side panel says the token stopped working and links to Settings → Accounts (0.13.0), matched on the "rejected the token" text.
- Up to 500 open PRs are listed (`PULL_REQUESTS_MAX`), asked 100 at a time (50 on Bitbucket and Gitea) until a page is not full, or, when the server says how many there are (`X-Total-Count`, Gitea, whose pages may be smaller than asked for), until they are all there or a page comes back empty. Fork workflows (origin = personal fork) list the fork's PRs, not the parent's.

**Accounts**
- Under investigation (2026-11-03): on one Windows computer the GitHub token stored by the app could not be read after each restart, so the user signed in daily; each sign-in makes a new token and GitHub keeps ten per account and app (OAuth App tokens never expire, but the oldest are revoked), which revoked the token of another computer. A failed read now keeps the system's reason (`AccountStore.unreadable`, `accountTokenState`), shown when the token is needed; a token the server refuses opens `explainAuth` (`authProblem` in `src/shared/authErrors.ts`) with *Sign in again* (`signInAgain`: Settings → Accounts starts the GitHub or GitLab sign-in at once). The cause on that computer is still unknown (Electron's key in `Local State` regenerated?).
- Usernames with `%` or `@` in the askpass prompt (git writes them as they are: `answerFromAccounts` reads the user up to the first `@` and decodes it as a URL); `*.ghe.com` API base and no-reply emails for hosts with a port.
- `other` accounts get an invented default email.
- GitHub sign-in: network and server errors while waiting are asked again, three in a row end it; no local deadline besides GitHub's `expired_token`; secure storage is only checked after the browser step; a cancel pressed after GitHub issued the token still adds the account.

**Multi-file selection**
- The divider: every move re-renders the panel (may stutter with huge lists); focused, the arrow keys move it.
- Checkboxes in the staged list do not exclude files from the commit (unlike GitHub Desktop).

**Diffs**
- *Whole file* asks git for the same diff twice: as usual (the hunks that stage, unstage and discard) and with `-U100000000` (`WHOLE_FILE`), whose context lines fill the gaps (`unchangedGaps`, by old line number). Near INT_MAX git splits the file into overlapping hunks (it doubles the context when joining them). Each gap is highlighted on its own, so a comment opened in a gap is not known in the next hunk.

**Stash**
- Stashing some files (`git stash push -- <paths>`) still keeps a picture of the whole index in the stash: files that were staged appear in it too, though they stay as they were in the working tree.

**File history and blame**
- *Blame before this change* uses the `previous <commit> <path>` that `git blame --porcelain` gives each commit (its parent, and the file's name there): the earlier blame opens at the line number the line had in the commit that changed it (`origLine`), only a guess of where it was in the parent. *Back* is a stack in `fileView.back`.
- File and folder history list 300 commits at a time (*Show more*, up to 5 000: `HISTORY_PAGE`, `HISTORY_MAX`), and blame stops at 20 000 lines (`BLAME_MAX_LINES`); both say so. Views of HEAD or the working tree are read again when HEAD moves (`useHeadKey`), not when the working file alone changes.
- Rendering 20 000 blame rows ("Show all") is slow. Closing the view, or asking again, stops git's work for it (`stopFileView`, one `LatestRun` per repository in `ipc.ts`; git commands take a `signal`).
- Folder history (`getFolderHistory`: `git log -- <folder>`, literal pathspec, 300 commits) loads the picked commit's whole file list (`getCommitDetails`) and keeps the folder's part (`filesInFolder`, moves in and out included), so a commit of 20 000 files costs the same as in the graph. Files compare with the first parent: a merge that brought the folder's changes may list nothing.

**Automatic updates**
- Nothing proves an installer is ours beyond HTTPS and the GitHub account: set `publisherName` once Windows builds are signed. Each check sends electron-updater's random staging id to github.com.

**Older items**
- A new SSH key's passphrase reaches ssh-keygen through a one-off askpass bridge (`keygenWithPassphrase` in `src/main/ssh.ts`; `askpass.cmd` for Windows' own OpenSSH, which cannot run `askpass.sh`), then the key is checked to refuse an empty passphrase. Tried with OpenSSH for Windows 9.5; Git for Windows' own ssh-keygen (when it comes first in the PATH) running the `.cmd` is untested — if it cannot, the key is refused, not left unprotected.
- A push sets the upstream only on a branch's first publish to a remote (or when its upstream is gone): an upstream with another name set after that is kept (`push` in `src/main/git/repository.ts`). One set on purpose before the first publish is replaced, as `git push -u` would; a branch that follows another one counts its pushes and pulls against it, as `git status` does.
- The locale test does nothing without a translated git.

## Working on it

```bash
npm ci
npm run dev          # app with hot reload
npm test             # vitest, real git repositories in temp folders
npm run e2e          # Playwright drives the built app (after npm run build)
npm run typecheck
npm run format:check
npm run dist:win     # installers in dist/ (also dist:mac, dist:linux)
```

- From a VS Code terminal, unset `ELECTRON_RUN_AS_NODE` before launching Electron (see [CONTRIBUTING.md](../CONTRIBUTING.md)).
- A test build that can't be mistaken for a release: `npx electron-builder --win -c.extraMetadata.version=0.3.0-dev --publish never` (after `npm run build`). Close any Leviathan running from `dist/` first, or the build can't overwrite its files.
- Features are built test-first; every git operation has integration tests against real repositories, and UI changes are checked by driving the built app with Playwright's Electron support.
