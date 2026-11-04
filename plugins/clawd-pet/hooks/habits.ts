import { clean, shortPath } from './peers'
import type { Peer } from './peers'
import { fmtDuration } from './status'

/** A tool call running this long, and not a subagent, gets one toast. */
export const LONG_TOOL_MS = 10 * 60 * 1000
/** A prompt this big (about 4 characters a token) gets one toast. */
export const BIG_PROMPT_TOKENS = 5000
const TOPIC_MAX = 40

/** A folder as the id row names it: `repo/branch` for a worktree under `.worktrees/` or `worktrees/`, else its last part. */
export function folderName(cwd: string) {
  const parts = cwd.replace(/\/+$/, '').split('/').filter(Boolean)
  const at = parts.findIndex((p, i) => (p === '.worktrees' || p === 'worktrees') && i > 0 && i < parts.length - 1)

  return at > 0 ? `${parts[at - 1]}/${parts.slice(at + 1).join('/')}` : (parts.pop() ?? '')
}

/** What the session is about: the first line of its first prompt, cleaned and cut. Undefined for a slash command or an empty prompt. */
export function topicOf(text: string) {
  const first = text.trim().split('\n')[0] ?? ''
  const topic = clean(first, TOPIC_MAX)

  return topic === '' || topic.startsWith('/') ? undefined : topic
}

/** The toast for a prompt of `chars` characters, or undefined when it is small. */
export function bigPromptWarning(chars: number) {
  const tokens = Math.round(chars / 4)

  return tokens >= BIG_PROMPT_TOKENS ? `prompt is about ${Math.round(tokens / 1000)}k tokens: a file path or a Read with offset/limit costs less than pasting it` : undefined
}

/** The toast for a `tool` call that has run `ms`, or undefined while it is short. */
export const longToolWarning = (tool: string, ms: number) => (ms >= LONG_TOOL_MS ? `${tool} has run for ${fmtDuration(ms)} with no result. Press Esc to step in if it is stuck.` : undefined)

/** Other live sessions working in `cwd` itself, never in a worktree of it. Home and the filesystem root are shared by habit, so they never count. */
export const sharingFolder = (peers: readonly Peer[], cwd: string, home: string) => (cwd === '' || cwd === '/' || cwd === home ? [] : peers.filter(p => p.cwd === cwd))

/** The toast for `n` other sessions in the same folder, or undefined when none is. */
export const sharedFolderWarning = (n: number, cwd: string, home: string) =>
  n > 0 ? `${n} other session${n > 1 ? 's' : ''} work${n > 1 ? '' : 's'} in ${shortPath(cwd, home)}. Give each its own git worktree so edits do not collide.` : undefined
