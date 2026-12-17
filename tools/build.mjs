// Builds the profile panel: the SVG files in ../assets and the image block of ../README.md.
// Run `npm install` once in this folder. Run `npm run build` after a change to data.mjs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { card, profile } from './data.mjs'
import { createForms, CUBE, RIBBON, TANGLE } from './lib/forms.js'
import { fonts, measure, Sheet, wrap } from './lib/type.mjs'

// Colors and type follow DESIGN.md of mkuch.pl.
const color = { ground: '#1a1b26', line: '#343b52', ink: '#e1e6f3', muted: '#a4aec8', signal: '#8fb1fb' }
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

// The figure: three still views of one model in 1-bit ordered dither, the material of mkuch.pl.
// One view dissolves into the next, dot by dot in the order of the dither matrix. Nothing
// moves, so the loop is the same for visitors who ask for reduced motion. The loop runs a few
// times and stops on the last view. Where animation does not run at all, the image shows that
// view from the start.

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
const LEVELS = 16
const GRID = 124 // cells per side of a view before the crop
const VIEWS = [
  // form, yaw, pitch, roll, seconds from the start of its dissolve to the start of the next
  [TANGLE, 0.65, 0.55, -0.1, 5.2],
  [RIBBON, 2.9, 0.6, -0.1, 5.4],
  [CUBE, 0.85, 0.55, -0.14, 7.4],
]
const CYCLE = VIEWS.reduce((sum, view) => sum + view[4], 0)
const DISSOLVE = 2 // seconds for the 16 steps from one view to the next
// At load, the last view is already complete and stays for this many seconds.
const FIRST_HOLD = 3.4
// The animation ends after this many cycles and one more second, with the last view complete.
// After that the browser does no more work for the image.
const RUNS = 5
const STOP = RUNS * CYCLE + 1

// The inline style of an element that shows for a part of each cycle, from `start` seconds on.
// A negative delay puts the element inside its cycle at load: it does not wait in its base style.
// The count of iterations is a fraction, so that every element ends at `stop`.
function loop(start, cycle, stop) {
  const delay = start % cycle - cycle
  return `animation-delay:${+delay.toFixed(3)}s;animation-iteration-count:${+((stop - delay) / cycle).toFixed(4)}`
}

// What an animated image costs, measured in headless Chrome 160 with software rendering: Chrome
// leaves the image alone between two changes of its animations, and each change that it
// presents costs about 25 ms of processor time. So the animations here change in steps, and in
// as few steps as look right.
//
// Chrome stops an image in a page when its next change is seconds away: with only steps of
// visibility, the figure stayed on its first view (measured in Chrome 160 with a hold of 3.4 s;
// a change every 0.5 s did not stop). So each image with an animation has a heartbeat, a
// change every 0.4 s until `stop`:
// - With `x`, a dot of 1px in the color of the ground goes and comes. Chrome presents a frame
//   at each beat. This heartbeat kept the figure and the rows active on GitHub.
// - Without `x`, a custom property changes on an element that draws nothing. Chrome wakes the
//   image and presents no frame: 2 % of a processor core against 6 % with the dot.
// An animation of an attribute (SMIL) also keeps an image active, but Chrome then presents a
// frame at every frame of the screen (measured in Chrome 159: 59 frames a second).
const BEAT = 0.8
function heartbeat(stop, x) {
  const drawn = x !== undefined
  return {
    css: `.h{animation:h ${BEAT}s step-end ${+(stop / BEAT).toFixed(2)}}@keyframes h{50%{${drawn ? 'visibility:hidden' : '--h:1'}}}`,
    body: drawn ? `<rect class="h" x="${x}" y="2" width="1" height="1" fill="${color.ground}"/>` : '<g class="h"/>',
  }
}

