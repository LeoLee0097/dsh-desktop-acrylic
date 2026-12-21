// Assertions for the repeated-coat pass (`armPagePlates`) in the browser half.
//
//   node scripts/check-plate.mjs
//
// The pass lives inside src/client.tpl.js, is bundled into lib/client.js and runs
// in the window — so there is nothing to import. This checker extracts the real
// source of the pass and runs it against a stub DOM that also models the one
// rule the pass has to look *through*:
//
//   :root[data-dwa-theme] [data-dwa-plate] { background-color: transparent }
//
// That feedback is the whole point. A stub that ignores attributes passes a pass
// which measures its own override, decides the box no longer qualifies, unmarks
// it, and marks it again on the next re-arm — a ground that flips at the re-arm
// cadence. The oscillation case below is the regression test for exactly that.
//
// Exit codes: 0 all assertions pass, 1 an assertion failed, 2 the source could
// not be extracted (the template changed shape).
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const template = join(here, '..', 'src', 'client.tpl.js')
const MARK = 'data-dwa-plate'

function extractPass() {
  const text = readFileSync(template, 'utf8')
  const start = text.indexOf('const PLATE_MIN_AREA')
  const end = text.indexOf('return plateCount;', start)
  if (start < 0 || end < 0) return null
  return text.slice(start, end + 'return plateCount;'.length)
}

class Node {
  constructor(tag, cls, box, style = {}, attrs = []) {
    this.tagName = tag.toUpperCase()
    this.cls = cls
    this.box = box
    this.style = {
      borderTopWidth: '0px',
      borderLeftWidth: '0px',
      borderRadius: '0px',
      boxShadow: 'none',
      position: 'static',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      ...style
    }
    this.attrs = new Set(attrs)
    this.children = []
  }
  getAttribute(name) {
    return name === 'class' ? this.cls : this.attrs.has(name) ? '' : null
  }
  hasAttribute(name) {
    return this.attrs.has(name)
  }
  setAttribute(name) {
    this.attrs.add(name)
  }
  removeAttribute(name) {
    this.attrs.delete(name)
  }
  getBoundingClientRect() {
    return { width: this.box[0], height: this.box[1] }
  }
  querySelectorAll() {
    return this.children
  }
}

/** One palette's ground tokens, as the skin writes them on <body>. */
const PALETTES = {
  light: {
    dark: false,
    tokens: {
      '--dsw-alias-bg-base': 'rgba(238, 240, 245, 0.3)',
      '--dsw-alias-bg-layer-1': 'rgba(246, 247, 251, 0.24)',
      '--dsw-alias-bg-layer-2': 'rgba(229, 232, 242, 0.54)',
      '--dsw-alias-bg-layer-3': 'rgba(220, 224, 236, 0.72)',
      '--dsw-specific-sidebar-fill': 'rgba(238, 240, 245, 0.3)'
    }
  },
  dark: {
    dark: true,
    tokens: {
      '--dsw-alias-bg-base': 'rgba(22, 22, 30, 0.34)',
      '--dsw-alias-bg-layer-1': 'rgba(31, 35, 53, 0.24)',
      '--dsw-alias-bg-layer-2': 'rgba(47, 51, 77, 0.4)',
      '--dsw-alias-bg-layer-3': 'rgba(48, 52, 71, 0.48)',
      '--dsw-specific-sidebar-fill': 'rgba(31, 35, 53, 0.32)'
    }
  }
}

