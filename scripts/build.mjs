// Build the shippable artifacts from src/.
//
//   src/theme.mjs     → palettes, skins, acrylic chrome CSS, font CSS
//   src/client.tpl.js → the browser half (hand-written, GENERATED header kept)
//   ↓
//   lib/client.js         — the bundle dsh-client-modules serves
//   themes/<skin-id>.json — one canonical file per skin
//
// The script self-checks before writing: it evaluates the generated bundle with
// a stub `window.__ModuleLoader__` and asserts the captured skins, defaults and
// acrylic CSS line up with the source, so a broken build cannot land silently.
//
//   node scripts/build.mjs
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { ACRYLIC, ACRYLIC_ENABLED, COLUMN_CSS_ENABLED, DEFAULT_SKIN, FROST_ATTRIBUTE, FROST_SELECTORS, HOST_ATTRIBUTE, HOST_SELECTORS, MASK_ATTRIBUTE, MONO_FONTS, MONO_FONT_BASES, MONO_FONT_SUFFIXES, NATIVE_SKIN, PANEL_ATTRIBUTE, PANEL_FLAT_ATTRIBUTE, PANEL_SELECTORS, PLATE_ATTRIBUTE, PLATE_CSS_ENABLED, SKINS, buildBaseCss, buildChromeCss, buildFontCss, buildTinyBridgeCss, compositeOver, contrastRatio } from '../src/theme.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

const tplPath = join(root, 'src', 'client.tpl.js')
const bundlePath = join(root, 'lib', 'client.js')
const themesDir = join(root, 'themes')

/** Re-indent a multi-line JSON string to sit at the given tab depth. */
function indent(text, tabs) {
  const pad = '\t'.repeat(tabs)
  return text
    .split('\n')
    .map((line, index) => (index === 0 ? line : `${pad}${line}`))
    .join('\n')
}

const chromeCss = buildChromeCss() + (ACRYLIC_ENABLED ? '\n' + buildTinyBridgeCss() : '')
const baseCss = buildBaseCss()
const template = readFileSync(tplPath, 'utf8')

// Identity of this build, reported by the running client. Everything the bundle
// is generated from goes in: the style sheets, the skins, the selector lists the
// runtime probes with, the font catalogs and the browser half itself. A visual
// fix can arrive as any of them — a selector list alone once changed the picture
// without changing a byte of CSS — and telling a stale bundle apart from a fix
// that did not work has cost a round trip before.
const fingerprint = createHash('sha256')
  .update(
    JSON.stringify({
      version,
      baseCss,
      chromeCss,
      skins: SKINS,
      hosts: HOST_SELECTORS,
      frost: FROST_SELECTORS,
      panels: PANEL_SELECTORS,
      fonts: [MONO_FONTS, MONO_FONT_BASES, MONO_FONT_SUFFIXES],
      template,
    })
  )
  .digest('hex')
  .slice(0, 8)
const bundleTag = `${version}+${fingerprint}`

