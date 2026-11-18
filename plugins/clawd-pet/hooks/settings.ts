import { DEFAULT_FORMS, isForm } from './forms'
import type { FormMap } from './forms'

/** The user's settings, from the plugin's `userConfig`, as the mod uses them. */
export type Settings = {
  pace: number // 1 is normal; the pet runs and animates this many times as fast
  sleepAfterMs: number // 0 keeps the pet awake
  hud: boolean
  hudStyle: 'window' | 'line' // the framed HUD, or one unframed row
  statusLine: boolean
  targets: boolean // the status line names files, patterns, commands, and hosts
  minis: boolean
  toasts: boolean // the turn recaps and warnings
  notifyAfterMs: number // a turn this long ends with a native notification; 0 never
  shellStatus: boolean // write the session's state for the zsh prompt
  peers: boolean // read the other sessions' state for `/clawd peers`
  sessionId: boolean // the session's id on a row above the band
  autoForm: boolean // the pet changes form with the effort level and model
  forms: FormMap // the form for each effort level
}

// The userConfig key of each FormMap entry.
const FORM_KEYS: Record<keyof FormMap, string> = { low: 'formLow', medium: 'formMedium', high: 'formHigh', xhigh: 'formXhigh', max: 'formMax', fable: 'formFable', fableMax: 'formFableMax' }

const PACE: Record<string, number> = { slow: 0.6, normal: 1, fast: 1.6 }

export const DEFAULTS: Settings = { pace: 1, sleepAfterMs: 60000, hud: true, hudStyle: 'window', statusLine: true, targets: true, minis: true, toasts: true, notifyAfterMs: 120000, shellStatus: true, peers: true, sessionId: true, autoForm: true, forms: DEFAULT_FORMS }

const flag = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback)

/**
 * Settings from the options Claude Code passes to `register`. A missing or malformed value takes its default,
 * so settings saved by another version of the mod never stop it loading.
 */
export function readSettings(options: Readonly<Record<string, unknown>>): Settings {
  const sleep = options.sleepAfter
  const notify = options.notifyAfter

  return {
    pace: PACE[String(options.speed)] ?? DEFAULTS.pace,
    sleepAfterMs: typeof sleep === 'number' && Number.isFinite(sleep) && sleep >= 0 ? sleep * 1000 : DEFAULTS.sleepAfterMs,
    hud: flag(options.hud, DEFAULTS.hud),
    hudStyle: options.hudStyle === 'line' ? 'line' : DEFAULTS.hudStyle,
    statusLine: flag(options.statusLine, DEFAULTS.statusLine),
    targets: flag(options.targets, DEFAULTS.targets),
    minis: flag(options.minis, DEFAULTS.minis),
    toasts: flag(options.toasts, DEFAULTS.toasts),
    shellStatus: flag(options.shellStatus, DEFAULTS.shellStatus),
    peers: flag(options.peers, DEFAULTS.peers),
    sessionId: flag(options.sessionId, DEFAULTS.sessionId),
    autoForm: flag(options.autoForm, DEFAULTS.autoForm),
    forms: Object.fromEntries(Object.entries(FORM_KEYS).map(([k, key]) => [k, isForm(options[key]) ? options[key] : DEFAULT_FORMS[k as keyof FormMap]])) as FormMap,
    // A turn shorter than 30 s ends while the user still watches, so a lower setting rounds up.
    notifyAfterMs: typeof notify === 'number' && Number.isFinite(notify) && notify >= 0 ? (notify === 0 ? 0 : Math.max(30, notify) * 1000) : DEFAULTS.notifyAfterMs,
  }
}