function makeArm(palette, scopes) {
  const document = {
    body: { style: {}, hasAttribute: (name) => palette.dark && name === 'data-ds-dark-theme' },
    documentElement: null,
    querySelectorAll(selector) {
      if (selector.includes(MARK)) {
        return scopes.flatMap((scope) => scope.children.filter((node) => node.hasAttribute(MARK)))
      }
      const suffix = ['sidebarCol', 'centerCol', 'rightbarCol', 'bottomRow'].find((name) => selector.includes(name))
      return suffix === undefined ? [] : scopes.filter((node) => node.cls.includes(suffix))
    }
  }
  const window = {
    getComputedStyle(node) {
      const style = node.style ?? {}
      // Model the rule the pass has to see through.
      const cleared = node.hasAttribute(MARK)
      const colour = cleared ? 'rgba(0, 0, 0, 0)' : style.backgroundColor
      return {
        ...style,
        backgroundColor: colour,
        getPropertyValue: (name) => palette.tokens[name] ?? ''
      }
    }
  }
  const source = extractPass()
  if (source === null) process.exit(2)
  const factory = new Function(
    'document',
    'window',
    'isOursActive',
    'colorAlpha',
    'PLATE_ATTRIBUTE',
    'HOST_ATTRIBUTE',
    'PANEL_ATTRIBUTE',
    'PANEL_FLAT_ATTRIBUTE',
    'MASK_ATTRIBUTE',
    'FROST_ATTRIBUTE',
    'plateHandle',
    `${source}\n}\nreturn armPagePlates;`
  )
  return factory(
    document,
    window,
    () => true,
    () => 1,
    MARK,
    'data-dwa-blur',
    'data-dwa-panel',
    'data-dwa-panel-flat',
    'data-dwa-mask',
    'data-dwa-frost',
    (node) => `${node.tagName.toLowerCase()}.${node.getAttribute('class')}`
  )
}

const results = []
const check = (name, pass) => results.push([name, pass])

/* ------------------------------ light palette --------------------------- */
{
  const sidebarCol = new Node('div', 'mP3x-q_sidebarCol', [280, 1181])
  const sidebarRoot = new Node('div', 'wtg9ga_root', [280, 1160], { backgroundColor: PALETTES.light.tokens['--dsw-alias-bg-base'] })
  const card = new Node('div', 'card', [240, 300], { backgroundColor: PALETTES.light.tokens['--dsw-alias-bg-layer-2'], borderRadius: '12px' })
  const row = new Node('div', 'row', [240, 44], { backgroundColor: PALETTES.light.tokens['--dsw-alias-bg-layer-3'], borderRadius: '8px' })
  sidebarCol.children = [sidebarRoot, card, row]

  const centreCol = new Node('div', 'mP3x-q_centerCol', [1200, 1181])
  const pagePlate = new Node('div', 'cm_section', [1200, 1100], { backgroundColor: PALETTES.light.tokens['--dsw-alias-bg-layer-2'] })
  // A plugin page's pane can cover the whole column and still be rounded: the
  // live report refused `section._tabHost_… 100% edged` and the settings content
  // stayed one tone deeper than the panel around it.
  const roundedPane = new Node('section', '_tabHost _pane', [1200, 1150], { backgroundColor: PALETTES.light.tokens['--dsw-alias-bg-layer-2'], borderRadius: '12px' })
  // The shell marks a card with a border or a shadow; a radius alone must not
  // veto a box, or a rounded content pane survives. A bordered box at 40% stays.
  const borderedCard = new Node('div', 'lc-card', [1200, 472], { backgroundColor: PALETTES.light.tokens['--dsw-alias-bg-layer-2'], borderRadius: '12px', borderTopWidth: '0.5px' })
  // Radius-only and partial: still cleared, and that is the intended trade —
  // a big ground-toned box is a surface, not a card.
  const roundedPartial = new Node('div', 'pane', [1200, 472], { backgroundColor: PALETTES.light.tokens['--dsw-alias-bg-layer-2'], borderRadius: '12px' })
  // Opaque replacements for the ground, measured on the right sidebar:
  // `div.lc-root 95% color(srgb 0.97451 0.978431 0.990196)`. No token match; it
  // is cleared because it is opaque and covers the scope. A partial opaque box is
  // a card and must survive.
  const opaqueRoot = new Node('div', 'lc-root', [1200, 1100], { backgroundColor: 'color(srgb 0.97451 0.978431 0.990196)' })
  const opaquePartial = new Node('div', 'lc-card', [1200, 400], { backgroundColor: 'color(srgb 0.97451 0.978431 0.990196)', borderRadius: '12px' })
  const tint = new Node('div', 'tint', [1200, 1100], { backgroundColor: 'rgba(255, 255, 255, 0.12)' })
  const mask = new Node('div', 'mask', [1200, 1100], { backgroundColor: 'rgba(251, 252, 254, 0.5)', position: 'fixed' })
  const band = new Node('div', 'pageBar', [1200, 800], { backgroundColor: PALETTES.light.tokens['--dsw-alias-bg-base'], position: 'sticky' })
  centreCol.children = [pagePlate, roundedPane, borderedCard, roundedPartial, opaqueRoot, opaquePartial, tint, mask, band]

  const arm = makeArm(PALETTES.light, [sidebarCol, centreCol])
  const marked = (node) => node.hasAttribute(MARK)
  const first = arm()
  check('light: sidebar ground cleared', marked(sidebarRoot))
  check('light: page ground cleared', marked(pagePlate))
  check('light: full-column rounded pane cleared', marked(roundedPane))
  check('light: radius-only partial ground cleared', marked(roundedPartial))
  check('light: opaque full-column ground cleared', marked(opaqueRoot))
  check('light: opaque partial refused', !marked(opaquePartial))
  check('light: bordered card refused', !marked(borderedCard))
  check('light: small card refused (area)', !marked(card))
  check('light: row refused (small)', !marked(row))
  check('light: tint refused (not a ground token)', !marked(tint))
  check('light: fixed mask refused', !marked(mask))
  check('light: sticky band refused', !marked(band))
  check('light: first pass marks five', first === 5)

  // The regression test: the pass must not measure its own override.
  const second = arm()
  const third = arm()
  check('light: no oscillation (pass 2)', second === first)
  check('light: no oscillation (pass 3)', third === first)
  check('light: marks still applied', marked(sidebarRoot) && marked(pagePlate) && marked(roundedPane))

  // And a box that stops painting the ground loses its mark.
  pagePlate.style.backgroundColor = 'rgba(0, 0, 0, 0)'
  const fourth = arm()
  check('light: stale mark dropped', fourth === 4 && !marked(pagePlate))
}

