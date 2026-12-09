import { lfsPatternFor, type LfsLock, type LfsPattern } from '../../shared/lfs'
import { ignoreExtension, ignoreFile } from '../../shared/gitignore'
import type { Identity } from '../../shared/identity'
import type { Worktree } from '../../shared/worktrees'
import { oldestFirst } from './commitPicks'
import type { Account, DiffSource, FileChange, GitRef, PullRequest, Stash, Submodule } from '../../shared/types'
import {
  applyStash,
  askCommitIdentity,
  checkoutAndMerge,
  checkoutCommit,
  chooseCommitIdentity,
  checkoutPullRequest,
  closePullRequest,
  checkoutRef,
  cherryPickMany,
  cherryPick,
  createBranch,
  createBranchFromStash,
  createPullRequestFor,
  createTag,
  deleteBranch,
  deleteGoneBranches,
  deleteRemoteBranch,
  deleteTag,
  discardAll,
  discardFiles,
  dropStash,
  fixupInto,
  hideInGraph,
  ignorePattern,
  lockFiles,
  makeLockable,
  markBisect,
  mergeRef,
  openExternal,
  openBlame,
  openFile,
  openInDiffTool,
  openInEditor,
  openInFileManager,
  openInMergeTool,
  openInNewWorktree,
  openCompare,
  openFileHistory,
  openFolderHistory,
  openInteractiveRebase,
  openReview,
  openSubmodule,
  openSubmoduleFolder,
  openWorktree,
  popStash,
  pullBranch,
  stashFiles,
  push,
  pushTag,
  repoSettings,
  rebaseOnto,
  removeRemote,
  removeWorktree,
  renameBranch,
  resetTo,
  revertCommit,
  revertMany,
  showFileInFolder,
  showInGraph,
  soloInGraph,
  squashMergeRef,
  stageFiles,
  startBisect,
  stashChanges,
  trackLfsPattern,
  unlockFile,
  unstageFiles,
  updateSubmodules,
  untrackLfsPattern
} from './actions'
import { dropActions } from './dragDrop'
import { t } from './i18n'
import { lockFor } from './lfsView'
import { getRepo, useStore, type MenuItem } from './store'
import { copyText } from './ui'

/**
 * Who the repository's next commits can be by: the accounts' identities, those typed before, another one, or the
 * global identity. The one in use is ticked.
 */
export function identityMenu(path: string, accounts: Account[]): MenuItem[] {
  const identity = getRepo(path)?.identity
  const label = (i: Identity) => `${i.name} <${i.email}>`
  const same = (a: Identity, b: Identity) => a.name === b.name && a.email.toLowerCase() === b.email.toLowerCase()
  const inUse = (i: Identity) => !!identity && identity.source !== 'global' && same(i, identity)
  const tick = (i: Identity) => (inUse(i) ? `✓ ${label(i)}` : label(i))
  const recent = (useStore.getState().settings.recentIdentities ?? []).filter((r) => !accounts.some((a) => same(a, r)))
  const items: MenuItem[] = accounts.map((a) => ({
    label: tick(a),
    hint: `${a.username} · ${a.host}`,
    onClick: () => void chooseCommitIdentity(path, { account: a.id })
  }))
  if (items.length && recent.length) items.push({ separator: true })
  for (const r of recent) items.push({ label: tick(r), onClick: () => void chooseCommitIdentity(path, r) })
  if (items.length) items.push({ separator: true })
  items.push({ label: t('identity.other'), onClick: () => void askCommitIdentity(path) })
  items.push({
    label: t('identity.global'),
    disabled: !identity || identity.source === 'global' || identity.source === 'none',
    onClick: () => void chooseCommitIdentity(path, 'global')
  })
  return items
}

function current(path: string): { branch: string | null; head: string | null } {
  const head = getRepo(path)?.state?.head
  return { branch: head?.branch ?? null, head: head?.hash ?? null }
}

/**
 * Comparing this commit with `selected`, the one selected before (the older one first, as the graph tells), or with
 * the working tree.
 */