const substitutions = [
  ['/*__BUNDLE_TAG__*/ ""', JSON.stringify(bundleTag)],
  ['/*__SKINS__*/ []', indent(JSON.stringify(SKINS, null, 2), 2)],
  ['/*__ACRYLIC__*/ {}', indent(JSON.stringify(ACRYLIC, null, 3), 2)],
  ['/*__ACRYLIC_ENABLED__*/ false', JSON.stringify(ACRYLIC_ENABLED)],
  ['/*__BASE_CSS__*/ ""', JSON.stringify(baseCss)],
  ['/*__CHROME_CSS__*/ ""', JSON.stringify(chromeCss)],
  ['/*__HOST_SELECTORS__*/ []', indent(JSON.stringify(HOST_SELECTORS, null, 2), 2)],
  ['/*__HOST_ATTRIBUTE__*/ "data-dwa-blur"', JSON.stringify(HOST_ATTRIBUTE)],
  ['/*__FROST_SELECTORS__*/ []', indent(JSON.stringify(FROST_SELECTORS, null, 2), 2)],
  ['/*__FROST_ATTRIBUTE__*/ "data-dwa-frost"', JSON.stringify(FROST_ATTRIBUTE)],
  ['/*__PANEL_SELECTORS__*/ []', indent(JSON.stringify(PANEL_SELECTORS, null, 2), 2)],
  ['/*__PANEL_ATTRIBUTE__*/ "data-dwa-panel"', JSON.stringify(PANEL_ATTRIBUTE)],
  ['/*__PANEL_FLAT_ATTRIBUTE__*/ "data-dwa-panel-flat"', JSON.stringify(PANEL_FLAT_ATTRIBUTE)],
  ['/*__MASK_ATTRIBUTE__*/ "data-dwa-mask"', JSON.stringify(MASK_ATTRIBUTE)],
  ['/*__PLATE_ATTRIBUTE__*/ "data-dwa-plate"', JSON.stringify(PLATE_ATTRIBUTE)],
  ['/*__MONO_FONTS__*/ []', indent(JSON.stringify(MONO_FONTS, null, 2), 2)],
  ['/*__MONO_FONT_BASES__*/ []', indent(JSON.stringify(MONO_FONT_BASES, null, 2), 2)],
  ['/*__MONO_FONT_SUFFIXES__*/ []', indent(JSON.stringify(MONO_FONT_SUFFIXES, null, 2), 2)],
  ['/*__DEFAULT_SKIN__*/ "tokyo-night"', JSON.stringify(DEFAULT_SKIN)],
  ['/*__NATIVE_SKIN__*/ "system"', JSON.stringify(NATIVE_SKIN)]
]

let bundle = template
for (const [marker, replacement] of substitutions) {
  if (!bundle.includes(marker)) throw new Error(`build: placeholder ${marker} not found in src/client.tpl.js`)
  bundle = bundle.replace(marker, replacement)
}
for (const marker of ['__BUNDLE_TAG__', '__SKINS__', '__ACRYLIC__', '__ACRYLIC_ENABLED__', '__BASE_CSS__', '__CHROME_CSS__', '__HOST_SELECTORS__', '__HOST_ATTRIBUTE__', '__FROST_SELECTORS__', '__FROST_ATTRIBUTE__', '__PANEL_SELECTORS__', '__PANEL_ATTRIBUTE__', '__PANEL_FLAT_ATTRIBUTE__', '__MASK_ATTRIBUTE__', '__PLATE_ATTRIBUTE__', '__MONO_FONTS__', '__MONO_FONT_BASES__', '__MONO_FONT_SUFFIXES__', '__DEFAULT_SKIN__', '__NATIVE_SKIN__']) {
  if (bundle.includes(`/*${marker}*/`)) throw new Error(`build: placeholder ${marker} survived substitution`)
}

/* ------------------------------ self-check ------------------------------- */

let captured = null
globalThis.window = {
  __ModuleLoader__: {
    load: ({ factory }) => {
      captured = factory((name) => {
        if (name === 'react') return {}
        // defineStore is only invoked from apply(), never at load time.
        if (name === '@deepseek-ai/dsh-client-store') return { defineStore: (spec) => spec }
        throw new Error(`build: unexpected require(${name}) at load time`)
      })
    }
  }
}

new Function(bundle)()

