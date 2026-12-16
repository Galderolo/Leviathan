# Desktop notifications

Date: 2026-12-16. Status: design approved, plan next.

## Goal

Tell the user, while they work in another window, that something they are waiting for happened in Leviathan: a long
network operation they started finished, the remote branch they track got new commits, or a new pull request was
opened. A click brings Leviathan to the front, where it happened.

Out of scope: notifications while Leviathan is the active window (the app shows toasts then), failures of the
background fetch, pull requests opened while the app was closed, sounds or badges of our own, a per-repository setting.

## What the user sees

Only while no Leviathan window is focused (minimized, behind another window, another desktop). One notification per
repository and kind; the title is the repository's folder name.

1. **A long operation finished** (fetch, pull, push, clone) that the user started, when git worked 10 seconds or more
   (dialogs before it, such as the remote to push to, do not count):
   - done: "Push finished" / "Pull finished" / "Fetch finished" / "Clone finished";
   - stopped for conflicts (pull): "Pull stopped for conflicts";
   - failed: "Push failed: <first line of git's message>".
   Click: the repository's tab (the cloned one after a clone; a failed clone only brings the window).
2. **New commits on the tracked remote branch**, found by the background fetch: "origin/main has 3 new commits"
   (1: "origin/main has a new commit"). Counted as how much the current branch's *behind* grew in that fetch; nothing
   when it did not grow (a force-push that shrank it, no upstream, another upstream than before). Click: the tab, with
   the remote branch selected in the graph (`selectRef`).
3. **New open pull requests**, found by the background fetch: "New pull request #12: Fix login (ana)"; several:
   "3 new pull requests: Fix login, Docs, Bump deps". Click: one opens its review (`openReview`); several only the tab.
   The first list loaded for a repository this session is the baseline and announces nothing; every later load adds to
   it, and only loads that follow a background fetch announce what is not in it.

**Settings → General**, field "Desktop notifications" with three checkboxes, all on by default: "Long operations
finished", "New commits on the tracked branch", "New pull requests"; hint: "Only while Leviathan is not the active
window."

## Design

### Shared: `src/shared/notifications.ts` (pure)

- `OP_NOTICE_MS = 10_000`.
- `NoticeTarget`: `{ repo: string; kind: 'repo' } | { repo: string; kind: 'pr'; url: string } | { repo: string; kind:
  'ref'; name: string }` (`name`: the remote branch, e.g. `origin/main`).
- `DesktopNotice`: `{ title: string; body: string; target: NoticeTarget | null }`.
- `freshPullRequests(seen: Set<string> | undefined, items: PullRequest[]): { fresh: PullRequest[]; seen: Set<string> }`:
  by URL; `seen` undefined is the baseline (nothing fresh).
- `arrivedCommits(before: HeadInfo, after: HeadInfo): number`: `after.behind - before.behind` when both have the same upstream
  and it grew, else 0.

### Main: `src/main/notifications.ts`

- `showNotice(notice): boolean`: nothing (false) when `Notification.isSupported()` is false or a Leviathan window is
  focused. Otherwise an Electron `Notification` with the title and body (cut to 250 characters). The notification is
  kept referenced until clicked or closed (Electron drops the click handler of one collected). On click: the window
  restored if minimized, shown and focused, and `IPC_NOTICE_CLICK` sent with the target.
- In background-window mode (`LEVIATHAN_BACKGROUND_WINDOW`, the end-to-end tests) nothing is shown on the desktop: the
  notices are kept in a list the tests read (`globalThis.leviathanNotices`), so tests never put anything on screen.
- `app.setAppUserModelId('org.leviathan.app')` on Windows (the `appId` of the installers), so Windows shows them as
  Leviathan's.
- API: `notify(notice: DesktopNotice): Promise<boolean>` (invoke) and `onNoticeClick(cb)` (event).

### Renderer: `src/renderer/src/notify.ts`

- `noticeOp(path, op, outcome, ms)` with `op` fetch | pull | push | clone and `outcome` `{ ok: true } | { conflicts:
  true } | { error: string }`: sends when `settings.notifyOperations` and `ms >= OP_NOTICE_MS`.
- `noticeCommits(path, before, after)`: when `settings.notifyCommits` and `arrivedCommits > 0`.
- `noticePullRequests(path, items, announce)`: keeps the seen URLs per repository; sends when `announce`,
  `settings.notifyPullRequests` and something is fresh.
- `openNoticeTarget(target)`: the repository's tab (`setActiveTab`), then the pull request's review (found by URL in
  the loaded list) or the remote branch (found by name among the refs); a closed tab or a pull request no longer listed
  leaves it at bringing the window.

Hooks in `actions.ts`:

- `runOp`: for `busy` fetch, pull and push, times the git part (after the background fetch it waits for) and calls
  `noticeOp` with the outcome. `pull`, `pullBranch`, `push`, `fetchAll` and `runPastChanges` go through it.
- `cloneRepository`: times `api.cloneRepo`; target the cloned repository.
- `fetchInBackground`: reads `head` before the fetch and after `refreshRepo`, then `noticeCommits`; loads the pull
  requests with `announce`.
- `loadPullRequests(path, { announce })`: every successful load goes through `noticePullRequests` (the baseline and
  later loads); only `announce` sends.

`App.tsx` subscribes `onNoticeClick` → `openNoticeTarget`.

Settings: `notifyOperations`, `notifyCommits`, `notifyPullRequests` (booleans, `true` in `DEFAULT_SETTINGS`).

## Testing

- `tests/notifications.test.ts`: `freshPullRequests` (baseline, new, removed), `arrivedCommits` (grew, shrank, other
  upstream, none).
- `tests/notifyMain.test.ts` (Electron mocked): focused window → nothing; unfocused → shown, cut to 250; click →
  restore, focus, `IPC_NOTICE_CLICK`; background-window mode → only recorded.
- `tests/notifyActions.test.ts` (API stubbed as in `authExplain.test.ts`): a fetch of 12 s → "Fetch finished"; of 2 s →
  nothing; a failed one → first line; setting off → nothing; background fetch whose behind grows by 3 → commits notice;
  PR baseline then a new one after a background fetch → notice; click targets → tab, review, branch.
- End-to-end (`e2e/app.spec.ts`): a remote with commits the clone has not fetched; the first background fetch records
  "origin/main has 2 new commits"; a click (the event sent from main) selects `origin/main` in the graph.