// The lit cells of each view, cropped to a common box and centered in it.
function ditherViews() {
  const draw = createForms({ size: GRID, scale: 47, steps: 130 })
  const views = VIEWS.map(([form, yaw, pitch, roll]) => {
    const cells = draw(form, yaw, pitch, roll)
    const box = { left: GRID, right: 0, top: GRID, bottom: 0 }
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        if (!cells[y * GRID + x]) continue
        box.left = Math.min(box.left, x)
        box.right = Math.max(box.right, x + 1)
        box.top = Math.min(box.top, y)
        box.bottom = Math.max(box.bottom, y + 1)
      }
    }
    return { cells, box }
  })
  const width = Math.max(...views.map(({ box }) => box.right - box.left))
  const height = Math.max(...views.map(({ box }) => box.bottom - box.top))
  return {
    width,
    height,
    // One path per view and dither level. A dot is a stroke one cell long and one cell wide.
    paths: views.map(({ cells, box }) => {
      const dx = Math.floor((width - box.right + box.left) / 2) - box.left
      const dy = Math.floor((height - box.bottom + box.top) / 2) - box.top
      const paths = Array(LEVELS).fill('')
      const lastX = Array(LEVELS).fill(0)
      for (let y = box.top; y < box.bottom; y++) {
        const started = Array(LEVELS).fill(false)
        for (let x = box.left; x < box.right; x++) {
          const level = BAYER[(y + dy) & 3][(x + dx) & 3]
          if (cells[y * GRID + x] * LEVELS <= level + 0.5) continue
          paths[level] += started[level] ? `m${x + dx - lastX[level] - 1} 0h1` : `M${x + dx} ${y + dy}.5h1`
          started[level] = true
          lastX[level] = x + dx
        }
      }
      return paths
    }),
  }
}

// Draws the figure with a dot of `cell` px. `place` gets the size and returns the top left corner.
function figure(views, cell, place) {
  const width = views.width * cell
  const height = views.height * cell
  const [x, y] = place(width, height)
  const step = DISSOLVE / LEVELS
  // The first view starts its dissolve when the hold of the last view ends.
  let start = FIRST_HOLD
  let paths = ''
  let css = `.v{animation:${CYCLE}s step-end}`
  views.paths.forEach((levels, i) => {
    // A level of this view goes off at the instant the same level of the next view comes on.
    // The percentage is rounded up: a dot of both views for an instant, never a gap.
    const shown = Math.ceil(VIEWS[i][4] / CYCLE * 1e6) / 1e4
    // Without animation only the last view shows.
    css += `.v${i}{animation-name:v${i}${i < VIEWS.length - 1 ? ';visibility:hidden' : ''}}`
      + `@keyframes v${i}{0%{visibility:visible}${shown}%,to{visibility:hidden}}`
    levels.forEach((d, level) => {
      if (d) paths += `<path class="v v${i}" style="${loop(start + level * step, CYCLE, STOP)}" d="${d}"/>`
    })
    start += VIEWS[i][4]
  })
  return {
    width,
    height,
    css,
    body: `<g transform="translate(${round(x)} ${round(y)}) scale(${+cell.toFixed(4)})" fill="none" stroke="${color.signal}">${paths}</g>`,
  }
}

// A line of the large heading. Its first stem aligns with the smaller text above it.
function display(sheet, text, x, y, size) {
  const bearing = fonts.sansBold.charToGlyph(text[0]).getMetrics().xMin * size / fonts.sansBold.unitsPerEm
  return sheet.text(text, x - bearing + 1, y, bold(size, -0.055))
}

function hero(views, narrow) {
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
    art = figure(views, 236 / views.width, artWidth => [(width - artWidth) / 2, 244])
    height = 244 + art.height + 26
  } else {
    // The figure takes the space at the right of the longest heading line. Its dots are 3px,
    // so they are sharp at the full width of the column.
    const headingRight = pad + Math.max(...profile.headline.map(line => measure(line, bold(76, -0.055))))
    height = 392
    art = figure(views, 3, (artWidth, artHeight) => [width - pad - artWidth, (height - artHeight) / 2])
    if (art.width > width - pad - headingRight - 16) throw new Error('The figure is too wide for the space beside the heading.')
    body = sheet.text(profile.name, pad, 74, bold(16)) + sheet.text(profile.role, pad + measure(profile.name, bold(16)) + 12, 74, sans(15))
      + profile.headline.map((line, i) => display(sheet, line, pad, 172 + i * 76, 76)).join('')
      + profile.lines.map((line, i) => sheet.text(line, pad, 298 + i * 22, sans(15))).join('')
  }
  const beat = heartbeat(STOP, width / 2)
  return svg({ width, height, sheet, css: art.css + beat.css, top: true, body: body + art.body + beat.body, title: `${profile.name}. ${profile.headline.join(' ')}` })
}

