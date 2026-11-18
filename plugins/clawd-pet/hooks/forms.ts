import { modelFamily } from './advisor'

/**
 * The pet's forms: `theme` is the theme set_theme kept (Clawd when none), `clawd` the default Clawd, and the rest the
 * Super Clawd themes in `assets/themes/<form>.theme.json`, from scripts/build-super-clawd-themes.mjs.
 */
export const FORMS = ['theme', 'clawd', 'super-1', 'super-2', 'super-3', 'god', 'blue', 'ultra'] as const
export type Form = (typeof FORMS)[number]

/** The effort levels, lowest first. */
export const LEVELS = ['low', 'medium', 'high', 'xhigh', 'max'] as const
export type Level = (typeof LEVELS)[number]

/** The form for each effort level, and on a Fable model, `fable` up to high and `fableMax` above it. */
export type FormMap = Record<Level, Form> & { fable: Form; fableMax: Form }

export const DEFAULT_FORMS: FormMap = { low: 'clawd', medium: 'super-1', high: 'super-2', xhigh: 'super-3', max: 'god', fable: 'blue', fableMax: 'ultra' }

export const isForm = (v: unknown): v is Form => typeof v === 'string' && (FORMS as readonly string[]).includes(v)

/**
 * The form for a main-loop step on `model` at `effort`, or undefined to keep the form on screen: a step with no
 * effort level (a model without effort, or a number of thinking tokens) says nothing about the selected level.
 */
export function formFor(model: string | undefined, effort: unknown, map: FormMap): Form | undefined {
  if (!(LEVELS as readonly unknown[]).includes(effort)) {
    return undefined
  }
  const level = effort as Level
  if (modelFamily(model) === 'fable') {
    return level === 'xhigh' || level === 'max' ? map.fableMax : map.fable
  }

  return map[level]
}

const TITLES: Record<Form, string> = {
  theme: 'your own theme',
  clawd: 'Clawd',
  'super-1': 'Super Clawd 1',
  'super-2': 'Super Clawd 2',
  'super-3': 'Super Clawd 3',
  god: 'Super Clawd God',
  blue: 'Super Clawd Blue',
  ultra: 'Super Clawd Ultra',
}

/** The toast for a change of form from `from` to `to`, naming what changed it. A later form in FORMS is a power-up. */
export function formToast(from: Form, to: Form, model: string | undefined, effort: Level) {
  const why = `${modelFamily(model) ?? model ?? 'model'} at ${effort} effort`

  return FORMS.indexOf(to) > FORMS.indexOf(from) ? `Powered up: ${TITLES[to]} (${why})` : `Powered down: ${TITLES[to]} (${why})`
}