if (captured === null) throw new Error('build: bundle did not register itself')
if (!bundle.includes(JSON.stringify(bundleTag))) {
  throw new Error('build: bundle tag missing — the running client could not identify itself')
}
if (!Array.isArray(captured.SKINS) || captured.SKINS.length !== SKINS.length) {
  throw new Error('build: skin count mismatch')
}
for (const [index, skin] of SKINS.entries()) {
  if (captured.SKINS[index].id !== skin.id) throw new Error(`build: skin #${index} id mismatch`)
  if (captured.SKINS[index].colorScheme !== skin.colorScheme) {
    throw new Error(`build: skin ${skin.id} colour scheme mismatch`)
  }
}
if (captured.DEFAULT_SKIN !== DEFAULT_SKIN) throw new Error('build: default skin mismatch')
if (captured.NATIVE_SKIN !== NATIVE_SKIN) throw new Error('build: native sentinel mismatch')
if (typeof captured.BASE_CSS !== 'string' || !captured.BASE_CSS.includes('--dwa-root-base')) {
  throw new Error('build: base CSS must paint the opaque page base')
}
// Guard the 0.9.27 regression: a sticky header that coats the page with
// `--dsw-alias-bg-base` stacks a second 0.34-alpha surface and shows as a block.
if (!captured.BASE_CSS.includes('[class*="pageBar"][data-natural]::before')) {
  throw new Error('build: base CSS must neutralise the sticky-header scrim')
}
// 0.4.0-rc.2's composer seat fades the transcript out with a transparent →
// bg-base gradient. bg-base is translucent in our skins, so the seat adds a
// second alpha coat over the bottom of the centre column and shows as a darker
// band / colour fork above the composer. Keep the neutralising rule in the
// always-mounted base CSS.
if (!captured.BASE_CSS.includes('[class*="_composerSeat"]')) {
  throw new Error('build: base CSS must neutralise the composer-seat gradient coat')
}
// And the light palette's columns: three coats of the same translucent token
// land a step deeper than two, which is the "sidebar has a different colour"
// report. One ground for the whole frame is the fix.
if (COLUMN_CSS_ENABLED) {
  if (!captured.BASE_CSS.includes('[class*="_sidebarCol"]')) {
    throw new Error('build: base CSS must collapse the layout columns to one ground')
  }
  // Both palettes: the dark palette's deeper sidebar was dropped when the same
  // seam was reported on the dark title strip, so a guard that pinned the rule to
  // light would now be pinning the bug back in.
  if (captured.BASE_CSS.includes('body:not([data-ds-dark-theme]) [class*="_sidebarCol"]')) {
    throw new Error('build: the column rule must not be scoped away from the dark palette')
  }
  // The Windows caption band paints the column token a second time inside the
  // frame; leaving it alone just moves the seam one row up.
  if (!captured.BASE_CSS.includes('[data-windows-titlebar] [class*="_frame"]::before')) {
    throw new Error('build: base CSS must clear the caption band\'s duplicate coat')
  }
}
// A selector that chains another `html` after `:root` can never match: `:root`
// is `<html>`, so the descendant combinator points at itself. This shipped once
// — the column and caption-band rules compiled, the substring guards below saw
// their selectors, and the whole CSS half silently did nothing (only the runtime
// pass worked). Check the shape, not the spelling.
for (const [name, css] of [['base', captured.BASE_CSS], ['chrome', captured.CHROME_CSS]]) {
  if (/:root\[[^\]]*\][^{,]*\bhtml\b/.test(css)) {
    throw new Error(`build: ${name} CSS scopes a selector as ":root … html", which can never match`)
  }
}
// The CSS half is useless without the runtime that marks a repeated coat, and
// that half is the easier one to lose in a refactor. Count the *call sites*, not
// the name: the function body itself would satisfy a plain substring test, and a
// definition nobody calls is exactly the regression this guards.
if (PLATE_CSS_ENABLED && bundle.split('armPagePlates();').length - 1 < 2) {
  throw new Error('build: the bundle must still call the plate pass on mount and on re-arm')
}
if (captured.ACRYLIC_ENABLED !== ACRYLIC_ENABLED) throw new Error('build: acrylic stage flag mismatch')
if (ACRYLIC_ENABLED) {
  if (typeof captured.CHROME_CSS !== 'string' || !captured.CHROME_CSS.includes('backdrop-filter')) {
    throw new Error('build: chrome CSS missing or without a backdrop-filter')
  }
  if (!captured.CHROME_CSS.includes(`[${HOST_ATTRIBUTE}]::before`)) {
    throw new Error('build: chrome CSS must blur through the runtime-set host attribute')
  }
  // Guard the v0.1.2 / v0.3.0 regressions: no bare container rule may carry a
  // filter (that re-anchors fixed chrome), and nothing may be positioned by us.
  const containerNames = ['_sidebarCol', '_centerCol', '_dock', '_topbar', '_header']
  for (const rule of captured.CHROME_CSS.split('}')) {
    const brace = rule.indexOf('{')
    if (brace < 0) continue
    const selector = rule.slice(0, brace)
    const body = rule.slice(brace + 1)
    const hitsContainer = containerNames.some((name) => selector.includes(`[class$="${name}"]`))
    if (hitsContainer && (body.includes('backdrop-filter') || body.includes('position'))) {
      throw new Error(`build: chrome CSS targets a container directly (${selector.trim().split('\n')[0]})`)
    }
  }
  if (!captured.CHROME_CSS.includes("[" + PANEL_FLAT_ATTRIBUTE + "]")) {
    throw new Error('build: chrome CSS must provide the static-dialog panel fallback')
  }
  if (!captured.CHROME_CSS.includes("[" + PANEL_ATTRIBUTE + "]::before")) {
    throw new Error('build: chrome CSS must frost dialogs through the panel attribute')
  }
  if (!captured.CHROME_CSS.includes("[" + MASK_ATTRIBUTE + "]")) {
    throw new Error('build: chrome CSS must frost the dim mask behind dialogs')
  }
  if (!captured.CHROME_CSS.includes('--dwa-mask-blur')) {
    throw new Error('build: mask blur token missing from the mask rules')
  }
  if (!Number.isFinite(Number(captured.SKINS[0].tokens['--dwa-mask-blur'].replace('px', '')))) {
    throw new Error('build: mask blur token is not a pixel value')
  }
  if (!captured.CHROME_CSS.includes('--dwa-panel-fill')) {
    throw new Error('build: panel fill token missing from the panel rules')
  }
  // A page that paints its own fill is a second surface like the sticky scrim;
  // the runtime marks it and this rule has to be what the mark means.
  if (PLATE_CSS_ENABLED && !captured.CHROME_CSS.includes(`[${PLATE_ATTRIBUTE}]`)) {
    throw new Error('build: chrome CSS must clear a marked page plate')
  }
  if (!Number.isFinite(Number(captured.SKINS[0].tokens['--dwa-panel-blur'].replace('px', '')))) {
    throw new Error('build: panel blur token is not a pixel value')
  }
  if (!Array.isArray(captured.MONO_FONT_BASES) || captured.MONO_FONT_BASES.length < 20) {
    throw new Error('build: font probe catalog missing from the bundle')
  }
  if (!Array.isArray(captured.MONO_FONTS) || captured.MONO_FONTS.length < 5) {
    throw new Error('build: monospace font catalog missing from the bundle')
  }
  if (!Array.isArray(captured.HOST_SELECTORS) || captured.HOST_SELECTORS.length === 0) {
    throw new Error('build: host selector list is empty')
  }
}
// The settings-window frost is the shell's token, not ours: its dialog mask is
// `backdrop-filter: var(--dsw-mask-blur)`, and the shell ships that as `none`.
// Leaving it unset is what makes every modal look un-frosted, so the skin must
// define it.
for (const skin of SKINS) {
  const value = skin.tokens['--dsw-mask-blur']
  if (typeof value !== 'string' || !/^blur\([0-9.]+px\) saturate\([0-9.]+\)$/.test(value)) {
    throw new Error(`build: skin ${skin.id} must set --dsw-mask-blur (got ${String(value)})`)
  }
}
// The card font override: cards ignore the shell font variable, so the emitted
// CSS has to declare the card stack on the card root itself.
const fontCss = buildFontCss('Probe Mono', 'Probe Code')
if (!fontCss.includes('--tv-font-family')) {
  throw new Error('build: font override must bridge the card library font token')
}
if (!fontCss.includes('[id^="dsh-genui-card-"]')) {
  throw new Error('build: font override must reach the genui card root')
}
if (!fontCss.includes('--ds-font-family-code')) {
  throw new Error('build: font override must bridge the code font token')
}
if (!bundle.includes('--tv-font-family')) {
  throw new Error('build: the client font override diverged from src/theme.mjs')
}
if (typeof captured.apply !== 'function') throw new Error('build: bundle exports no apply()')
if (!Array.isArray(captured.inject)) throw new Error('build: bundle exports no inject list')

