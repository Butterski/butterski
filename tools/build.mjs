// Builds the profile panel: the SVG files in ../assets and the image block of ../README.md.
// Run `npm install` once in this folder. Run `npm run build` after a change to data.mjs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { performance, profile } from './data.mjs'
import { createAsciiTransform, TRANSFORM_COLS, TRANSFORM_ROWS } from './lib/ascii-transform.js'
import { fonts, measure, Sheet, subsetFont, wrap } from './lib/type.mjs'

// Colors and type follow DESIGN.md of mkuch.pl.
const color = { ground: '#1a1b26', line: '#343b52', ink: '#e1e6f3', muted: '#a4aec8', signal: '#8fb1fb', ascii: '#c0cae6' }
const RADIUS = 8
// The README column is 846px wide on a GitHub profile. The narrow layout is for phones.
const WIDE = 846
const NARROW = 340
// The window widths where the README column of a profile is narrower than about 590px.
// The column loses width twice as the window grows: at 768px and at 1012px.
const NARROW_MEDIA = '(max-width: 680px), (min-width: 768px) and (max-width: 950px)'
const REDUCED = '@media (prefers-reduced-motion:reduce)'

const round = value => Math.round(value * 100) / 100
const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const sans = (size, fill = color.muted) => ({ font: fonts.sans, size, fill })
const bold = (size, tracking = 0) => ({ font: fonts.sansBold, size, tracking, fill: color.ink })
const mono = (size, fill = color.muted) => ({ font: fonts.mono, size, fill })

// Text in the images does not wrap by itself. Stop the build when a changed text is too long.
function fit(text, style, width) {
  if (measure(text, style) > width) throw new Error(`"${text}" is wider than its column of ${width}px.`)
}

// The images stack without a gap and form one surface. Only its outer corners are round.
function ground(width, height, top, bottom) {
  const t = top ? RADIUS : 0
  const b = bottom ? RADIUS : 0
  const arc = (r, x, y) => r ? `a${r} ${r} 0 0 1 ${x} ${y}` : ''
  return `<path fill="${color.ground}" d="M0 ${t}${arc(t, t, -t)}H${width - t}${arc(t, t, t)}V${height - b}${arc(b, -b, b)}H${b}${arc(b, -b, -b)}Z"/>`
}

const rule = (width, pad) => `<rect x="${pad}" width="${width - pad * 2}" height="1" fill="${color.line}"/>`

