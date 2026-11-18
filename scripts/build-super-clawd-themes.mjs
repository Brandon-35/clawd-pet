// Writes plugins/clawd-pet/assets/themes/*.theme.json: the Super Clawd forms, Clawd with power-up hair.
// Run: node scripts/build-super-clawd-themes.mjs (after scripts/build-clawd-assets.mjs, whose Clawd it starts from)
// Every form keeps Clawd's body, colors, limbs, and scene, and puts hair on top of the body: `h` the hair, `H` its
// lit edge, `o` its dark outline. The aura colors (`A` outer, `I` inner) and an effect color (`Z`) draw the props and
// the drifting decor. The forms' order is the power-up order; hooks/forms.ts picks one from the effort level.
// Each form is checked as it is written: readTheme must take it with no notes, at scale 1, eyes on the body.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

// The hooks import each other without an extension, as the mod's bundler allows. Needs Node 22.18 or later.
registerHooks({ resolve: (spec, ctx, next) => next(/^\.\.?\//.test(spec) && !/\.[a-z]+$/.test(spec) ? `${spec}.ts` : spec, ctx) })
const { readTheme } = await import(new URL('../plugins/clawd-pet/hooks/theme.ts', import.meta.url).href)

const clawd = JSON.parse(readFileSync(new URL('../plugins/clawd-pet/assets/clawd.json', import.meta.url), 'utf8'))

// Hair drawings, rows above Clawd's 10-row body. The body keeps its full height, so a form is at most 14 rows: 4 rows
// of hair at scale 1. Spikes lean outward and carry a 1-pixel outline.
const SPIKES_4 = ['H...H.....H...H', 'hho.hHo.oHh.ohh', 'ohhohhhohhhohho', '.ohhhhhhhhhhho.']
const SPIKES_5 = ['H......H......H', 'hhoHo.hHh.oHohh', 'ohhhhohhhohhhho', '.ohhhhhhhhhhho.']
const SPIKES_LOW = ['..H..H...H..H..', '.hhohhohohhohh.', '..ohhhhhhhhho..']
// Super Clawd 3: three short spikes and a mane down both sides to the feet, 2 columns past the arms on each side.
const MANE_TOP = ['.....H...H...H.....', '....hHo.hHh.oHh....', '..ohhhohhhhhohhho..', 'ohhhhhhhhhhhhhhhhho']

const body = clawd.sprite

/** Hair `hair` over Clawd's body, the body padded `pad` columns each side. */
function stack(hair, pad = 0) {
  const side = '.'.repeat(pad)
  return [...hair, ...body.map(r => side + r + side)]
}

/** Super Clawd 2's bang: one strand down the middle of the face, between the eye boxes. */
function withBang(rows) {
  const out = rows.slice()
  const put = (y, x, ch) => (out[y] = out[y].slice(0, x) + ch + out[y].slice(x + 1))
  put(4, 7, 'h')
  put(5, 7, 'h')
  put(6, 7, 'o')
  return out
}

/** Super Clawd 3's mane: a strand 4 columns wide down each side, behind the arms, ending ragged at the feet. */
function withMane(rows) {
  const last = rows.length - 1
  return rows.map((r, y) => {
    if (y < MANE_TOP.length) {
      return r
    }
    const lit = y % 3 === 1 // a lit pixel every few rows, so the mane reads as strands
    let left = lit ? 'ohHh' : 'ohhh'
    if (y === last - 1) {
      left = 'ohh.'
    } else if (y === last) {
      left = 'o.h.'
    }
    const right = [...left].reverse().join('')
    // The arms stay in front of the mane.
    const keep = (side, part) => [...part].map((ch, i) => (side[i] === '.' ? ch : side[i])).join('')
    return keep(r.slice(0, 4), left) + r.slice(4, -4) + keep(r.slice(-4), right)
  })
}

// A prop stands on the band's floor; `raise` pads clear rows below it so it floats beside the head.
const raise = (rows, by) => [...rows, ...Array(by).fill('.'.repeat(rows[0].length))]
const SPARK = [raise(['..A..', '.AIA.', '..A..'], 9), raise(['A...A', '..I..', 'A...A'], 9)]
const BURST = [raise(['..I..', '.IAI.', 'IAZAI', '.IAI.', '..I..'], 8), raise(['I.A.I', '.AZA.', 'AZIZA', '.AZA.', 'I.A.I'], 8)]
const BOLT = [raise(['...Z.', '..Z..', '.ZZZ.', '..Z..', '.Z...'], 7), raise(['.....', '..Z..', '.Z...', 'ZZZ..', '.Z...'], 7)]
const sparks = rise => [['.A.', 'AIA', '.A.', ...Array(rise).fill('...')], ['I.', '.A', ...Array(rise + 4).fill('..')]]
const bolts = rise => [['.Z', 'Z.', 'ZZ', '.Z', 'Z.', ...Array(rise).fill('..')]]

const FORMS = [
  {
    id: 'super-1',
    title: 'Super Clawd 1',
    hair: ['#ffd93b', '#fff5b0', '#9a6400'],
    eye: '#1fa37a',
    aura: ['#f5a623', '#ffe066'],
    effect: '#f5a623',
    sprite: stack(SPIKES_4),
    eyesY: 7,
    props: { jump: SPARK, cheer: BURST },
    decor: [...sparks(9), ...sparks(5)].slice(0, 3),
    lines: {
      idle: ['…', 'power level: rising', 'ready to transform', 'charging ki…'],
      jump: ['haaaa!', 'powering up!'],
      think: ['hmm…', 'gathering energy', 'focusing my ki'],
      cheer: ['done!', 'power level over 9000', "that's my final form"],
    },
  },
  {
    id: 'super-2',
    title: 'Super Clawd 2',
    hair: ['#ffd93b', '#fff5b0', '#9a6400'],
    eye: '#1fa37a',
    aura: ['#f5a623', '#ffe066'],
    effect: '#5aa9d6',
    sprite: withBang(stack(SPIKES_5)),
    eyesY: 7,
    props: { jump: BOLT, cheer: BURST },
    decor: [...sparks(9), ...bolts(6)],
    lines: {
      idle: ['…', 'crackling with ki', 'one level past the last', 'sparks in the air'],
      jump: ['haaaa!', 'lightning rising!'],
      think: ['hmm…', 'charging the storm', 'focusing my ki'],
      cheer: ['done!', 'power level way over 9000', 'not even my final form'],
    },
  },
  {
    id: 'super-3',
    title: 'Super Clawd 3',
    hair: ['#ffd93b', '#fff5b0', '#9a6400'],
    eye: '#1fa37a',
    aura: ['#f5a623', '#ffe066'],
    effect: '#5aa9d6',
    sprite: withMane(stack(MANE_TOP, 2)),
    eyesY: 7,
    eyesX: 2,
    props: { jump: BOLT, cheer: BURST },
    decor: [...bolts(10), ...bolts(4), ...sparks(8)].slice(0, 4),
    lines: {
      idle: ['…', 'mane to the floor', 'the ground is shaking', 'this takes a lot of ki'],
      jump: ['HAAAAA!', 'powering all the way up!'],
      think: ['hmm…', 'the storm gathers', 'holding this form'],
      cheer: ['done!', 'power level off the scale', 'that was everything'],
    },
  },
  {
    id: 'god',
    title: 'Super Clawd God',
    hair: ['#e0304e', '#ff8a9a', '#6a0c1c'],
    eye: '#c0203a',
    aura: ['#d8301e', '#ff9a3c'],
    effect: '#ff9a3c',
    sprite: stack(SPIKES_LOW),
    eyesY: 6,
    props: { jump: SPARK, cheer: BURST },
    decor: [...sparks(11), ...sparks(6)].slice(0, 3),
    lines: {
      idle: ['…', 'calm, and very warm', 'a quiet flame', 'ki like embers'],
      jump: ['rising!', 'the flame wakes'],
      think: ['hmm…', 'seeing it clearly', 'calm focus'],
      cheer: ['done!', 'divine power', 'a power beyond power levels'],
    },
  },
  {
    id: 'blue',
    title: 'Super Clawd Blue',
    hair: ['#36c5f0', '#c4f2ff', '#0e4c8c'],
    eye: '#1e6ad0',
    aura: ['#1f7fe0', '#8fe3ff'],
    effect: '#8fb8e8',
    sprite: stack(SPIKES_4),
    eyesY: 7,
    props: { jump: SPARK, cheer: BURST },
    decor: [...sparks(9), ...sparks(4)].slice(0, 3),
    lines: {
      idle: ['…', 'perfect ki control', 'cool and blue', 'steady power'],
      jump: ['haaaa!', 'blue flame up!'],
      think: ['hmm…', 'every drop of ki counts', 'focusing my ki'],
      cheer: ['done!', 'divine and super', 'a clean blue finish'],
    },
  },
  {
    id: 'ultra',
    title: 'Super Clawd Ultra',
    hair: ['#d6dbe8', '#ffffff', '#4e5468'],
    eye: '#aab4c8',
    aura: ['#6c78a8', '#dfe6ff'],
    effect: '#8890b8',
    sprite: stack(SPIKES_4),
    eyesY: 7,
    props: { jump: SPARK, cheer: BURST },
    decor: [...sparks(10), ...sparks(5)].slice(0, 3),
    lines: {
      idle: ['…', 'the body moves on its own', 'silver and still', 'no thought, only motion'],
      jump: ['…!', 'instinct takes over'],
      think: ['…', 'not thinking, sensing', 'moving before thinking'],
      cheer: ['done!', 'instinct, mastered', 'did not even see it'],
    },
  },
]

// Mid tones per hue for text: lines and HUD labels must read on a dark terminal and a light one.
const TEXT = {
  'super-1': '#c8901a',
  'super-2': '#c8901a',
  'super-3': '#c8901a',
  god: '#c0392b',
  blue: '#2f86c8',
  ultra: '#7a84a8',
}

const SHARED_LINES = {
  sleep: ['zzz…', 'recharging ki'],
  agent: ['calling a sparring partner', 'a tiny Super Clawd heads out'],
  error: ['oof', 'took a hit', 'powering up again'],
  abort: ['okay, powering down', 'stopped', 'say the word'],
  compact: ['condensing my ki', 'making room to power up'],
  alert: ['you’re needed', 'waiting on you'],
}

const dir = new URL('../plugins/clawd-pet/assets/themes/', import.meta.url)
mkdirSync(dir, { recursive: true })

for (const f of FORMS) {
  const [hair, lit, outline] = f.hair
  const pad = f.eyesX ?? 0
  const text = TEXT[f.id]
  const theme = {
    name: `super-clawd-${f.id.replace('super-', '')}`,
    scale: 1,
    sprite: f.sprite,
    palette: { ...clawd.palette, h: hair, H: lit, o: outline, A: f.aura[0], I: f.aura[1], Z: f.effect },
    outline: 'o',
    eyes: clawd.eyes.map(([x]) => [x + pad, f.eyesY]),
    eyeColor: f.eye,
    limbs: clawd.limbs,
    miniSprite: ['.h.h.', 'hhhhh', 'cacac', 'ccccd', '.g.g.'],
    props: { ...clawd.props, ...f.props },
    lines: { ...SHARED_LINES, ...f.lines },
    lineColors: { idle: text, think: text, jump: text, agent: text, cheer: text, error: '#c0473a', alert: '#c08a1e' },
    hud: {
      frame: text,
      hp: { label: 'HP', fill: [clawd.palette.d, clawd.palette.l] },
      mp: { label: 'KI', color: text, fill: f.aura },
      st: { label: 'ST' },
    },
    scene: { ...clawd.scene, decor: [...clawd.scene.decor.slice(0, 1), ...f.decor].slice(0, 4) },
  }
  const read = readTheme(theme)
  assert.ok(!read.errors, `${f.id}: ${read.errors}`)
  assert.deepEqual(read.notes, [], `${f.id} has notes`)
  assert.equal(read.theme.scale, 1, `${f.id} does not fit 19×14 at scale 1`)
  for (const [x, y] of theme.eyes) {
    for (const [dx, dy] of [[0, -1], [1, -1], [2, -1], [0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]) {
      assert.equal(theme.sprite[y + dy][x + dx], 'c', `${f.id}: the eye box at ${x},${y} leaves the face`)
    }
  }
  const out = new URL(`${f.id}.theme.json`, dir)
  writeFileSync(out, `${JSON.stringify(theme, null, 2)}\n`)
  console.log(`${f.title} (${f.id})\n${theme.sprite.join('\n')}\n`)
}
console.log(`wrote ${FORMS.length} themes to ${dir.pathname}`)