// The rows under the hero. A row shows its views one after the other: results and projects.
// At a change, dots in the color of the ground cover the row and the next view comes out of
// them, in the order of the dither matrix. The dots are 2px, as in the bars. Nothing moves,
// so the changes are the same for visitors who ask for reduced motion. The rows change one
// after the other. Without animation a row shows its first view.
const VIEW = 8 // seconds from one change of a row to its next
const FIRST_CHANGE = 1.2 // seconds from load to the first change of the first row
// A row ends half a second into the first of its cycles that starts after this many seconds.
// It shows its first view then, and it is not in a change.
const ROW_TIME = 280
const DOT_STEPS = 6 // a step takes two or three levels of the dither matrix
const DOT_STEP = 0.09 // seconds per step
const DOTS = DOT_STEPS * DOT_STEP // seconds for the dots to cover a row, and as many to leave it
// When a view with bars is out of the dots, its last bar goes from the length of the first to
// its own: the change itself. The bar goes in a few steps.
const BAR_WAIT = 0.2 // seconds from the last dot to the first step
const BAR_MOVE = 0.8 // seconds for the steps
const BAR_STEPS = 8
const percent = (seconds, cycle) => `${+(seconds / cycle * 100).toFixed(4)}%`

// The dots over a box. The height of the box is a multiple of 8px. From `from` seconds in the
// cycle the dots come, one step after the other, and one DOTS later they go in the same order.
// A dot is a dash of a line, so the dots of one step are a few dashed lines.
function dots(x, y, width, height, from, cycle, stop) {
  const steps = Array(DOT_STEPS).fill('')
  BAYER.forEach((levels, row) => levels.forEach((level, column) => {
    const length = width - column * 2
    steps[Math.floor(level * DOT_STEPS / LEVELS)] += `M${x + column * 2} ${y + row * 2 + 1}h${length}${`m${-length} 8h${length}`.repeat(height / 8 - 1)}`
  }))
  return {
    css: `.c{animation:c ${cycle}s step-end;visibility:hidden}@keyframes c{0%{visibility:visible}${percent(DOTS, cycle)},to{visibility:hidden}}`,
    body: `<g fill="none" stroke="${color.ground}" stroke-width="2" stroke-dasharray="2 6">${steps.map((d, step) => `<path class="c" style="${loop(from + step * DOT_STEP, cycle, stop)}" d="${d}"/>`).join('')}</g>`,
  }
}

// Numbers are monospace, as on mkuch.pl. A value in words uses the text face.
const valueStyle = (text, narrow) => /\d/.test(text)
  ? { font: fonts.monoMedium, size: narrow ? 24 : 26, tracking: -0.055, fill: color.ink }
  : bold(narrow ? 21 : 22, -0.02)

// Dither bars as on mkuch.pl: a checker of 2px dots, the earlier value at 43% opacity.
const DITHER = `<pattern id="d" width="4" height="4" patternUnits="userSpaceOnUse"><path fill="${color.signal}" d="M0 0h2v2H0zM2 2h2v2H2z"/></pattern>`

// The two lines beside the label: measured values as bars, or states as words. `move` has the
// class of the last bar and the second of the cycle at which its view starts to come out of
// the dots.
function comparison(sheet, item, { x, y, gap, track, labelWidth, numberRight }, move) {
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
      + `<rect${last ? ` class="${move.name}" style="${loop(move.start, move.cycle, move.stop)}"` : ''} x="${x + labelWidth}" y="${top}" width="${lengths[i]}" height="10" fill="url(#d)"${last ? '' : ' opacity=".43"'}/>`
  })
  // The bar has the length of the first bar while the dots go. For the rest of the cycle it
  // has its own length, so it is right when a browser stops the animation of the image.
  const at = seconds => percent(seconds, move.cycle)
  const css = `.${move.name}{animation:${move.name} ${move.cycle}s steps(${BAR_STEPS},end)}`
    + `@keyframes ${move.name}{0%,${at(DOTS + BAR_WAIT)}{width:${lengths[0]}px}${at(DOTS + BAR_WAIT + BAR_MOVE)},to{width:${lengths.at(-1)}px}}`
    + `${REDUCED}{.${move.name}{animation:none}}`
  return { body: `${body}<g shape-rendering="crispEdges">${bars}</g>`, css }
}