/* --------------------------- token validation ---------------------------- */

/**
 * Every token value must be self-contained and well-formed. One malformed value
 * can poison the whole inline style block the runtime applies to <body>, which
 * takes the interface's colours — and therefore its text — with it. So the build
 * refuses to emit a skin whose values are not in this conservative grammar.
 */
const VALUE_PATTERNS = [
  /^#[0-9a-f]{6}$/i,
  /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*[0-9.]+\s*)?\)$/i,
  /^color-mix\(in srgb,[^;{}]*\)$/i,
  /^blur\([0-9.]+px\) saturate\([0-9.]+\)$/,
  /^[0-9.]+px$/,
  // Bridge tokens may reference our own alias tokens; anything else is rejected.
  /^var\(--dsw-[a-z0-9-]+\)$/,
  /^transparent$/
]

const badTokens = []
for (const skin of SKINS) {
  for (const [token, value] of Object.entries(skin.tokens)) {
    const text = String(value)
    // A `var()` is only acceptable when it points at one of our own alias
    // tokens: a dangling reference would invalidate the whole inline block.
    const varOk = !text.includes('var(') || /^var\(--dsw-[a-z0-9-]+\)$/.test(text)
    const ok = text.length > 0 && !/[;{}]/.test(text) && varOk && VALUE_PATTERNS.some((re) => re.test(text))
    if (!ok) badTokens.push(`${skin.id} ${token} = ${text}`)
  }
}
if (badTokens.length > 0) {
  console.error('build: refusing to emit malformed token values:')
  for (const line of badTokens) console.error(`  ${line}`)
  process.exit(1)
}