function compareItems(path: string, hash: string, selected: string | null): MenuItem[] {
  const view = getRepo(path)
  const side = (h: string) => ({ hash: h, label: h.slice(0, 7) })
  const items: MenuItem[] = []
  if (selected && selected !== hash) {
    // Newest first in the graph: the one further down is older.
    const order = (h: string) => view?.commits.findIndex((c) => c.hash === h) ?? -1
    const [older, newer] = order(selected) >= order(hash) ? [selected, hash] : [hash, selected]
    items.push({
      label: t('menu.compareSelected', { name: selected.slice(0, 7) }),
      onClick: () => openCompare(path, side(older), side(newer))
    })
  }
  items.push({ label: t('menu.compareWorkingTree'), onClick: () => openCompare(path, side(hash), null) })
  return items
}

/**
 * The menu of several commits picked together: cherry-picked oldest first, reverted newest first. Neither is offered
 * with a merge commit among them (git needs to be told which side to take).
 */
export function pickedMenu(path: string, picked: string[]): MenuItem[] {
  const view = getRepo(path)
  const order = view?.commits.map((c) => c.hash) ?? []
  const merges = picked.some((h) => (view?.commits.find((c) => c.hash === h)?.parents.length ?? 0) > 1)
  const isHead = picked.includes(view?.state?.head.hash ?? '')
  const oldest = oldestFirst(picked, order)
  const count = picked.length
  const hint = merges ? t('menu.noMerges') : undefined
  return [
    {
      label: t('menu.cherryPickMany', { count }),
      hint,
      disabled: merges || isHead,
      onClick: () => void cherryPickMany(path, oldest)
    },
    {
      label: t('menu.revertMany', { count }),
      hint,
      disabled: merges,
      onClick: () => void revertMany(path, [...oldest].reverse())
    },
    { separator: true },
    { label: t('menu.copyShas', { count }), onClick: () => void copyText(oldest.join('\n'), t('toast.copied')) }
  ]
}

/**
 * Bisect from a commit: before one, starting it (this commit works, the checked-out one has the problem); while one
 * looks for the first bad commit, marking this one good, bad or skipped.
 */
function bisectItems(path: string, hash: string, target: string, isHead: boolean): MenuItem[] {
  const bisect = getRepo(path)?.state?.bisect
  if (!bisect) {
    return [{ label: t('menu.bisectStart', { target }), disabled: isHead, onClick: () => void startBisect(path, hash) }]
  }
  if (bisect.firstBad || bisect.suspects) return []
  return [
    { label: t('menu.bisectGood'), onClick: () => void markBisect(path, 'good', hash) },
    { label: t('menu.bisectBad'), onClick: () => void markBisect(path, 'bad', hash) },
    { label: t('menu.bisectSkip'), onClick: () => void markBisect(path, 'skip', hash) }
  ]
}

/** Adding what is staged to this commit: offered while something is staged and nothing is under way. */
function fixupItems(path: string, hash: string): MenuItem[] {
  const state = getRepo(path)?.state
  if (!state?.status.staged.length || state.operation || state.bisect) return []
  return [{ label: t('menu.fixupHere'), onClick: () => void fixupInto(path, hash) }]
}

/** A commit's menu; `selected`: the commit selected before it was right-clicked, to compare with. */
export function commitMenu(path: string, hash: string, selected: string | null = null): MenuItem[] {
  const { branch, head } = current(path)
  const target = branch ?? 'HEAD'
  const isHead = hash === head
  return [
    { label: t('menu.createBranchHere'), onClick: () => void createBranch(path, hash) },
    { label: t('menu.createTagHere'), onClick: () => void createTag(path, hash) },
    { label: t('menu.checkoutCommit'), disabled: isHead, onClick: () => void checkoutCommit(path, hash) },
    { separator: true },
    ...compareItems(path, hash, selected),
    { separator: true },
    { label: t('menu.cherryPick'), disabled: isHead, onClick: () => void cherryPick(path, hash) },
    { label: t('menu.revert'), onClick: () => void revertCommit(path, hash) },
    {
      label: t('menu.interactiveRebase'),
      disabled: isHead,
      onClick: () => void openInteractiveRebase(path, hash)
    },
    ...fixupItems(path, hash),
    ...bisectItems(path, hash, target, isHead),
    { separator: true },
    {
      label: t('menu.resetSoft', { branch: target }),
      disabled: isHead,
      onClick: () => void resetTo(path, hash, 'soft')
    },
    {
      label: t('menu.resetMixed', { branch: target }),
      disabled: isHead,
      onClick: () => void resetTo(path, hash, 'mixed')
    },
    { label: t('menu.resetHard', { branch: target }), danger: true, onClick: () => void resetTo(path, hash, 'hard') },
    { separator: true },
    { label: t('menu.copySha'), onClick: () => void copyText(hash, t('toast.copied')) }
  ]
}