/* ------------------------------- dark palette --------------------------- */
{
  const centreCol = new Node('div', 'mP3x-q_centerCol', [1200, 1181])
  // The real dark page coat is bg-base at 0.34 and the sidebar's own tone is
  // specific-sidebar-fill at 0.32 — one number cannot separate them, which is why
  // the pass compares tokens. Both are cleared now: the dark palette reads as one
  // surface too (its deeper sidebar was dropped on request).
  const pagePlate = new Node('div', 'pageBody', [1200, 1100], { backgroundColor: PALETTES.dark.tokens['--dsw-alias-bg-base'] })
  const sidebarRoot = new Node('div', 'wtg9ga_root', [1200, 1100], { backgroundColor: PALETTES.dark.tokens['--dsw-specific-sidebar-fill'] })
  const layerCard = new Node('div', 'card', [500, 400], { backgroundColor: PALETTES.dark.tokens['--dsw-alias-bg-layer-3'], borderRadius: '12px' })
  centreCol.children = [pagePlate, sidebarRoot, layerCard]
  const arm = makeArm(PALETTES.dark, [centreCol])
  const marked = (node) => node.hasAttribute(MARK)
  const first = arm()
  check('dark: page coat cleared', marked(pagePlate))
  check('dark: column coat cleared', marked(sidebarRoot))
  check('dark: layer card refused (radius)', !marked(layerCard))
  check('dark: pass 2 stable', arm() === first && marked(pagePlate) && marked(sidebarRoot))
  check('dark: first pass marks two', first === 2)
}

for (const [name, pass] of results) console.log(`${pass ? 'ok  ' : 'FAIL'}  ${name}`)
const failed = results.filter(([, pass]) => !pass).length
console.log(`\n${results.length - failed}/${results.length} assertions passed`)
process.exit(failed === 0 ? 0 : 1)