const baseArmRule = /:root\[data-dwa-theme\]\s*\{[^}]*background:\s*var\(--dwa-root-base/
if (!baseArmRule.test(baseCss)) {
  throw new Error('build: base CSS must paint an opaque page base on :root')
}

/* -------------------------------- outputs -------------------------------- */

mkdirSync(dirname(bundlePath), { recursive: true })
mkdirSync(themesDir, { recursive: true })
writeFileSync(bundlePath, bundle)

const written = new Set()
for (const skin of SKINS) {
  const file = `${skin.id}.json`
  written.add(file)
  writeFileSync(join(themesDir, file), `${JSON.stringify(skin, null, 2)}\n`)
}


/* --------------------- translucency guards (backgrounds) ------------------- */

/**
 * Two guarantees, mirroring the policy in src/theme.mjs but deliberately owning
 * its own numbers (see GUARD_* below):
 *
 *  1. no text-bearing surface may be so transparent that it reads as a hole;
 *  2. with the ground painted underneath — root, then canvas, then the surface
 *     — the composited contrast must stay high.
 *
 * An earlier version demanded that every surface reach AA *on its own*, which
 * made the interface solid; these keep the look while still refusing the
 * 1.1–1.4:1 values that caused the washed-out reports.
 */
const NON_TEXT_SURFACE = [
  /^--dsw-alias-bg-mask-/,
  /^--dsw-alias-bg-skeleton$/,
  /^--dsw-specific-file-upload-track$/
]
const TEXT_SURFACE = [/^--dsw-alias-bg-/, /^--dsw-alias-card-fill/, /^--dsw-specific-/, /^--dwa-(root|canvas)-base$/, /^--dwa-panel-fill$/]
const GROUNDS = ['--dwa-root-base', '--dwa-canvas-base']

// 0.4's card-fill aliases point at the shell's neutral ramp, which the skins
// re-map to opaque text colours. A skin that omits them paints opaque white
// cards on the light skin and near-light cards on the dark one (the forge
// review page notices were the first visible report). Require the skins to
// carry the glass surfaces themselves; the translucency check below then
// validates them like every other text-bearing surface.
for (const skin of SKINS) {
  if (typeof skin.tokens['--dsw-alias-card-fill'] !== 'string' || typeof skin.tokens['--dsw-alias-card-fill-hover'] !== 'string') {
    throw new Error(`build: skin ${skin.id} must set --dsw-alias-card-fill and --dsw-alias-card-fill-hover`)
  }
}

const parseColour = (value) => {
  const rgba = /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\s*\)$/.exec(value)
  if (rgba !== null) return { r: +rgba[1], g: +rgba[2], b: +rgba[3], a: +rgba[4] }
  const hex = /^#([0-9a-f]{6})$/i.exec(value)
  if (hex !== null) {
    const n = parseInt(hex[1], 16)
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 }
  }
  const mixed = /^color-mix\(in srgb, #([0-9a-f]{6}) (\d+)%, transparent\)$/i.exec(value)
  if (mixed !== null) {
    const n = parseInt(mixed[1], 16)
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: Number(mixed[2]) / 100 }
  }
  return null
}

