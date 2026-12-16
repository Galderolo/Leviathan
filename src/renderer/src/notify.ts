import { arrivedCommits, freshPullRequests, OP_NOTICE_MS, type DesktopNotice } from '../../shared/notifications'
import type { HeadInfo, PullRequest } from '../../shared/types'
import { t } from './i18n'
import { useStore } from './store'
import { basename } from './utils'

const api = window.leviathan

export type NoticeOp = 'fetch' | 'pull' | 'push' | 'clone'
export type OpOutcome = { ok: true } | { conflicts: true } | { error: string }

const OP_NAMES = { fetch: 'notice.fetch', pull: 'notice.pull', push: 'notice.push', clone: 'notice.clone' } as const

function send(notice: DesktopNotice): void {
  void api.notify(notice).catch(() => {})
}

/** A network operation the user started ended: told when git worked OP_NOTICE_MS or more. */
export function noticeOp(path: string | null, op: NoticeOp, outcome: OpOutcome, ms: number): void {
  if (ms < OP_NOTICE_MS || !useStore.getState().settings.notifyOperations) return
  const name = t(OP_NAMES[op])
  const body =
    'ok' in outcome
      ? t('notice.done', { op: name })
      : 'conflicts' in outcome
        ? t('notice.conflicts', { op: name })
        : t('notice.failed', { op: name, error: outcome.error.split('\n')[0].trim() })
  send({ title: path ? basename(path) : 'Leviathan', body, target: path ? { repo: path, kind: 'repo' } : null })
}

/** After a background fetch: the commits the tracked remote branch gained. */
export function noticeCommits(path: string, before: HeadInfo, after: HeadInfo): void {
  const count = arrivedCommits(before, after)
  if (!count || !after.upstream || !useStore.getState().settings.notifyCommits) return
  send({
    title: basename(path),
    body: t('notice.commits', { branch: after.upstream, count }),
    target: { repo: path, kind: 'ref', name: after.upstream }
  })
}

/** The pull requests seen in each repository this session; the first list loaded is the baseline. */
const seenPullRequests = new Map<string, Set<string>>()

/** Every list loaded goes through here; with `announce` (after a background fetch) the new ones are told. */
export function noticePullRequests(path: string, items: PullRequest[], announce: boolean): void {
  const { fresh, seen } = freshPullRequests(seenPullRequests.get(path), items)
  seenPullRequests.set(path, seen)
  if (!announce || !fresh.length || !useStore.getState().settings.notifyPullRequests) return
  const [first] = fresh
  send(
    fresh.length === 1
      ? {
          title: basename(path),
          body: t('notice.pullRequest', { number: first.number, title: first.title, author: first.author }),
          target: { repo: path, kind: 'pr', url: first.url }
        }
      : {
          title: basename(path),
          body: t('notice.pullRequests', { count: fresh.length, titles: fresh.map((p) => p.title).join(', ') }),
          target: { repo: path, kind: 'repo' }
        }
  )
}
