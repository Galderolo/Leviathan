import type { HeadInfo, PullRequest } from './types'

/** A network operation the user started is announced when git worked this long (dialogs before it not counted). */
export const OP_NOTICE_MS = 10_000

/** Where a click on a notification leads, in the repository `repo`. */
export type NoticeTarget =
  | { repo: string; kind: 'repo' }
  | { repo: string; kind: 'pr'; url: string }
  /** `name`: the remote branch, e.g. `origin/main`. */
  | { repo: string; kind: 'ref'; name: string }

/** A desktop notification, shown by the main process only while no Leviathan window is focused. */
export interface DesktopNotice {
  title: string
  body: string
  /** null: a click only brings the window to the front. */
  target: NoticeTarget | null
}

/**
 * The pull requests not seen before (by URL), and every one seen so far. Without `seen` the list is the baseline:
 * nothing is new.
 */
export function freshPullRequests(
  seen: ReadonlySet<string> | undefined,
  items: PullRequest[]
): { fresh: PullRequest[]; seen: Set<string> } {
  const fresh = seen ? items.filter((pr) => !seen.has(pr.url)) : []
  const next = new Set(seen ?? [])
  for (const pr of items) next.add(pr.url)
  return { fresh, seen: next }
}

/**
 * The commits the upstream of the current branch gained between two reads of HEAD: how much `behind` grew. 0 when it
 * did not, or the branch or its upstream is another one, or there is none.
 */
export function arrivedCommits(before: HeadInfo, after: HeadInfo): number {
  if (!after.upstream || before.upstream !== after.upstream || before.branch !== after.branch) return 0
  return Math.max(0, after.behind - before.behind)
}
