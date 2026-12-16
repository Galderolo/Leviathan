# Changelog

All notable changes to Leviathan are documented here. The format is based on [Keep a Changelog](https://keepachangelog.com), and the project uses [semantic versioning](https://semver.org).

## [Unreleased]

### Added

- **Desktop notifications** while Leviathan is not the active window: a fetch, pull, push or clone you started that took 10 seconds or more has finished (or failed, with git's reason, or stopped for conflicts); the remote branch your current branch tracks got new commits ("origin/main has 3 new commits"); a new pull request was opened. The last two come from the background fetch, and the pull requests already open when a repository is opened are not announced. A click brings Leviathan to the front on the repository's tab, with the pull request's review open or the remote branch selected in the graph. Settings → General turns each kind on or off (all on).

## [0.26.0] - 2026-12-16

### Added

- **A branch from a stash**: *Create branch from stash…* in a stash's menu makes a branch at the commit the stash was made on, checks it out and brings the stash back there (what was staged in it staged again), then deletes it. Its changes apply without conflicts however far the branch moved since. Uncommitted changes in the way can be stashed or taken along, as for a merge, and Undo takes it all back in one step.
- **Publishing to an organization or group**: *Publish repository* and the publish part of *New repository* have an *Owner* field: your own account, or one of your organizations (GitHub, Gitea) or groups (GitLab, subgroups by their whole path, those where you are at least Developer). The address under the name follows it. Bitbucket keeps its *Workspace* field. Signing in with GitHub now also asks for `read:org`, to list your organizations: an account signed in before shows only itself, with a note to sign in again (or to use a token with `read:org`).

### Fixed

- **Signing in with GitHub lasts**: GitHub refused the token of a GitHub sign-in after eight hours ("Invalid username or token"), so it had to be signed in again every day. The app's tokens expire after eight hours and come with a token to renew them, which was thrown away: it is now kept (encrypted, like the access token) and the token renewed before it expires, as GitLab sign-ins already were. An account signed in before needs one last sign-in; after that it is renewed on its own, unless the app goes six months unused. The *Sign in again* dialog no longer blames GitHub's limit of ten sign-ins, which was not the cause, and a renewal the server refuses says the token is no longer accepted instead of that it cannot be read on this computer.

## [0.25.1] - 2026-12-09

### Security

- **Opening a file in an editor started by a batch file can no longer run other commands on Windows**: editors such as VS Code (`code.cmd`) start through `cmd.exe`, which reads their arguments a second time. A file of a commit made on another system can have a double quote in its name, and *Open in editor* on it, from the commit's file list, ran what came after the quote as a command. The library that starts editors (cross-spawn 7.1.2) now escapes those arguments for that second reading ([GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m), [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh), [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f)).

## [0.25.0] - 2026-11-22

### Added

- **A repository made on this computer can be published to your account**: Push in a repository with no remotes opens *Publish repository*, which creates the project on one of your GitHub, GitLab, Bitbucket or Gitea accounts (private by default; on Bitbucket, in one of your workspaces), adds it as `origin` and pushes the branch. *New repository* on the Welcome screen can create the project too, with *Also publish to an account*. A name already taken, or a token without the permission, is said in the dialog, which stays open to try another name. Bitbucket API tokens need `admin:repository:bitbucket` to create repositories.

## [0.24.0] - 2026-11-14

### Added

- **Staged changes can be added to an older commit**: right-click a commit of the current branch → *Fixup: add staged changes here*. The commits after it are rewritten with git's own fixup and autosquash, with no list to edit and no editor; unstaged changes are set aside and come back on their own. When some of those commits are already on a remote it asks first (pushing them again needs Force push). A conflict stops it with the usual banner, and *Abort* leaves everything as before, the changes staged again. One Undo takes it all back.

### Fixed

- **The Linux AppImage keeps its place when it updates**: an update left a file of the new version's name, so launchers and the `leviathan` command (a link to the AppImage) pointed to nothing. The AppImage is now `GitLeviathan.AppImage`, with no version in its name, and each update replaces it where it is. An AppImage of 0.23.1 or earlier takes that name once, as it updates to this version.
- **On Windows, a repository keeps its account whatever the case of its path**: opened as `d:\work\game` after being given an account as `D:\Work\Game`, it had no account (another commit identity, no credentials of its own for HTTPS). The app now finds it either way, and keeps one entry per repository in its settings.
- **Every open pull request of a Gitea server that gives fewer than 50 per page is listed**: only its first page was (a server's `MAX_RESPONSE_ITEMS` may be lower). The app now goes on while the server says there are more.
- **A rebase, cherry-pick or revert that stopped part way can be undone once it is over**: one that stopped for conflicts, or at a commit to edit, was not recorded, so after *Continue* there was nothing to undo. It is now recorded when it ends (continued here or in a terminal; an abort records nothing), as one step that holds what was done while it was stopped, such as amending the commit to edit. A merge is still undone through the commit that concludes it, which brings it back with what was resolved.
- **An undo or redo that fails leaves the branches and tags as they were**: when one of them could not be moved (another git was changing it) or HEAD could not go back (uncommitted changes in the way), the ones moved before stayed moved. They now move all together or not at all, and are put back when moving HEAD fails.
- **The interactive rebase keeps the messages of commits squashed into one that ends up empty**: git drops that commit and what was squashed melds into the commit before it, which kept only its own message. It now takes the squashed messages after its own, as git's own squash does.
- **The changed files of a repository with thousands of Git LFS locks show faster**: each row went through the whole list of locks to find its own.

## [0.23.1] - 2026-11-05

### Fixed

- **New versions show up while the next one is being built**: the app looked only at the newest version listed on GitHub, and while that one's installers were still being built (most of an hour) it found no update at all, even with newer versions already published, and hid the one it had found. It now offers the newest version that is published, and keeps showing an update found while later checks fail.
- **Connecting to a new SSH host asks whether to trust it again on Windows**: since 0.23.0 ssh's question reached the app cut to its first line, so instead of the dialog with the host's fingerprint a plain text box came up. Its three lines now arrive whole, with Windows' own OpenSSH and with git for Windows' ssh.
- **A bisect where a commit marked good comes after the one marked bad says so**: it showed the bad one as found (or failed to load the repository). The bar now says there is nothing between them to test, until a later commit is marked bad or the bisect stops.
- **The interactive rebase of a range with merges no longer fails at the end with `rebase.updateRefs` on**, and no hook of the user (a global `post-checkout`) runs while it reads the list.
- **Compare with my changes leaves out a repository inside the working tree**, which it listed as a file that could not be opened.

## [0.23.0] - 2026-11-04

### Added

- **Signed commits**: a signed commit shows its signature under its author, checked here: *Verified* (by a key trusted here, or one of your own SSH keys), *Signed* (valid, by a key nothing here vouches for), *Bad signature*, expired, revoked, or not checked (the key or gpg missing); the tooltip says why. Settings → General (every repository, git's global config) and Settings → This repository pick whether commits are signed and with which key, one of your SSH keys in ~/.ssh or a secret GPG key. The commit box shows whether the commit will be signed (a click leads to the setting), and when signing fails nothing is committed: the app offers to commit without signing this once.

- **Search in the changes**: the button at the end of the search box makes it look for the commits that add or remove the text typed (git's pickaxe, `git log -S`, ignoring case) instead of messages, authors and SHAs. Enter searches the branches the graph shows and goes to the next commit found (Shift+Enter, the one before), the others are dimmed and the box says how many there are; one older than the commits loaded is loaded to show it.

- **Reflog: get lost commits back**: the repository menu → *Reflog* lists every move of HEAD, newest first (commits, amends, checkouts, resets, rebases, merges), and marks the commits that no branch, tag or remote branch has any more — left behind by a reset, an amend, a rebase or a deleted branch, even outside the app. Picking one shows it on the right, files and diffs included; *Create branch* keeps it. Its menu is a commit's (check out, cherry-pick, compare…), double-click shows it in the graph, and Esc closes it.

- **Bisect: find the commit that broke something**: a commit's menu → *Bisect: this one works, {branch} has the problem…* starts `git bisect` between that commit and the one checked out. A bar under the toolbar shows the commit to test, checked out, and roughly how many steps are left, with *Good*, *Bad* and *Skip* (any commit's menu marks that commit instead); the graph marks the commits good, bad, skipped and the one to test. Once found, the bar names the first bad commit, selected in the graph, and *Finish* goes back to the branch it started from (*Stop bisecting* does too, at any time). Uncommitted changes in the way of the next checkout can be stashed and the bisect goes on. A bisect started in a terminal shows the same, with its own words for good and bad.

### Fixed

- **A key's passphrase is asked for with Windows' own OpenSSH too** (signing a commit with an SSH key, or ssh itself): it could not run the app's prompt.
- **The interactive rebase of a range with merges opens with uncommitted changes too**: git's list of it is made in a throwaway clone with nothing checked out, so the changes no longer stop the dialog, and starting the rebase offers to set them aside as any rebase does.
- **Compare with my changes lists the new files git does not track yet**, with their contents as added.

## [0.22.1] - 2026-11-04

### Fixed

- **A token the server no longer accepts is explained**: when a fetch, pull or push fails because the remote refused the credentials of the repository's account ("Invalid username or token"), the app says the token was revoked or has expired — GitHub keeps ten sign-ins per account and app, and signing in again elsewhere revokes the oldest — and offers *Sign in again*, which opens Settings → Accounts and starts signing in with GitHub (or GitLab). A token that cannot be read on this computer says why (the system's own words), in that message and when the pull requests or the account are read.

## [0.22.0] - 2026-11-03

### Fixed

- **Push right after opening a repository** asks where to publish a branch, as it does later: pressed before the app had read the repository, it pushed without asking (or said the branch was detached).

### Added

- **Worktrees**: a branch's menu → *Open {branch} in a new worktree…* checks it out in a folder of its own (next to the repository's by default) and opens it in a new tab, without switching branch here; both share their history and commits. A WORKTREES section in the side panel lists them (open in a tab, show the folder, copy its path, remove one, asking again when it has uncommitted changes) and forgets those whose folder was deleted by hand.
- **Several commits at once**: Ctrl+click (⌘ on macOS) adds a commit of the graph to those picked, Shift+click picks the ones between; right-click one of them to cherry-pick them all (oldest first), revert them all (newest first) or copy their SHAs. Undo takes the whole lot back.
- **The interactive rebase and *Checkout and merge* with uncommitted changes in the way** offer the same choice as a merge or a pull: stash them and bring them back once it is done (when the rebase stops at a commit to edit or for conflicts, they wait in the stash), or only stash them.
- **Squash merge**: a branch's menu → *Merge {branch} into {current} as one commit (squash)* stages its changes as one, and gives the commit box a message listing its commits (when nothing is typed in it); clashes are left as conflicts to resolve first. Undo takes it back.
- **Compare two commits, a branch with the current one, or a commit with your changes**: select a commit, right-click another one → *Compare with …, selected before*; or a branch's menu → *Compare {current} with {branch}*; or a commit's menu → *Compare with my changes (working tree)*. The files that differ are listed with their diffs (images included), the two sides can be swapped, and Esc closes it.
- **Conflicts that are easy to find and read**: the conflict editor colours the code and marks the words that differ between the current and the incoming side, as the diff does, with line numbers. It opens at the first conflict, folds the long stretches without conflicts, marks each conflict by the scrollbar (orange, green once resolved; a click goes there), and "Conflict 1 of 3" with its arrows (or Alt+↑ / Alt+↓) goes from one to the next. The two sides show side by side or one over the other, with the same switch as the diff.

## [0.21.0] - 2026-10-29

### Added

- **Images in the diff**: a changed image (PNG, JPEG, GIF, WebP, BMP, ICO, AVIF, and TGA, common for game textures) shows as the pictures before and after, side by side, with their size in pixels and bytes (two of the same size can also be compared with a divider swiped across or one over the other), instead of "Binary file" — for uncommitted changes, commits, file history and pull request reviews. A conflicted image shows its current and incoming sides in the conflict editor, to take one seeing them. Images in Git LFS show too, from the files downloaded here (nothing is fetched); one not downloaded says so.
- **Delete branches whose remote branch is gone**: when branches were deleted on the server (often once their pull requests were merged), a button in the LOCAL header (and the menu of such a branch) lists them to delete at once. Only branches that had a remote branch are listed, never one that was not pushed, nor the one checked out; a branch with commits found on no other branch comes unchecked and says how many (a squash merge leaves them so). One Undo brings them all back.
- **Pull, merge, rebase, cherry-pick and revert with uncommitted changes in the way**: instead of git's error, the app names the files (a rebase refuses for any change) and offers to stash them and bring them back once it is done, or only to stash them. When the operation stops for conflicts, the changes wait in the stash and the app says so. Undo goes back with the changes in one step.
- **Checkout with uncommitted changes in the way**: when changes would be overwritten by switching branch (or checking out a commit or a pull request), the app names the files and offers to stash them and check out, take them along (stashed and applied on the other branch; where they clash, the files are left with conflicts and the stash is kept), or discard those files and check out, instead of git's error. Undo goes back to where you were, with the changes, in one step.
- **Interactive rebase with merges**: a range of commits with merges among them no longer refuses the interactive rebase. The merges are kept as they are (git's own `--rebase-merges` plan), shown as fixed rows, with a dashed line where a merged branch starts; each commit can still be reworded, edited, squashed, fixed up or dropped. Commits are not moved across branches there (without merges, reordering is as before).
- **Several consoles in the terminal**: the + in its header opens another console of the repository in a tab of its own, each with its shell and what it ran; the × on a tab closes it. URLs in the output (the one `git push` prints to open a pull request, for example) open in the browser with Ctrl+click (⌘+click on macOS). The terminal's font size is in Settings → External tools.
- **Undoing a hard reset brings back the changes it dropped**, staged and not, along with the branch.
- **Undo a discard, and stashes**: discarded changes (whole files, new files, a hunk, or everything) come back with Undo (Ctrl+Z), exactly as they were, and Redo discards them again. Saving, applying, popping and deleting a stash can be undone too. Only files over 50 MB are not kept for it (a game's assets can be gigabytes): then the app says that action cannot be undone. Undo refuses, as ever, when a file was edited since.

### Fixed

- **Stash no longer says there is nothing to stash** for a change made a moment before the app saw it: git is asked first.
- **The first commit of an empty repository can be undone**: its files are left staged, and Redo commits them again.
- **Undoing a merge commit made with `--no-ff`** (one that could have fast-forwarded) brings the merge back as such: committing it again makes a merge, not a plain commit of the other branch.
- **An open diff follows a file that became untracked** (`git rm --cached` in a terminal) or tracked again, instead of showing no changes.
- **Accounts on a server of your own**: Settings → Accounts says how to add GitHub Enterprise, a GitLab of your own or Gitea (Add account, with the server as host and a token created there).
- **Undoing a stash of all changes (or a discard of everything) no longer risks a change the app had not shown yet**: the copy kept for undo was made from the files of the last refresh, so a change made just before (by another program, or right after an undo) could go with the stash and not come back. The copy is now made from what git sees at that moment.
- **The ✕ beside a branch says what it means** on hover: its remote branch no longer exists (deleted on the server, often once its pull request was merged), and the branch keeps its commits.
- **A stash that clashes with the files when applied** says that they are left with conflicts to resolve and that the stash is kept, instead of git's report.
- **Undo no longer takes in what a background fetch brought**: tags fetched while a commit (or any action) ran were part of it, and undoing it deleted them. An action now waits for a fetch under way, and none starts until it is done.
- **Installing git-lfs**: its progress shows whole lines; where the app cannot install it, the LFS section offers to copy the command (also after the question was turned down); accepting it while the repository is busy says so instead of taking over; closing the tab it installs from asks first (the install goes on).
- **A refused pull request change** (closing one without the right to) no longer blames the token alone: the account's role on the project may be what is missing.
- **Signing in with GitHub** waits through a dropped connection or a GitHub server error while you enter the code.
- **The changed-file headers fit the narrowest panel**: with files checked, the buttons say the action and the count ("Stage (3)", "Discard (3)…", with the whole sentence as a tooltip), so the title stays in sight; in Spanish "Quitar selección" no longer reads as "deselect". The divider between the lists moves with the arrow keys too.

## [0.20.0] - 2026-10-28

### Changed

- **Leviathan is now called Git Leviathan**: typing "git" in the Windows search (or Spotlight, or a Linux menu) finds it, and the name tells it apart from other apps called Leviathan. Updating renames its shortcuts; settings, accounts and the `leviathan` command stay as they were.

## [0.19.0] - 2026-10-28

### Added

- **A terminal inside the app**: the Terminal button, or Ctrl and the key left of 1 (Ctrl+` / Ctrl+º), opens a console below the graph, in the repository's folder, as in VS Code. Everything a console does works there: git with all its commands (interactive ones too, such as `git add -p`, `git rebase -i` or the editor for a commit message), and any other program. Each repository keeps its own while you switch tabs or hide it, and what you do there shows in the graph at once. On Windows it runs the shell chosen as the terminal in Settings (Command Prompt, PowerShell 7 or Git Bash), Windows PowerShell otherwise; on macOS and Linux, your own shell. Ctrl+C copies what is selected (otherwise it stops what runs), Ctrl+V pastes (⌘C and ⌘V on macOS). The separate terminal window is still in the button's menu.
- **Where the changes are, beside the diff's scrollbar**: as in VS Code, red marks for deleted lines and green ones for added lines show where each change is in a diff, which helps most with the whole file shown; a click on them goes there.

### Fixed

- **Git LFS beside hooks of another tool** (husky and the like): setting LFS up failed with "Hook already exists" and left every LFS hook out. It now sets up the hooks that are missing, downloads the large files, and explains what to add to the other tool's hooks, with git-lfs's instructions to copy (without them a push does not upload the large files).
- **Installing git-lfs**: when GitHub limits how often it can be asked from your network, the app says so and when to try again; the question no longer opens on top of *What's new*; the failure message no longer ends a sentence with two periods; on Windows without `LOCALAPPDATA` it still installs into your own `AppData\Local`; and git-lfs installed by hand is noticed even when you come back to the window right away.
- **Closing a file history, folder history or blame stops git's work for it**, which could keep the CPU busy on a big repository.
- **No false warning about the account's host** when a repository's remote goes through an SSH alias (`git@github-work:…`).
- **The dividers move with the left button only** (between the changed-file lists, the side panels' edges and the graph's columns), and a checked file still shows when the mouse is over it.
- **Resolving a conflicted file no longer closes the next one you opened**: picking a side or saving a resolution closed whatever file was open once it finished, so a file opened right after (while the first one was still being resolved) closed by itself.
- **Settings and accounts are saved even when Windows holds the file for a moment** (an antivirus or the search indexer reading it): the save is tried again instead of being lost.

## [0.18.1] - 2026-10-28

### Changed

- **Settings per repository** keep only what depends on the project: automatic fetch, pull mode, push after commit, commits loaded at a time, editor and diff tool. The terminal and avatars are general again (a value given to a repository in 0.18.0 is no longer used), and the repository's section sits apart at the bottom of Settings, with its name.

## [0.18.0] - 2026-10-28

### Added

- **Settings per repository**: a repository can have its own automatic fetch (for example every minute for one project and never for the rest), pull mode, push after each commit, commits loaded at a time, avatars, editor, terminal and diff tool, in Settings → This repository or from the toolbar's repository menu. Each one starts as "Same as general" and follows the general setting, also when it changes later; a mode picked in the Pull menu, or the push checkbox under the commit box, changes the repository's own value when it has one.

## [0.17.0] - 2026-10-27

### Added

- **Keyboard shortcuts**: in the lists of changed files (once clicked), the arrows go from file to file with its diff, Space stages or unstages the files checked or the one open and goes on to the next, and Delete discards them after asking. New shortcuts for fetch (Ctrl+Shift+F), a new branch (Ctrl+B), stashing (Ctrl+Shift+S), going to a tab by its number (Ctrl+1…9) and Settings (Ctrl+,); F1 lists them all in Settings → Keyboard shortcuts, and the toolbar's tooltips name them. On macOS, ⌘ instead of Ctrl.
- **Install git-lfs from the app**: a repository that keeps its large files in Git LFS, opened or cloned on a computer without git-lfs, asks once whether to install it, and the LFS section offers it too. On Windows the official git-lfs is downloaded, checked against its published checksum and installed for the user only, without administrator rights; on macOS it is installed with Homebrew, and on Linux with the system's package manager, which asks for the password (where the app cannot install it, it says how). The repository is then set up and its real files replace the small pointers, without restarting the app.
- **Choose and arrange the graph's columns**: right-click its header to hide or show the author, date and SHA columns, drag their headers to put them in another order, as with the tabs, and drag their edge to make them wider or narrower (a double click gives back the usual width); the choice is kept for every repository.
- **Commit message template**: with git's `commit.template` set (for a repository or globally), the commit box starts from it — its first line as the summary, the rest as the description, without its comment lines — and again after each commit. As in git, the template left as it is cannot be committed, and *Amend* from it takes the last commit's message.

### Fixed

- Lines picked in a diff (to stage or unstage them on their own) were let go as soon as the repository was read again — coming back to the window, which a click from another app does, or any file changing on disk — although the diff had not changed. They now stay picked; they are still let go when the file itself changes, since its lines may have moved.
- In a narrow window the side panels could squeeze the graph between them to nothing. They now narrow first (their widths come back when the window is wider), the graph keeps room to be seen and scrolls sideways when its columns do not fit, instead of cutting the last ones off, and the toolbar keeps its buttons' icons, with their names in the tooltips, instead of running the repository's name over them.
- git-lfs installed where the app did not look (Homebrew's folders, for an app opened from the Finder on macOS; a per-user install on Windows) was reported as missing: it is now found there.
- Installing git-lfs while the app was open was only noticed after the next checkout, so locks did not load until then: coming back to the window now notices it.
- An account whose token cannot be read on this computer (a profile copied from another computer or user account) made the pull requests section disappear without a word. The section now says so and links to Settings → Accounts, where signing in again or a new token fixes it.
- The history of a file renamed and staged, but not committed yet, was empty: it now follows the file back from the name it has in the last commit.
- The history of a file whose name has quotes, backslashes or tabs (possible on Linux and macOS) showed an empty diff for each commit: git writes those names quoted, and they are now read back as they are.
- Blame failed in every repository without the file `blame.ignoreRevsFile` names (a setting often made globally for the repositories that have one, such as `.git-blame-ignore-revs`). Files that are missing are now left out; the ones that are there still apply.
- Pressing *Undo* (or *Redo*) again before the first one finished applied the same change twice; a press while one is being applied is now ignored.
- The pull request list stopped at the 50 most recently updated: it now reads the next pages too, up to 500.
- A clone with an account that succeeded but could not be set to use that account was reported as a failed clone, and not opened. It now opens, and says the account has to be picked again.
- Two quick checkouts could leave the LFS patterns of the first one on screen until the next change.
- Checking out a pull request failed with git's "cannot lock ref" when a local branch was in the way of its name: one named `pr` (for `pr/7`), or `feature/old` for a pull request from `feature`. It is now checked out as `pr-7`, or as `pr/N` like a branch name taken by other work.
- Adding an account that is already there (by token, or signing in again) renewed its token but dropped the name and email typed in the form, and said the account was added: it now takes them, as editing the account would, and says the account was updated.
- Pushing a branch that follows another one on purpose (`git branch -u origin/develop`) made it track the pushed branch instead; once the branch is published, that upstream is kept and the push goes where the branch already is, even when it follows another remote's branch. A first publish still tracks the new branch, as `git push -u` does, and a branch started from another remote's branch (`upstream/main`) asks which remote to publish it to when there are several. *Create pull request* accepts a branch that follows another one, if the branch of its name on the remote has its commits.
- An open file history, folder history or blame is read again after a commit, checkout or pull (in the app or outside it), keeping the commit picked; it used to show what it found when opened.
- A conflicted file deleted on both sides showed a raw "ENOENT" error in the conflict editor; it now says what happened and what the buttons do.
- Shift+click on a file's checkbox gives the whole range the state that checkbox takes: a range can now be unchecked that way too, not only checked.
- *Ignore* on a file whose name has `[`, `*`, `?` or a backslash (`pages/[id].tsx`) ignored other files its name matched as a pattern, not that one: the name is now written literally in .gitignore.
- A merge, cherry-pick, revert or rebase (by drag and drop or from a menu) that stops for something other than conflicts says what git found, without its hints about commands the app does not offer — as the interactive rebase already did.
- A conflicted file marked resolved from the list (its button or menu) left the conflict editor showing it; the staged result is shown instead. Going from the conflict editor to a plain diff in the same pane could also leave the window blank.

## [0.16.0] - 2026-10-26

### Added

- **Avatars**, off by default (*Settings → General*): the authors' pictures in the graph, commit details and histories, from the repository's server through your account (GitHub, GitLab, Bitbucket or Gitea), GitHub's private emails and Gravatar; the initials stay without one. Turning them on means asking those services about each author's email (the README says what goes where).
- **Blame before a change**: in a blame, the button on a commit's lines (or a line's right-click menu) opens the blame of the file as it was just before that commit, under the name it had then, at the place of that line. Go on back in time from there, and *Back* returns step by step.
- **Pick who a commit is by**: the commit box shows the identity the next commit will have (and where it comes from: an account, the repository, git's global configuration); a click picks an account's, one typed before, another one, or the global identity, for that repository only.
- **The right account by default**: a repository with no identity of its own, opened in the app, takes the identity of the account that owns it, or else of an account that may push to it (asked to GitHub, GitLab, Bitbucket or Gitea). An identity the repository already has is never replaced.
- **Edit a conflicted file by hand** in the conflict editor: *Edit by hand* opens the whole file as text, with the blocks you chose already resolved and the others still marked, to change anything in it (a block, or any other line). Saving warns if conflict markers are left, keeps the file's line endings, and marks it resolved.

### Changed

- Account tokens are encrypted and read with Electron's newer secure storage calls (the old ones are going away); tokens saved by earlier versions still open, and a token whose key the system rotated is encrypted again with the new one.
- Tabs with commits to pull or push are no longer tinted blue or green: the tint could pass for the tab showing. Only that one stands out; the ↓ and ↑ counts stay.

### Fixed

- A repository whose remote goes through an SSH alias (a `Host` in ~/.ssh/config, the usual way to use two accounts on one server, as in `git@github-work:org/app`) is matched to its account: its pull requests, its default commit identity and its authors' pictures work. The real host is read with `ssh -G`, which connects to nothing.

## [0.15.1] - 2026-10-26

### Security

- Generating an SSH key with a passphrase no longer puts the passphrase on ssh-keygen's command line, where other users of the computer could read it while the key was being made (Linux, macOS). ssh-keygen now asks the app for it; with an OpenSSH too old for that (before 8.4), no key is created and the app says why, rather than a key without the passphrase.

### Fixed

- File and folder history said nothing when they stopped at the latest 300 commits: they now say so, with *Show more* (up to 5 000). A blame cut at 20 000 lines says so too.
- A commit that only renamed a file shows "Renamed from …, with no other change" instead of "No changes to show".
- Typing into a dialog the moment it opened could lose its other fields (*Generate new key* then failed with "Cannot read properties of undefined").
- Dropping a branch onto another one that is not checked out, then *Checkout … and merge … into it*, asks first: it says which branch you will be left on, and that your uncommitted changes go along.
- *Take current file* and *Take incoming file* in the conflict editor ask first when the file was edited since git left it in conflict (by hand, or in an editor), instead of replacing those edits without a word.
- An interactive rebase that stops for something other than conflicts (an untracked file in the way, a step that failed) says what git found, instead of "usually for conflicts".
- A pull, push or fetch started while the automatic fetch was running could fail with "cannot lock ref" (or make the automatic fetch fail): it now waits for the automatic fetch to end. Checking out a pull request waits too.

## [0.15.0] - 2026-10-26

### Added

- **Reorder the tabs** by dragging them; the order is kept for the next start.
- **Whole file in diffs**: the new button next to the layout switch fills the space between hunks with the file's unchanged lines, to read a change in its context. Hunks keep their stage, unstage and discard buttons and line selection; works in one column and side by side, for the working tree, the index and commits. The choice is remembered.
- **Tabs show what is waiting on the remote**: the commits the checked-out branch has to pull (↓, blue) and to push (↑, green), the same counts as the Pull and Push buttons, on every tab and not only the one showing. A tab with something to pull is tinted blue, one with only something to push green.

## [0.14.0] - 2026-10-23

### Added

- **Folder history**: a file's menu → *Folder history* lists the commits that changed something in its folder; pick one to see the files it changed there and their diff. In any history or blame, the folders in the path at the top open their own history, to go up a level.
- **Choose your terminal** (Settings → External tools) for the *Terminal* button: Command Prompt, Windows PowerShell, PowerShell 7, Windows Terminal or Git Bash on Windows; Terminal, iTerm or Warp on macOS; GNOME Terminal, Konsole, Xfce Terminal, kitty, Alacritty or WezTerm on Linux; or any command. It opens in the repository's folder.

### Changed

- Merging a reviewed pull request offers only the methods the project allows (for example squash when it takes no merge commits), its default first: GitHub's merge settings, GitLab's squash setting, Bitbucket's merge strategies of the target branch, Gitea's merge styles.

### Fixed

- A pull request review leaves nothing behind once it ends: the ref that held its commits (`refs/leviathan/review/N`) is deleted.
- A review starts even when the ref of an earlier one is locked by another git.
- A terminal command with `{folder}` refuses, on Windows, a folder whose path has a `%` in it (cmd would have read it as a variable and opened another folder).

### Security

- Windows: a program placed at the root of a repository with the name of one the app starts (`git.exe`, `cmd.exe`, an editor's command) could run instead of it as soon as that repository was opened, because Windows looks in the working folder before the PATH. The app now turns that search off for itself and everything it starts, and starts editors, terminals and cmd by their full path.

## [0.13.0] - 2026-10-23

### Added

- **Review pull requests in the app** (GitHub, GitLab, Bitbucket, Gitea): a pull request's menu → *Review* shows its files and their diff (fetched with git: nothing is checked out and your branches are not touched) and its conversation, including comments on lines. Add a comment, approve it, and merge it on the server (merge commit, squash or rebase, as the provider allows).
- **Interactive rebase**: drag a commit by its grip to move it, and *Edit* stops at a commit so you can change it (edit the files, commit with *Amend previous commit*, then *Continue*).
- **Syntax highlighting in diffs** (changes, commits, file history), in both themes, with the changed words still marked. C#, shaders, Unity's YAML assets, USS/UXML, JavaScript/TypeScript, JSON, XML, Python, C/C++, Java, Kotlin, Go, Rust, Lua, shell, PowerShell, SQL and more; very large hunks stay plain so diffs open fast.

### Changed

- A push refused because the remote branch has commits that are not here yet ("fetch first") asks to pull them and push again, instead of showing git's hints.
- While a merge, rebase, cherry-pick or revert waits to be continued, the uncommitted changes row stays in the graph even with no changes, so its banner (*Continue*, *Abort*) is always at hand.
- The side panel stays quick with thousands of branches and tags: only the rows in view are drawn. With 4 500 refs, folding a section or typing in the filter took up to a second; now it takes a few tens of milliseconds.

### Fixed

- An account whose token stopped working (revoked or expired) says so in the pull requests section, with a link to Settings → Accounts, instead of only "GitHub rejected the token (401)".
- The editor presets find Rider, Visual Studio, Sublime Text, Notepad++, VS Code and Cursor where their installers put them when they are not on the PATH (Rider showed "rider was not found" although installed).
- Git LFS on a server without file locks (Bitbucket Cloud): the side panel says the server has no locks instead of showing git-lfs's "Repository or object not found" error, and the lock actions are hidden there.
- LFS patterns with spaces show them as spaces, not as `[[:space:]]`.

## [0.12.0] - 2026-10-23

### Added

- **Bitbucket Cloud accounts**: add one with an Atlassian API token (*Settings → Accounts → Add account*, the form lists the scopes it needs). Push and pull without passwords, clone from the repositories of your workspaces, and see, check out, open and decline pull requests. Commits use the account's primary email (Bitbucket has no no-reply address). Bitbucket Data Center servers can still be added as "Other".
- *Add to Bitbucket* next to the SSH keys.

### Changed

- Applying or popping a stash that changes files you have changed too says so (git refuses, to keep your changes) and offers *Stash mine and apply*: your changes to those files go into a stash of their own, then the stash you picked is applied.

### Fixed

- Choosing VS Code as the diff and merge tool failed with "Unknown merge tool vscode": git does not know VS Code by name, so Leviathan now tells it how to run it (its diff, and its three-way merge editor).

## [0.11.0] - 2026-10-23

### Added

- **Sign in with GitLab** (gitlab.com) from *Settings → Accounts*: allow Leviathan on the page that opens in the browser, no token to create. The sign-in renews itself in the background (GitLab's tokens last two hours).
- **Stash some files**: right-click a file (or several selected ones) in the uncommitted changes → *Stash this file* / *Stash N files*. The toolbar's Stash still stashes everything.

### Changed

- Settings is organized in sections (General, External tools, Accounts, SSH keys, Updates, About), and every change is saved at once: there is no Save button any more.
- GitLab accounts send their token as `Authorization: Bearer`, which takes both personal access tokens and the tokens of a GitLab sign-in.

## [0.10.0] - 2026-10-23

### Added

- **Open files in your editor**: pick VS Code, Cursor, Rider, Visual Studio, Sublime Text, Notepad++ or any command in *Settings → External tools*. Files open from their menu (from the diff, at the first changed line) and the repository from the repository menu.
- **Diff and merge tools**: show a file's change (uncommitted, staged or in a commit) in your diff tool, and resolve a conflicted file in your merge tool: the one set in git's config, or one picked in Settings.
- **`leviathan .` from a terminal** opens the repository of that folder, in a new tab of the open window. On Windows, *Settings → External tools → Add the leviathan command* puts it on your user PATH; on macOS and Linux, Settings shows the command that creates it.

### Changed

- Starting Leviathan while it is open brings the open window forward instead of opening a second one.
- Discarding several files asks with how many there are (and how many are new) instead of listing their paths, which made the dialog huge.

### Fixed

- Settings scrolls on short windows; its Save and Cancel buttons could end up off screen.

## [0.9.4] - 2026-10-23

### Changed

- After switching branches (or checking out a commit or a pull request), the uncommitted changes you brought along are shown; with none, the commit you are now on. A double-click on a branch used to leave its last commit on screen.

### Fixed

- A stash lists the untracked files it keeps (with the untracked icon) and shows their content; it used to say "0 files changed" for a stash of new files only.
- Applying or popping a stash whose untracked files already exist in the folder says so in one sentence (git leaves them as they are, applies the rest and keeps the stash) instead of listing git's messages file by file.
- The Push button counts the commits of a branch that was never pushed (the ones marked ↑ in the graph); it only showed a number once the branch had an upstream.
- A cherry-pick, revert, merge, rebase or pull that stops for conflicts no longer shows git's output as an error: a short note says what to do, and the changes view opens with the banner and the conflicted files.

## [0.9.3] - 2026-10-22

### Changed

- Drag the borders of the BRANCH / TAG and GRAPH column headers to resize them; the widths are remembered (the same in every repository) and a double-click on a border resets it.
- A graph wider than its column scrolls sideways instead of widening the column: a bar under it, Shift + wheel, or a trackpad's horizontal swipe.

## [0.9.2] - 2026-10-22

### Changed

- The graph column keeps room for several lanes even when the history is a straight line, instead of shrinking to one.

### Fixed

- No more "Cannot find latest.yml … 404" while a new version is still being published: until its installers are uploaded, there is simply no update yet.

## [0.9.1] - 2026-10-22

### Changed

- The SSH keys in Settings are folded away behind a *Show keys* button.
- The commit search and the side panel filter have an × to clear them (Esc clears them too).
- *Require locking before editing* (Git LFS) asks first: it makes matching files read-only at once.

### Fixed

- *Discard changes* on a submodule puts it back on the recorded commit (it did nothing); changes made inside a submodule are discarded from its own tab.
- Without git-lfs installed, the LFS section no longer offers to track patterns or shows "No locked files".
- One `.gitmodules` entry pointing outside the repository no longer hides every submodule.
- "Lock 1 files" now reads "Lock file".

## [0.9.0] - 2026-10-22

### Added

- What's new: the notes of every version, pre-releases included, from the GitHub releases (or the notes that came with the app when offline). Click the version in the status bar, or open it from Settings; it also opens once after an update.

### Fixed

- While a pull or a checkout writes files (LFS downloads included), they no longer show up as changes for a moment: refreshes wait until git releases the index.

### Changed

- New versions are noticed sooner: Leviathan looks for them every half hour, and when you come back to the app (at most every ten minutes), instead of every six hours.

## [0.8.1] - 2026-10-22

### Fixed

- After picking a branch in the side panel, a pull no longer dims the commits it brings: the highlight follows the branch as it moves.
- Submodules showed as not initialized when the repository's path was spelled differently from the one git reports (a symlinked folder, a Windows short name).

## [0.8.0] - 2026-10-22

### Added

- Submodules: a SUBMODULES section in the side panel shows each one's state (not initialized, other commit than the recorded one, changes inside), with *Update all*, *Initialize and update*, *Check out the recorded commit*, *Open in a new tab* (or double-click) and *Open folder*. A note says when submodules are not at the commits the branch records.
- The diff of a submodule lists the commits it brings in or takes away, instead of two commit hashes.
- Cloning includes submodules (an option in the clone form, on by default). A submodule that cannot be fetched no longer fails the clone: the repository opens with a warning.
- Updating a submodule refuses when the commits checked out in it are on no branch, instead of leaving them behind.

### Fixed

- Collapsed or expanded folders and sections of the side panel are kept when switching tabs, and after a restart.

## [0.7.0] - 2026-10-22

### Added

- `Ctrl+P` pushes and `Ctrl+L` pulls the current branch.
- "Push to origin/<branch> after committing" under the commit message: each commit is pushed right away (the choice is remembered).

### Changed

- *Set up Git LFS* asks first, and says that it adds the Git LFS settings to your user's Git configuration.
- The README has a code signing policy and a privacy policy, linked from every release.
- Much faster with big repositories (thousands of changed files, tens of thousands of files in a commit, thousands of branches):
  - File lists only draw the rows on screen: a commit with 35 000 files opens in a quarter of a second instead of freezing for two, and typing a commit message with 13 000 changed files no longer lags.
  - Ahead/behind counts are only worked out again for branches that moved (a refresh with 1 500 branches went from about a second to a tenth).
  - When `git status` gets slow because the index's file timestamps are stale (files copied, touched by other tools, or LFS files), Leviathan refreshes them, as `git status` in a terminal does.
  - Changes inside ignored folders (Unity's `Library/` and `Temp/`, build output…) no longer trigger refreshes, and changes that never stop still show up every two seconds.
  - Staging, committing and similar actions wait a moment when another Git program holds the index, instead of failing with "index.lock exists".

## [0.6.0] - 2026-10-22

### Added

- Git LFS: in repositories that use it, an LFS section in the side panel lists the tracked patterns and the locked files (yours and other people's), and files that go through LFS carry an LFS tag. Lock and unlock files from their menu; someone else's lock can be forced open after a confirmation. Track new patterns (optionally lockable) from the section or a file's menu, also in a repository that does not use LFS yet; files already staged that the new pattern covers are staged again through LFS. A file you changed that someone else locked is flagged in red, with a warning above the commit button.
- A staged file over 50 MB that is not in Git LFS gets a warning above the commit button (GitHub rejects files over 100 MB), with a button that tracks its extension with LFS and stages it again through LFS.
- Files that should go through Git LFS but were staged with their whole content (staged before their pattern existed, or without git-lfs) get a warning above the commit button, with a button that stages them through LFS. A file whose working copy changed since it was staged is never replaced: you are asked to stage it again instead.
- When a repository uses Git LFS but git-lfs is missing or not set up, the side panel says so, with a link to download it or a button that sets it up (`git lfs install`) and downloads the LFS files.

## [0.5.0] - 2026-10-22

### Added

- Graph: hide branches or show only one (right-click a branch; a bar above the graph shows all again), dim the commits outside the history of the branch picked in the side panel, and see which branches have an open pull request (#N on their labels).
- Automatic updates from the GitHub releases: shortly after start and every few hours Leviathan looks for a newer version and says so in the status bar. The Windows installer build and the Linux AppImage download and install it with one click (then restart); the portable .exe, the .deb package and macOS open the release page instead. Settings → Updates turns the checks off or runs one now.

## [0.4.0] - 2026-10-22

### Added

- Diffs highlight the words that changed inside each changed line, and can be shown side by side (old | new) with the switch in the diff header; the choice is remembered.
- File history and blame: right-click any file (unstaged, staged or in a commit). The history follows renames and shows the file's diff in each commit; blame shows who last changed each line, including lines not committed yet, and takes you to that commit in the graph.
- Close a pull request from its menu in the side panel (GitHub, GitLab, Gitea).
- Select several files in the unstaged or staged list (checkboxes, Ctrl+click, Shift+click for a range, or the header checkbox for all) and stage, unstage or discard them together; right-clicking a selection offers the same.
- Drag the divider between the unstaged and staged lists to give one of them more room; the position is remembered.
- Sign in with GitHub from Settings → Accounts: Leviathan shows a code, you enter it on GitHub in the browser and the account is added, no token to create. Organizations that restrict OAuth apps must approve Leviathan before their repositories are reachable with it.

### Fixed

- The pull request list reloads when accounts or remotes change; rows show source → target.
- Interactive rebase: a refused rebase keeps the dialog and what was typed; a stopped one shows a short message and the conflicted files; no shortcuts act behind the dialog or Settings; its temporary files are removed at the end.
- The open diff follows its file when it is staged or unstaged whole, and closes when the file has no changes left.
- Undo/redo messages for an action that can no longer apply say which one, translated.
- Adding an account that is already there (signing in again, or a new token) renews its token instead of adding it twice.
- Signing in and the token page ask for the `workflow` permission, without which GitHub refuses pushes that change files in `.github/workflows`.

## [0.3.1] - 2026-10-22

Same app as 0.3.0, released again so every platform has its installers.

### Fixed

- The macOS installers were missing from the 0.3.0 release.

## [0.3.0] - 2026-10-21

### Added

- Commits that are not pushed yet show a small arrow at the end of their message in the graph.

- Pull requests: the open pull requests (merge requests on GitLab) of the repository appear in the side panel when one of your accounts is on its remote; open, check out or copy the link of any of them, and create one from a branch (right-click it). Works with GitHub, GitLab and Gitea. GitLab tokens need the `api` scope to create merge requests.

- Pull a branch that is not checked out (right-click it: *Pull … (fast-forward)*), without switching to it.

- Interactive rebase: right-click a commit and reorder, reword, squash, fixup or drop the commits after it. A conflict stops the rebase with the usual banner and conflict editor. A rebase that finishes without stopping can be undone.

- Conflict editor: current and incoming versions side by side, per-block choices, whole-file sides (including deletions).

- Undo and redo (toolbar buttons, Ctrl+Z / Ctrl+Shift+Z) for commits, amends, checkouts, branch and tag changes, merges, rebases, cherry-picks, reverts, resets and pulls.

### Changed

- After a pull, the message names the branch that was pulled and says when it was already up to date, and the graph scrolls to the new tip.

## [0.2.0] - 2026-10-21

### Added

- Accounts: several GitHub, GitLab, Gitea or other accounts with encrypted personal access tokens. A repository bound to an account commits with its name and no-reply email and pushes/pulls with its token. Clone from an account's repository list.
- Fetch button in the toolbar.
- Choose the starting point when creating a branch.
- Branches, remote branches and tags show when they were last updated.
- A bar above commit details points back to uncommitted changes and the commit box.

### Fixed

- Esc closes Settings wherever the focus is.

## [0.1.0] - 2026-10-21

First public version.

### Added

- Visual commit graph with coloured lanes, rounded elbows, lane-coloured row bands, branch/tag labels, author initials, WIP node and stashes.
- Repository tabs restored between sessions; open, clone and init repositories; recent repositories.
- Side panel with local branches (folder tree), remotes, stashes and tags, with ahead/behind counters and filter.
- Staging of files, hunks and individual lines; discard, ignore, commit and amend.
- Diff viewer for working tree, index and commits.
- Branch operations: create, checkout, rename, delete, merge, rebase, push, delete on remote; drag a branch onto another to merge or rebase.
- History operations: cherry-pick, revert, reset (soft/mixed/hard), detached checkout, tags.
- Fetch, pull (ff / ff-only / rebase), push, force push with lease, remote management, remote choice when publishing a branch, automatic background fetch.
- Private repositories: in-app prompts for HTTPS credentials, SSH key passphrases and unknown host keys; SSH key list and generator.
- Stash save/apply/pop/drop.
- Merge/rebase/cherry-pick/revert conflict banner with abort and continue.
- Commit search, live refresh on file changes, dark and light themes, English and Spanish interface.
