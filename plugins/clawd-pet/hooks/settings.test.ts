import { expect, test } from 'claude-code/testing'

import { DEFAULT_FORMS } from './forms'
import { DEFAULTS, readSettings } from './settings'

test('no options give the defaults', () => {
  expect(readSettings({})).toEqual(DEFAULTS)
})

test('each option sets its setting', () => {
  expect(readSettings({ speed: 'fast', sleepAfter: 300, hud: false, hudStyle: 'line', statusLine: false, targets: false, minis: false, toasts: false, notifyAfter: 0, shellStatus: false, peers: false, sessionId: false, autoForm: false })).toEqual({
    pace: 1.6, sleepAfterMs: 300000, hud: false, hudStyle: 'line', statusLine: false, targets: false, minis: false, toasts: false, notifyAfterMs: 0, shellStatus: false, peers: false, sessionId: false, autoForm: false, forms: DEFAULT_FORMS,
  })
})

test('a value from another version, or a malformed one, takes its default', () => {
  expect(readSettings({ speed: 'ludicrous', sleepAfter: -5, hud: 'yes', retired: true })).toEqual(DEFAULTS)
})

test('a notification wait under 30 seconds rounds up to 30', () => {
  expect(readSettings({ notifyAfter: 5 }).notifyAfterMs).toBe(30000)
  expect(readSettings({ notifyAfter: 300 }).notifyAfterMs).toBe(300000)
  expect(readSettings({ notifyAfter: -1 }).notifyAfterMs).toBe(DEFAULTS.notifyAfterMs)
})

test('the HUD style is the window unless the setting says line', () => {
  expect([readSettings({ hudStyle: 'line' }).hudStyle, readSettings({ hudStyle: 'tiny' }).hudStyle, readSettings({ hudStyle: 3 }).hudStyle]).toEqual(['line', 'window', 'window'])
})

test('the peer board is on unless the setting turns it off', () => {
  expect([readSettings({}).peers, readSettings({ peers: false }).peers, readSettings({ peers: 'no' }).peers]).toEqual([true, false, true])
})

test('the session id shows unless the setting turns it off', () => {
  expect([readSettings({}).sessionId, readSettings({ sessionId: false }).sessionId, readSettings({ sessionId: 'no' }).sessionId]).toEqual([true, false, true])
})

test('each effort level takes the form its setting names, and a form this version lacks takes the default', () => {
  const forms = readSettings({ formLow: 'theme', formMedium: 'god', formHigh: 'ssj9', formXhigh: 4, formMax: 'ultra', formFable: 'clawd', formFableMax: 'super-3' }).forms
  expect(forms).toEqual({ low: 'theme', medium: 'god', high: 'super-2', xhigh: 'super-3', max: 'ultra', fable: 'clawd', fableMax: 'super-3' })
})

test('auto forms are on unless the setting turns them off', () => {
  expect([readSettings({}).autoForm, readSettings({ autoForm: false }).autoForm, readSettings({ autoForm: 'no' }).autoForm]).toEqual([true, false, true])
})
