import { expect, test } from 'claude-code/testing'

import { DEFAULT_FORMS, FORMS, formFor, formToast, isForm } from './forms'

test('each effort level picks its default form', () => {
  const model = 'claude-opus-5-5'
  expect(['low', 'medium', 'high', 'xhigh', 'max'].map(e => formFor(model, e, DEFAULT_FORMS))).toEqual(['clawd', 'super-1', 'super-2', 'super-3', 'god'])
})

test('a Fable model is Blue up to high and Ultra above it', () => {
  expect(['low', 'medium', 'high', 'xhigh', 'max'].map(e => formFor('claude-fable-5-2', e, DEFAULT_FORMS))).toEqual(['blue', 'blue', 'blue', 'ultra', 'ultra'])
})

test('the map from the settings decides', () => {
  const map = { ...DEFAULT_FORMS, high: 'theme' as const, fableMax: 'god' as const }
  expect(formFor('opus', 'high', map)).toBe('theme')
  expect(formFor('fable', 'max', map)).toBe('god')
})

test('a step with no effort level keeps the form on screen', () => {
  expect(formFor('claude-haiku-5-5', undefined, DEFAULT_FORMS)).toBeUndefined()
  expect(formFor('claude-opus-5-5', 32000, DEFAULT_FORMS)).toBeUndefined()
  expect(formFor('claude-opus-5-5', 'turbo', DEFAULT_FORMS)).toBeUndefined()
})

test('isForm takes the forms only', () => {
  expect(FORMS.every(isForm)).toBe(true)
  expect([undefined, 3, 'ssj', ''].some(isForm)).toBe(false)
})

test('the toast says which way the form went and why', () => {
  expect(formToast('clawd', 'super-2', 'claude-opus-5-5', 'high')).toBe('Powered up: Super Clawd 2 (opus at high effort)')
  expect(formToast('god', 'clawd', 'claude-opus-5-5', 'low')).toBe('Powered down: Clawd (opus at low effort)')
})