export function pullRequestMenu(path: string, pr: PullRequest): MenuItem[] {
  return [
    { label: t('menu.reviewPr'), onClick: () => openReview(path, pr) },
    { label: t('menu.openPr'), onClick: () => openExternal(pr.url) },
    { label: t('menu.checkoutPr'), onClick: () => void checkoutPullRequest(path, pr) },
    { separator: true },
    { label: t('menu.copyPrLink'), onClick: () => void copyText(pr.url, t('toast.copied')) },
    { separator: true },
    { label: t('menu.closePr'), danger: true, onClick: () => void closePullRequest(path, pr) }
  ]
}

export function branchMenu(path: string, ref: GitRef): MenuItem[] {
  const { branch } = current(path)
  const items: MenuItem[] = []
  if (ref.type === 'head') {
    items.push({
      label: t('menu.checkoutBranch', { name: ref.name }),
      disabled: ref.isHead,
      onClick: () => void checkoutRef(path, ref)
    })
  } else {
    items.push({ label: t('menu.checkoutBranch', { name: ref.name }), onClick: () => void checkoutRef(path, ref) })
  }
  if (branch && !ref.isHead) {
    items.push(
      { separator: true },
      { label: t('menu.merge', { name: ref.name, current: branch }), onClick: () => void mergeRef(path, ref.name) },
      {
        label: t('menu.squashMerge', { name: ref.name, current: branch }),
        onClick: () => void squashMergeRef(path, ref.name)
      },
      { label: t('menu.rebase', { name: ref.name, current: branch }), onClick: () => void rebaseOnto(path, ref.name) }
    )
  }
  const head = current(path).head
  if (head && !ref.isHead && ref.hash !== head) {
    items.push({
      label: t('menu.compareBranch', { name: ref.name, current: branch ?? 'HEAD' }),
      onClick: () => openCompare(path, { hash: head, label: branch ?? 'HEAD' }, { hash: ref.hash, label: ref.name })
    })
  }
  if (!ref.isHead && (ref.type === 'head' || ref.type === 'remote')) {
    // git checks a branch out in one worktree at a time.
    const taken = ref.type === 'head' && !!getRepo(path)?.worktrees.some((w) => w.branch === ref.name)
    items.push({
      label: t('menu.newWorktree', { name: ref.name }),
      hint: taken ? t('menu.inWorktree') : undefined,
      disabled: taken,
      onClick: () => void openInNewWorktree(path, ref)
    })
  }
  items.push({ separator: true })
  if (ref.type === 'head') {
    if (getRepo(path)?.pullRequests?.remote) {
      items.push({ label: t('menu.createPr'), onClick: () => void createPullRequestFor(path, ref) })
    }
    // The checked-out branch is pulled from the toolbar; any other one can be fast-forwarded in place.
    if (!ref.isHead && ref.upstream) {
      items.push({ label: t('menu.pullBranch', { name: ref.name }), onClick: () => void pullBranch(path, ref) })
    }
    items.push(
      { label: t('menu.pushBranch', { name: ref.name }), onClick: () => void push(path, { branch: ref.name }) },
      { label: t('menu.rename', { name: ref.name }), onClick: () => void renameBranch(path, ref) },
      {
        label: t('menu.delete', { name: ref.name }),
        danger: true,
        disabled: ref.isHead,
        onClick: () => void deleteBranch(path, ref)
      }
    )
    if (ref.upstreamGone) {
      items.push({ label: t('menu.deleteGone'), danger: true, onClick: () => void deleteGoneBranches(path) })
    }
  } else {
    items.push({
      label: t('menu.deleteRemote', { name: ref.name }),
      danger: true,
      onClick: () => void deleteRemoteBranch(path, ref)
    })
  }
  const scope = getRepo(path)?.graphScope
  const hidden = scope?.hidden.includes(ref.fullName)
  items.push(
    { separator: true },
    hidden
      ? { label: t('menu.showInGraph'), onClick: () => showInGraph(path, ref) }
      : { label: t('menu.hideInGraph'), disabled: ref.isHead, onClick: () => hideInGraph(path, ref) },
    { label: t('menu.soloInGraph'), onClick: () => soloInGraph(path, ref) },
    { separator: true },
    { label: t('menu.createBranchHere'), onClick: () => void createBranch(path, ref.hash) },
    { label: t('menu.createTagHere'), onClick: () => void createTag(path, ref.hash) },
    { label: t('menu.copyName'), onClick: () => void copyText(ref.name, t('toast.copied')) }
  )
  return items
}