// A result as a view of a row: its label and conditions, the comparison, the value, the source.
function result(sheet, item, narrow, move) {
  const width = narrow ? NARROW : WIDE
  const pad = narrow ? 22 : 36
  const value = valueStyle(item.value, narrow)
  const unit = mono(narrow ? 13 : 14)
  const unitWidth = item.unit ? measure(item.unit, unit) + 8 : 0
  fit(item.label, sans(15), narrow ? width - pad * 2 : 290)
  fit(item.value, value, (narrow ? width - pad * 2 : 190) - unitWidth)
  if (narrow) {
    const lines = wrap(item.detail, width - pad * 2, sans(13))
    const pair = comparison(sheet, item, { x: pad, y: 92, gap: 18, track: 190, labelWidth: 52, numberRight: width - pad }, move)
    const detailTop = 138
    const sourceY = detailTop + lines.length * 18 + 4
    return {
      height: sourceY + 22,
      css: pair.css,
      body: sheet.text(item.label, pad, 32, sans(15, color.ink)) + sheet.text(item.value, pad, 66, value)
        + (item.unit ? sheet.text(item.unit, pad + measure(item.value, value) + 8, 66, unit) : '')
        + pair.body + lines.map((line, i) => sheet.text(line, pad, detailTop + i * 18, sans(13))).join('')
        + sheet.text(item.source, pad, sourceY, sans(13, color.signal)),
    }
  }
  const lines = wrap(item.detail, 290, sans(13))
  if (lines.length > 2) throw new Error(`The detail of "${item.id}" needs more than two lines.`)
  const right = width - pad
  const pair = comparison(sheet, item, { x: 346, y: 36, gap: 20, track: 160, labelWidth: 54, numberRight: 600 }, move)
  return {
    height: 102,
    css: pair.css,
    body: sheet.text(item.label, pad, 40, sans(15, color.ink))
      + lines.map((line, i) => sheet.text(line, pad, 62 + i * 18, sans(13))).join('')
      + pair.body
      + sheet.text(item.value, right - unitWidth, 48, { ...value, anchor: 'end' })
      + (item.unit ? sheet.text(item.unit, right, 48, { ...unit, anchor: 'end' }) : '')
      + sheet.text(item.source, right, 76, { ...sans(13, color.signal), anchor: 'end' }),
  }
}

// A project as a view of a row: the name and what the project does, what goes in and what
// comes out, and one fact with its basis.
function project(sheet, item, narrow) {
  const width = narrow ? NARROW : WIDE
  const pad = narrow ? 22 : 36
  const name = bold(narrow ? 17 : 18, -0.01)
  const value = valueStyle(item.value, narrow)
  const unit = mono(narrow ? 13 : 14)
  const unitWidth = item.unit ? measure(item.unit, unit) + 8 : 0
  const factWidth = narrow ? width - pad * 2 : 190
  fit(item.value, value, factWidth - unitWidth)
  fit(item.basis, sans(13), factWidth)
  fit(item.repo, sans(13), factWidth)
  if (narrow) {
    const lines = wrap(item.does, width - pad * 2, sans(13))
    const flowY = 56 + lines.length * 18 + 6
    const flow = comparison(sheet, item, { x: pad, y: flowY, gap: 18, labelWidth: 34, numberRight: width - pad })
    const valueY = flowY + 64
    return {
      height: valueY + 66,
      css: '',
      body: sheet.text(item.name, pad, 34, name)
        + lines.map((line, i) => sheet.text(line, pad, 56 + i * 18, sans(13))).join('')
        + flow.body
        + sheet.text(item.value, pad, valueY, value)
        + (item.unit ? sheet.text(item.unit, pad + measure(item.value, value) + 8, valueY, unit) : '')
        + sheet.text(item.basis, pad, valueY + 22, sans(13))
        + sheet.text(item.repo, pad, valueY + 44, sans(13, color.signal)),
    }
  }
  const lines = wrap(item.does, 290, sans(13))
  if (lines.length > 2) throw new Error(`The text of "${item.id}" needs more than two lines.`)
  const right = width - pad
  // The three columns share their baselines: 42, 64 and 82. The middle column is that of `result`.
  const flow = comparison(sheet, item, { x: 346, y: 38, gap: 22, labelWidth: 54, numberRight: 600 })
  return {
    height: 106,
    css: '',
    body: sheet.text(item.name, pad, 42, name)
      + lines.map((line, i) => sheet.text(line, pad, 64 + i * 18, sans(13))).join('')
      + flow.body
      + sheet.text(item.value, right - unitWidth, 42, { ...value, anchor: 'end' })
      + (item.unit ? sheet.text(item.unit, right, 42, { ...unit, anchor: 'end' }) : '')
      + sheet.text(item.basis, right, 64, { ...sans(13), anchor: 'end' })
      + sheet.text(item.repo, right, 82, { ...sans(13, color.signal), anchor: 'end' }),
  }
}

