import { expect, test } from 'claude-code/testing'

import { bigPromptWarning, folderName, longToolWarning, sharedFolderWarning, sharingFolder, topicOf } from './habits'
import type { Peer } from './peers'

const peer = (id: string, cwd: string): Peer => ({ id, mode: 'idle', line: '', cwd, at: 0 })

test('a worktree is named repo/branch, any other folder by its last part', () => {
  expect(folderName('/Users/me/code/api/.worktrees/feat/login')).toBe('api/feat/login')
  expect(folderName('/Users/me/code/api/')).toBe('api')
  expect(folderName('/.worktrees/x')).toBe('x')
  expect(folderName('')).toBe('')
})

test('the topic is the first line of a prompt, never a slash command', () => {
  expect(topicOf('  fix the login bug\nmore detail')).toBe('fix the login bug')
  expect(topicOf('/clawd id')).toBeUndefined()
  expect(topicOf('   ')).toBeUndefined()
  expect(topicOf('x'.repeat(100))?.length).toBe(40)
})

test('only a big prompt warns', () => {
  expect(bigPromptWarning(19900)).toBeUndefined()
  expect(bigPromptWarning(40000)).toContain('about 10k tokens')
})

test('a tool warns only after ten minutes', () => {
  expect(longToolWarning('Bash', 599000)).toBeUndefined()
  expect(longToolWarning('Bash', 600000)).toContain('Bash has run for 10m')
})

test('sessions in the very same folder warn, home and root never do', () => {
  const peers = [peer('a', '/w/api'), peer('b', '/w/api/.worktrees/x'), peer('c', '/w/web')]
  expect(sharingFolder(peers, '/w/api', '/Users/me').map(p => p.id)).toEqual(['a'])
  expect(sharingFolder([peer('a', '/Users/me')], '/Users/me', '/Users/me')).toEqual([])
  expect(sharingFolder([peer('a', '/')], '/', '/Users/me')).toEqual([])
  expect(sharedFolderWarning(0, '/w/api', '')).toBeUndefined()
  expect(sharedFolderWarning(2, '/w/api', '')).toContain('2 other sessions work in /w/api')
})