/** Menu shown when one ref is dropped onto another. */
export function dropMenu(path: string, source: GitRef, target: GitRef): MenuItem[] {
  return dropActions(source, target, current(path).branch).map((action): MenuItem => {
    switch (action.kind) {
      case 'merge':
        return {
          label: t('menu.merge', { name: action.from, current: action.into }),
          onClick: () => void mergeRef(path, action.from)
        }
      case 'rebase':
        return {
          label: t('menu.rebase', { name: action.onto, current: action.branch }),
          onClick: () => void rebaseOnto(path, action.onto)
        }
      case 'checkoutMerge':
        return {
          label: t('menu.checkoutMerge', { into: action.into, from: action.from }),
          onClick: () => void checkoutAndMerge(path, action.into, action.from)
        }
    }
  })
}

export function tagMenu(path: string, ref: GitRef): MenuItem[] {
  return [
    { label: t('menu.checkoutBranch', { name: ref.name }), onClick: () => void checkoutRef(path, ref) },
    { label: t('menu.pushTag', { name: ref.name }), onClick: () => void pushTag(path, ref.name) },
    { separator: true },
    { label: t('menu.deleteTag', { name: ref.name }), danger: true, onClick: () => void deleteTag(path, ref.name) },
    { label: t('menu.copyName'), onClick: () => void copyText(ref.name, t('toast.copied')) }
  ]
}

export function refMenu(path: string, ref: GitRef): MenuItem[] {
  return ref.type === 'tag' ? tagMenu(path, ref) : branchMenu(path, ref)
}

export function stashMenu(path: string, stash: Stash): MenuItem[] {
  return [
    { label: t('menu.stashApply'), onClick: () => void applyStash(path, stash) },
    { label: t('menu.stashPop'), onClick: () => void popStash(path, stash) },
    { label: t('menu.stashBranch'), onClick: () => void createBranchFromStash(path, stash) },
    { separator: true },
    { label: t('menu.stashDrop'), danger: true, onClick: () => void dropStash(path, stash) }
  ]
}

export function wipMenu(path: string): MenuItem[] {
  return [
    { label: t('menu.stashChanges'), onClick: () => void stashChanges(path) },
    { label: t('menu.discardAll'), danger: true, onClick: () => void discardAll(path) }
  ]
}

export function remoteMenu(path: string, name: string): MenuItem[] {
  return [{ label: t('menu.removeRemote', { name }), danger: true, onClick: () => void removeRemote(path, name) }]
}

/** Menu for several selected files: what applies to all of them at once. */
export function filesMenu(path: string, files: FileChange[], area: 'unstaged' | 'staged'): MenuItem[] {
  const count = files.length
  const copy = {
    label: t('menu.copyPaths'),
    onClick: () => void copyText(files.map((f) => f.path).join('\n'), t('toast.copied'))
  }
  const lfs = getRepo(path)?.lfs
  const unlocked = files.filter((f) => !lockFor(lfs?.locks, f.path)).map((f) => f.path)
  const lock: MenuItem[] =
    lfs?.info.used && lfs.info.version && !lfs.locksUnsupported
      ? [
          {
            label: t('lfs.lockFiles', { count: unlocked.length }),
            disabled: !unlocked.length,
            onClick: () => void lockFiles(path, unlocked)
          },
          { separator: true }
        ]
      : []
  if (area === 'staged') {
    return [
      { label: t('menu.unstageCount', { count }), onClick: () => void unstageFiles(path, files) },
      { label: t('menu.stashCount', { count }), onClick: () => void stashFiles(path, files) },
      { separator: true },
      ...lock,
      copy
    ]
  }
  return [
    { label: t('menu.stageCount', { count }), onClick: () => void stageFiles(path, files) },
    { label: t('menu.stashCount', { count }), onClick: () => void stashFiles(path, files) },
    { label: t('menu.discardCount', { count }), danger: true, onClick: () => void discardFiles(path, files) },
    { separator: true },
    ...lock,
    copy
  ]
}