function svg({ width, height, title, sheet, css = '', top = false, bottom = false, body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><title>${escape(title)}</title>`
    + `${css && `<style>${css}</style>`}${sheet.defs}${ground(width, height, top, bottom)}${body}</svg>\n`
}

// ASCII figure: the frames of one cycle, as real text in a small embedded font.

const CYCLE = 18 // seconds for tangle, ribbon, cube and back
const FPS = 10
const RAMP = ' .,:;=+*#%@'
// The cube, for visitors who prefer reduced motion.
const STILL = 12 * FPS
// Width over height of a character cell, as in the CSS of mkuch.pl (8.2px/1.05 IBM Plex Mono).
const ADVANCE = 0.6
const LINE = 1.05

function asciiFrames() {
  const render = createAsciiTransform()
  const frames = []
  for (let k = 0; k < CYCLE * FPS; k++) {
    const time = k / FPS
    const angle = Math.PI * 2 * time / CYCLE
    // One turn per cycle, with a pitch and roll that return to their start: the loop has no jump.
    frames.push(render(time, angle - time * 0.34, 0.55 + Math.sin(angle) * 0.12, -0.16 + Math.sin(angle + 1.3) * 0.12).split('\n'))
  }
  return frames
}

// The cells that hold a character in some frame. The grid has empty margins around them.
function inkBounds(frames) {
  const bounds = { left: TRANSFORM_COLS, right: 0, top: TRANSFORM_ROWS, bottom: 0 }
  for (const rows of frames) {
    rows.forEach((row, i) => {
      const start = row.search(/\S/)
      if (start < 0) return
      bounds.left = Math.min(bounds.left, start)
      bounds.right = Math.max(bounds.right, row.trimEnd().length)
      bounds.top = Math.min(bounds.top, i)
      bounds.bottom = Math.max(bounds.bottom, i + 1)
    })
  }
  return bounds
}

// Draws the figure with its ink `width` wide. `place` gets the ink height and returns the
// top left corner of the ink.
function figure(frames, width, place) {
  const ink = inkBounds(frames)
  const size = round(width / (ink.right - ink.left) / ADVANCE)
  const advance = size * ADVANCE
  const line = size * LINE
  const height = (ink.bottom - ink.top) * line
  const [left, top] = place(height)
  const x = left - ink.left * advance
  const y = top - ink.top * line
  let texts = ''
  frames.forEach((rows, k) => {
    let spans = ''
    rows.forEach((row, i) => {
      const start = row.search(/\S/)
      if (start >= 0) spans += `<tspan x="${round(x + start * advance)}" y="${round(y + i * line + size * 0.88)}">${row.trimEnd().slice(start)}</tspan>`
    })
    texts += `<text class="f"${k ? ` style="animation-delay:${k / FPS}s"` : ''}>${spans}</text>`
  })
  const shown = 100 / frames.length
  return {
    height,
    css: `@font-face{font-family:Ramp;src:url(data:font/otf;base64,${subsetFont(fonts.mono, RAMP, 'Ramp')})}`
      + `.f{visibility:hidden;font:${size}px Ramp,ui-monospace,'SF Mono',Menlo,'DejaVu Sans Mono','Liberation Mono','Lucida Console','Courier New',monospace;fill:${color.ascii};white-space:pre;animation:f ${CYCLE}s step-end infinite}`
      + `@keyframes f{0%{visibility:visible}${shown.toFixed(6)}%,to{visibility:hidden}}`
      + `${REDUCED}{.f{animation:none}.f:nth-of-type(${STILL + 1}){visibility:visible}}`,
    body: `<g xml:space="preserve">${texts}</g>`,
  }
}

// A line of the large heading. Its first stem aligns with the smaller text above it.
function display(sheet, text, x, y, size) {
  const bearing = fonts.sansBold.charToGlyph(text[0]).getMetrics().xMin * size / fonts.sansBold.unitsPerEm
  return sheet.text(text, x - bearing + 1, y, bold(size, -0.055))
}

function hero(frames, narrow) {
  const sheet = new Sheet()
  const width = narrow ? NARROW : WIDE
  const pad = narrow ? 22 : 36
  let body
  let height
  let art
  if (narrow) {
    body = sheet.text(profile.name, pad, 42, bold(15)) + sheet.text(profile.role, pad, 62, sans(13))
      + profile.headline.map((line, i) => display(sheet, line, pad, 116 + i * 46, 46)).join('')
      + profile.lines.map((line, i) => sheet.text(line, pad, 196 + i * 19, sans(13))).join('')
    const artWidth = 236
    art = figure(frames, artWidth, () => [(width - artWidth) / 2, 244])
    height = 244 + art.height + 26
  } else {
    // The figure takes the space at the right of the longest heading line.
    const headingRight = pad + Math.max(...profile.headline.map(line => measure(line, bold(76, -0.055))))
    const artWidth = width - pad - headingRight - 24
    height = 392
    art = figure(frames, artWidth, artHeight => [width - pad - artWidth, (height - artHeight) / 2])
    body = sheet.text(profile.name, pad, 74, bold(16)) + sheet.text(profile.role, pad + measure(profile.name, bold(16)) + 12, 74, sans(15))
      + profile.headline.map((line, i) => display(sheet, line, pad, 172 + i * 76, 76)).join('')
      + profile.lines.map((line, i) => sheet.text(line, pad, 298 + i * 22, sans(15))).join('')
  }
  return svg({ width, height, sheet, css: art.css, top: true, body: body + art.body, title: `${profile.name}. ${profile.headline.join(' ')}` })
}

function heading(narrow) {
  const sheet = new Sheet()
  const width = narrow ? NARROW : WIDE
  const pad = narrow ? 22 : 36
  const body = rule(width, pad) + sheet.text(performance.heading, pad, narrow ? 40 : 48, bold(narrow ? 20 : 24, -0.02))
  return svg({ width, height: narrow ? 58 : 70, sheet, body, title: performance.heading })
}

// Dither bars as on mkuch.pl: a checker of 2px dots, the earlier value at 43% opacity.
const DITHER = `<pattern id="d" width="4" height="4" patternUnits="userSpaceOnUse"><path fill="${color.signal}" d="M0 0h2v2H0zM2 2h2v2H2z"/></pattern>`

// The two lines beside the label: measured values as bars, or states as words.
function comparison(sheet, item, { x, y, gap, track, labelWidth, numberRight }) {
  let body = ''
  if (item.states) {
    item.states.forEach(([label, text], i) => {
      fit(text, sans(13), numberRight - x - labelWidth)
      body += sheet.text(label, x, y + i * gap + 3.5, mono(10.5)) + sheet.text(text, x + labelWidth, y + i * gap + 4, sans(13, color.ink))
    })
    return { body, css: '' }
  }
  const lengths = item.bars.map(([, value]) => Math.max(2, Math.round(value / item.scale * track)))
  let bars = ''
  item.bars.forEach(([label, , number], i) => {
    const top = y + i * gap - 5
    const last = i === item.bars.length - 1
    body += sheet.text(label, x, y + i * gap + 3.5, mono(10.5)) + sheet.text(number, numberRight, y + i * gap + 3.5, { ...mono(10.5), anchor: 'end' })
    bars += `<rect x="${x + labelWidth}" y="${top}" width="${track}" height="10" fill="${color.line}" opacity=".22"/>`
      + `<rect${last ? ' class="a"' : ''} x="${x + labelWidth}" y="${top}" width="${lengths[i]}" height="10" fill="url(#d)"${last ? '' : ' opacity=".43"'}/>`
  })
  // The second bar starts at the length of the first and moves to its own: the change itself.
  const css = `.a{animation:a 1.2s .9s cubic-bezier(.4,0,.2,1) both}@keyframes a{from{width:${lengths[0]}px}}${REDUCED}{.a{animation:none}}`
  return { body: `${body}<g shape-rendering="crispEdges">${bars}</g>`, css }
}

function result(item, narrow) {
  const sheet = new Sheet()
  const width = narrow ? NARROW : WIDE
  const pad = narrow ? 22 : 36
  // Numbers are monospace, as on mkuch.pl. A value in words uses the text face.
  const value = /\d/.test(item.value)
    ? { font: fonts.monoMedium, size: narrow ? 24 : 26, tracking: -0.055, fill: color.ink }
    : bold(narrow ? 21 : 22, -0.02)
  const unit = mono(narrow ? 13 : 14)
  const unitWidth = item.unit ? measure(item.unit, unit) + 8 : 0
  let body = rule(width, pad)
  let height
  let lines
  fit(item.label, sans(15), narrow ? width - pad * 2 : 290)
  fit(item.value, value, (narrow ? width - pad * 2 : 190) - unitWidth)
  if (narrow) {
    lines = wrap(item.detail, width - pad * 2, sans(13))
    const pair = comparison(sheet, item, { x: pad, y: 92, gap: 18, track: 190, labelWidth: 52, numberRight: width - pad })
    const detailTop = 138
    const sourceY = detailTop + lines.length * 18 + 4
    body += sheet.text(item.label, pad, 32, sans(15, color.ink)) + sheet.text(item.value, pad, 66, value)
      + (item.unit ? sheet.text(item.unit, pad + measure(item.value, value) + 8, 66, unit) : '')
      + pair.body + lines.map((line, i) => sheet.text(line, pad, detailTop + i * 18, sans(13))).join('')
      + sheet.text(item.source, pad, sourceY, sans(13, color.signal))
    height = sourceY + 22
    return svg({ width, height, sheet, css: pair.css, body: DITHER + body, title: item.alt })
  }
  lines = wrap(item.detail, 290, sans(13))
  if (lines.length > 2) throw new Error(`The detail of "${item.id}" needs more than two lines.`)
  const right = width - pad
  const pair = comparison(sheet, item, { x: 346, y: 36, gap: 20, track: 160, labelWidth: 54, numberRight: 600 })
  body += sheet.text(item.label, pad, 40, sans(15, color.ink))
    + lines.map((line, i) => sheet.text(line, pad, 62 + i * 18, sans(13))).join('')
    + pair.body
    + sheet.text(item.value, right - unitWidth, 48, { ...value, anchor: 'end' })
    + (item.unit ? sheet.text(item.unit, right, 48, { ...unit, anchor: 'end' }) : '')
    + sheet.text(item.source, right, 76, { ...sans(13, color.signal), anchor: 'end' })
  return svg({ width, height: 102, sheet, css: pair.css, body: DITHER + body, title: item.alt })
}

function note(narrow) {
  const sheet = new Sheet()
  const width = narrow ? NARROW : WIDE
  const pad = narrow ? 22 : 36
  const lines = wrap(performance.note, width - pad * 2, sans(13))
  const body = rule(width, pad) + lines.map((line, i) => sheet.text(line, pad, 32 + i * 18, sans(13))).join('')
  return svg({ width, height: 32 + (lines.length - 1) * 18 + 24, sheet, bottom: true, body, title: performance.note })
}

// Files and the README block

const assets = new URL('../assets/', import.meta.url)
mkdirSync(assets, { recursive: true })
const report = []
const block = []

// Two rules of GitHub decide the markup of an image:
// - Images in one paragraph stack without a gap only with align="top".
// - GitHub replaces a `media` that names prefers-color-scheme, so the sources select by width
//   only. That is why the panel has its own dark surface in both GitHub themes.
function emit(name, href, alt, draw) {
  for (const narrow of [false, true]) {
    const file = `${name}${narrow ? '-narrow' : ''}.svg`
    const text = draw(narrow)
    writeFileSync(new URL(file, assets), text)
    report.push([file, text.length, gzipSync(text, { level: 9 }).length])
  }
  block.push(`<a href="${href}"><picture><source media="${NARROW_MEDIA}" srcset="assets/${name}-narrow.svg"><img src="assets/${name}.svg" alt="${escape(alt)}" width="100%" align="top"></picture></a>`)
}

const frames = asciiFrames()
emit('hero', profile.href, `${profile.name}, ${profile.role}. ${profile.headline.join(' ')} ${profile.lines.join(' ')} An ASCII figure turns from a tangle into a ribbon, then a cube.`, narrow => hero(frames, narrow))
emit('performance', performance.href, performance.heading, heading)
for (const item of performance.results) emit(`result-${item.id}`, item.href, item.alt, narrow => result(item, narrow))
emit('note', performance.href, performance.note, note)

const START = '<!-- panel: tools/build.mjs writes this block from tools/data.mjs -->'
const END = '<!-- /panel -->'
const readme = new URL('../README.md', import.meta.url)
const before = readFileSync(readme, 'utf8')
const from = before.indexOf(START)
const to = before.indexOf(END)
if (from < 0 || to < from) throw new Error(`README.md needs the lines "${START}" and "${END}".`)
writeFileSync(readme, `${before.slice(0, from)}${START}\n<p align="center">\n${block.join('\n')}\n</p>\n${before.slice(to)}`)

for (const [file, raw, zipped] of report) console.log(`${file.padEnd(30)}${String(raw).padStart(8)} B${String(zipped).padStart(8)} B gzip`)