const WHITE = { r: 255, g: 255, b: 255 }

// Guard policy, intentionally independent of src/theme.mjs so that relaxing the
// tuning knobs cannot quietly disarm the check.
const GUARD_MIN_ALPHA = 0.32
const GUARD_MIN_ALONE = 1.6
const GUARD_MIN_COMPOSED = 6

const translucencyFailures = []
for (const skin of SKINS) {
  const textColour = parseColour(skin.tokens['--dsw-alias-label-primary'])
  if (textColour === null) continue
  let ground = WHITE
  for (const key of GROUNDS) {
    const colour = parseColour(String(skin.tokens[key]))
    if (colour !== null) ground = compositeOver(colour, colour.a, ground)
  }
  for (const [token, value] of Object.entries(skin.tokens)) {
    if (!TEXT_SURFACE.some((pattern) => pattern.test(token))) continue
    if (NON_TEXT_SURFACE.some((pattern) => pattern.test(token))) continue
    const colour = parseColour(String(value))
    if (colour === null) continue
    const alone = contrastRatio(textColour, compositeOver(colour, colour.a, WHITE))
    if (alone < GUARD_MIN_ALONE && colour.a < GUARD_MIN_ALPHA) {
      translucencyFailures.push(
        `${skin.id} ${token} reads as a hole: alpha ${colour.a} < ${GUARD_MIN_ALPHA} and ${alone.toFixed(2)}:1 over white`
      )
      continue
    }
    const composed = compositeOver(colour, colour.a, ground)
    const ratio = contrastRatio(textColour, composed)
    if (ratio < GUARD_MIN_COMPOSED) {
      translucencyFailures.push(`${skin.id} ${token} composed ${ratio.toFixed(2)}:1 < ${GUARD_MIN_COMPOSED}:1`)
    }
  }
}
if (translucencyFailures.length > 0) {
  console.error('build: translucency guard failed:')
  for (const line of translucencyFailures) console.error(`  ${line}`)
  process.exit(1)
}
console.log(`translucency: no surface reads as a hole; composed >= ${GUARD_MIN_COMPOSED}:1`)

// Drop theme files that no longer correspond to a skin.
const removed = []
for (const entry of readdirSync(themesDir)) {
  if (entry.endsWith('.json') && !written.has(entry)) {
    rmSync(join(themesDir, entry))
    removed.push(entry)
  }
}

console.log(`built lib/client.js (${bundle.length} bytes)`)
console.log(`built ${written.size} theme file(s): ${[...written].join(', ')}`)
if (removed.length > 0) console.log(`removed stale theme file(s): ${removed.join(', ')}`)
for (const skin of SKINS) {
  console.log(
    `  ${skin.id.padEnd(16)} ${skin.colorScheme.padEnd(5)} ${String(Object.keys(skin.tokens).length).padStart(3)} tokens  bg-base ${skin.tokens['--dsw-alias-bg-base']}`
  )
}