/** Lock, unlock and track items for a file, in a repository that uses Git LFS. */
function lfsFileItems(
  path: string,
  file: FileChange,
  area: 'unstaged' | 'staged' | 'conflicted' | 'commit'
): MenuItem[] {
  const view = getRepo(path)
  const lfs = view?.lfs
  if (!lfs?.info.version) return []
  const items: MenuItem[] = []
  // A repository that does not use LFS yet can start from here; locks only make sense once it does.
  if (lfs.info.used && !lfs.locksUnsupported) {
    const lock = lockFor(lfs.locks, file.path)
    if (!lock) items.push({ label: t('lfs.lockFile'), onClick: () => void lockFiles(path, [file.path]) })
    else items.push(...lockItems(path, lock))
  }
  if ((area === 'unstaged' || area === 'staged') && file.status !== 'D' && !view?.state?.lfsFiles.includes(file.path)) {
    const pattern = lfsPatternFor(file.path)
    items.push({ label: t('lfs.trackPattern', { pattern }), onClick: () => void trackLfsPattern(path, pattern) })
  }
  if (items.length) items.push({ separator: true })
  return items
}

function lockItems(path: string, lock: LfsLock): MenuItem[] {
  if (lock.mine) return [{ label: t('lfs.unlockFile'), onClick: () => void unlockFile(path, lock) }]
  return [
    {
      label: t(lock.mine === false ? 'lfs.forceUnlockOf' : 'lfs.unlockOf', { owner: lock.owner }),
      danger: lock.mine === false,
      onClick: () => void unlockFile(path, lock)
    }
  ]
}

export function lockMenu(path: string, lock: LfsLock): MenuItem[] {
  return [
    ...lockItems(path, lock),
    { separator: true },
    { label: t('menu.copyPath'), onClick: () => void copyText(lock.path, t('toast.copied')) }
  ]
}

export function lfsPatternMenu(path: string, pattern: LfsPattern): MenuItem[] {
  const items: MenuItem[] = []
  // git-lfs writes to the root attributes file: a pattern of a nested one would be duplicated there.
  if (!pattern.lockable && pattern.source === '.gitattributes') {
    items.push({ label: t('lfs.makeLockable'), onClick: () => void makeLockable(path, pattern) })
  }
  items.push({ label: t('lfs.untrack'), danger: true, onClick: () => void untrackLfsPattern(path, pattern) })
  return items
}