// A row of the card: one image that holds every view of the row. The views share the glyphs.
// `first` is the second at which the row changes for the first time.
function row(item, narrow, first) {
  const sheet = new Sheet()
  const width = narrow ? NARROW : WIDE
  const pad = narrow ? 22 : 36
  const cycle = item.views.length * VIEW
  const stop = Math.ceil(ROW_TIME / cycle) * cycle + 0.5
  // A view shows from the step in which the first dots go to the step in which the last dots
  // come. In the step between, the dots cover the row and no view is under them: at some
  // display scales the dots leave seams.
  let css = `.v,.r{animation:v ${cycle}s step-end}.v{visibility:hidden}@keyframes v{0%{visibility:visible}${percent(VIEW - DOT_STEP, cycle)},to{visibility:hidden}}`
  let height = 0
  let body = ''
  item.views.forEach((view, i) => {
    // The second of the cycle at which the view starts to come out of the dots. The first
    // view came out of them before load.
    const start = first + (i ? i - 1 : item.views.length - 1) * VIEW
    const drawn = view.name ? project(sheet, view, narrow) : result(sheet, view, narrow, { name: `b${i}`, start, cycle, stop })
    css += drawn.css
    height = Math.max(height, drawn.height)
    body += `<g class="${i ? 'v' : 'r'}" style="${loop(start, cycle, stop)}">${drawn.body}</g>`
  })
  const cover = dots(pad - 2, 16, width - pad * 2 + 4, Math.ceil((height - 24) / 8) * 8, first - DOTS, VIEW, stop)
  // The hero keeps the heartbeat that draws a dot until this one has run on GitHub.
  const beat = heartbeat(stop)
  return svg({ width, height, sheet, css: css + cover.css + beat.css, body: DITHER + rule(width, pad) + body + cover.body + beat.body, title: item.views.map(view => view.alt).join(' ') })
}

function note(text, narrow) {
  const sheet = new Sheet()
  const width = narrow ? NARROW : WIDE
  const pad = narrow ? 22 : 36
  const lines = wrap(text, width - pad * 2, sans(13))
  const body = rule(width, pad) + lines.map((line, i) => sheet.text(line, pad, 32 + i * 18, sans(13))).join('')
  return svg({ width, height: 32 + (lines.length - 1) * 18 + 24, sheet, bottom: true, body, title: text })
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
  block.push(`<a href="${escape(href)}"><picture><source media="${NARROW_MEDIA}" srcset="assets/${name}-narrow.svg"><img src="assets/${name}.svg" alt="${escape(alt)}" width="100%" align="top"></picture></a>`)
}

const views = ditherViews()
emit('hero', profile.href, `${profile.name}, ${profile.role}. ${profile.headline.join(' ')} ${profile.lines.join(' ')} A dithered figure dissolves from a tangle into a ribbon, then a cube.`, narrow => hero(views, narrow))
// The rows change one after the other. No row is in a change at load or half a second into a
// cycle, when it ends.
const stagger = VIEW / card.rows.length
if (FIRST_CHANGE - DOTS < 0.5 || FIRST_CHANGE + (card.rows.length - 1) * stagger > VIEW - DOTS) throw new Error('The first changes of the rows do not fit in the time of a view.')
card.rows.forEach((item, i) => emit(`row-${item.id}`, item.href, `This row changes. ${item.views.map(view => view.alt).join(' ')}`, narrow => row(item, narrow, FIRST_CHANGE + i * stagger)))
emit('note', profile.href, card.note, narrow => note(card.note, narrow))

const START = '<!-- panel: tools/build.mjs writes this block from tools/data.mjs -->'
const END = '<!-- /panel -->'
const readme = new URL('../README.md', import.meta.url)
const before = readFileSync(readme, 'utf8')
const from = before.indexOf(START)
const to = before.indexOf(END)
if (from < 0 || to < from) throw new Error(`README.md needs the lines "${START}" and "${END}".`)
writeFileSync(readme, `${before.slice(0, from)}${START}\n<p align="center">\n${block.join('\n')}\n</p>\n${before.slice(to)}`)

for (const [file, raw, zipped] of report) console.log(`${file.padEnd(30)}${String(raw).padStart(8)} B${String(zipped).padStart(8)} B gzip`)