export function fileMenu(
  path: string,
  file: FileChange,
  area: 'unstaged' | 'staged' | 'conflicted' | 'commit',
  /** For a file of a commit: that commit. */
  hash?: string
): MenuItem[] {
  const items: MenuItem[] = []
  if (area === 'unstaged') {
    items.push(
      { label: t('wip.stage'), onClick: () => void stageFiles(path, [file]) },
      { label: t('menu.stashFile'), onClick: () => void stashFiles(path, [file]) },
      { label: t('menu.discard'), danger: true, onClick: () => void discardFiles(path, [file]) },
      { separator: true }
    )
    if (file.status === '?') {
      const name = file.path.split('/').pop() ?? file.path
      const ext = name.includes('.') ? name.split('.').pop() : null
      items.push({
        label: t('menu.ignore', { name: file.path }),
        onClick: () => void ignorePattern(path, ignoreFile(file.path))
      })
      if (ext) {
        items.push({
          label: t('menu.ignoreExt', { ext }),
          onClick: () => void ignorePattern(path, ignoreExtension(ext))
        })
      }
      items.push({ separator: true })
    }
  } else if (area === 'staged') {
    items.push(
      { label: t('wip.unstage'), onClick: () => void unstageFiles(path, [file]) },
      { label: t('menu.stashFile'), onClick: () => void stashFiles(path, [file]) },
      { separator: true }
    )
  } else if (area === 'conflicted') {
    items.push({ label: t('wip.markResolved'), onClick: () => void stageFiles(path, [file]) }, { separator: true })
  }
  const editor = !!repoSettings(path).editor.trim()
  if (editor && file.status !== 'D') {
    items.push({ label: t('tools.openInEditor'), onClick: () => openInEditor(path, file.path) })
  }
  if (area === 'conflicted') {
    items.push({ label: t('tools.openInMergeTool'), onClick: () => openInMergeTool(path, file.path) })
  } else if (file.status !== '?') {
    const source: DiffSource =
      area === 'commit'
        ? { kind: 'commit', hash: hash ?? '', parent: parentOf(path, hash), path: file.path, oldPath: file.origPath }
        : { kind: area, path: file.path }
    items.push({ label: t('tools.openInDiffTool'), onClick: () => openInDiffTool(path, source) })
  }
  if (area !== 'commit' || file.status !== 'D') {
    items.push(
      { label: t('menu.openFile'), onClick: () => openFile(path, file.path) },
      { label: t('menu.showInFolder'), onClick: () => showFileInFolder(path, file.path) }
    )
  }
  // A new file has no history yet; a deleted one has no lines left to blame.
  const isNew = file.status === '?'
  if (items.length) items.push({ separator: true })
  items.push(
    {
      label: t('menu.fileHistory'),
      disabled: isNew,
      onClick: () => openFileHistory(path, file.path, area === 'commit' ? (hash ?? null) : null)
    },
    ...(file.path.includes('/')
      ? [
          {
            label: t('menu.folderHistory'),
            onClick: () =>
              openFolderHistory(
                path,
                file.path.slice(0, file.path.lastIndexOf('/')),
                area === 'commit' ? (hash ?? null) : null
              )
          }
        ]
      : []),
    {
      label: t('menu.blame'),
      disabled: isNew || file.status === 'D',
      onClick: () => openBlame(path, file.path, area === 'commit' ? (hash ?? null) : null)
    },
    { separator: true }
  )
  items.push(...lfsFileItems(path, file, area))
  items.push({ label: t('menu.copyPath'), onClick: () => void copyText(file.path, t('toast.copied')) })
  return items
}

/** A worktree's menu: open it in a tab or its folder, copy its path, remove it (never the folder open here). */
export function worktreeMenu(path: string, worktree: Worktree): MenuItem[] {
  return [
    {
      label: t('menu.openWorktree'),
      disabled: worktree.current || worktree.prunable,
      onClick: () => void openWorktree(worktree)
    },
    { label: t('menu.showInFolder'), disabled: worktree.prunable, onClick: () => openInFileManager(worktree.path) },
    { label: t('menu.copyFolderPath'), onClick: () => void copyText(worktree.path, t('toast.copied')) },
    { separator: true },
    {
      label: t('menu.removeWorktree'),
      danger: true,
      disabled: worktree.current || worktree.main,
      onClick: () => void removeWorktree(path, worktree)
    }
  ]
}

export function submoduleMenu(path: string, sub: Submodule): MenuItem[] {
  return [
    {
      label: t(sub.state === 'uninitialized' ? 'sub.init' : 'sub.update'),
      disabled: sub.state === 'clean' || sub.state === 'conflict',
      onClick: () => void updateSubmodules(path, [sub])
    },
    { separator: true },
    { label: t('sub.open'), disabled: sub.state === 'uninitialized', onClick: () => void openSubmodule(path, sub) },
    { label: t('sub.openFolder'), onClick: () => openSubmoduleFolder(path, sub) },
    { separator: true },
    { label: t('menu.copyPath'), onClick: () => void copyText(sub.path, t('toast.copied')) }
  ]
}

/** First parent of a commit shown in the side panel's details (null for the first commit). */
function parentOf(path: string, hash: string | undefined): string | null {
  const details = getRepo(path)?.details
  return details && details.commit.hash === hash ? (details.commit.parents[0] ?? null) : null
}
