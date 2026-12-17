// Builds the profile panel: the SVG files in ../assets and the image block of ../README.md.
// Run `npm install` once in this folder. Run `npm run build` after a change to data.mjs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { performance, profile, projects } from './data.mjs'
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

// The images of a card stack without a gap and form one surface. Only its outer corners are round.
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

// Chrome stops the repaint of an image in a page when its next change is seconds away: with
// only steps of visibility, the figure stayed on its first view (measured in Chrome 160 with a
// hold of 3.4 s; a change every 0.5 s did not stop). This animation of an element that is
// not drawn keeps the image active for `seconds`.
const keepAlive = seconds => `<defs><rect width="1" height="1"><animate attributeName="x" from="0" to="1" dur="1s" repeatCount="${seconds}"/></rect></defs>`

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
    body: `${keepAlive(STOP)}<g transform="translate(${round(x)} ${round(y)}) scale(${+cell.toFixed(4)})" fill="none" stroke="${color.signal}">${paths}</g>`,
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
  return svg({ width, height, sheet, css: art.css, top: true, body: body + art.body, title: `${profile.name}. ${profile.headline.join(' ')}` })
}

// A heading below other images starts with a rule. A heading at the top of a card has more
// space above it, as much as at its sides.
function heading(text, narrow, top = false) {
  const sheet = new Sheet()
  const width = narrow ? NARROW : WIDE
  const pad = narrow ? 22 : 36
  const drop = top ? (narrow ? 4 : 8) : 0
  const body = (top ? '' : rule(width, pad)) + sheet.text(text, pad, (narrow ? 40 : 48) + drop, bold(narrow ? 20 : 24, -0.02))
  return svg({ width, height: (narrow ? 58 : 70) + drop, sheet, top, body, title: text })
}

// Numbers are monospace, as on mkuch.pl. A value in words uses the text face.
const valueStyle = (text, narrow) => /\d/.test(text)
  ? { font: fonts.monoMedium, size: narrow ? 24 : 26, tracking: -0.055, fill: color.ink }
  : bold(narrow ? 21 : 22, -0.02)

// Text dissolves under dots in the color of the ground: 2px, as in the bars. The dots come and
// go one dither level in each step. Nothing moves, so these loops are the same for visitors
// who ask for reduced motion.
const DOT_STEP = 0.035 // seconds per dither level
const DOTS = LEVELS * DOT_STEP // seconds for the dots to cover a text, and as many to leave it
const percent = (seconds, cycle) => `${+(seconds / cycle * 100).toFixed(4)}%`

// The dots over a box that holds a text. The height of the box is a multiple of 8px. A span is
// the pair of seconds in the cycle at which the dots start to come and start to go. A dot is a
// dash of a line, so the dots of one dither level are a few dashed lines. Without animation no
// dot shows.
function dots(name, x, y, width, height, spans, cycle, stop) {
  const first = spans[0][0]
  let paths = ''
  BAYER.forEach((levels, row) => levels.forEach((level, column) => {
    const length = width - column * 2
    paths += `<path class="${name}" style="${loop(first + level * DOT_STEP, cycle, stop)}" d="M${x + column * 2} ${y + row * 2 + 1}h${length}${`m${-length} 8h${length}`.repeat(height / 8 - 1)}"/>`
  }))
  return {
    css: `.${name}{animation:${name} ${cycle}s step-end;visibility:hidden}`
      + `@keyframes ${name}{${spans.map(span => percent(span[0] - first, cycle)).join()}{visibility:visible}${spans.map(span => percent(span[1] - first, cycle)).join()},to{visibility:hidden}}`,
    body: `<g fill="none" stroke="${color.ground}" stroke-width="2" stroke-dasharray="2 6">${paths}</g>`,
  }
}

// The style rules of a text that shows for `seconds` of each cycle; `loop` gives the text its
// start. `rest` tells whether the text shows without animation.
const shows = (name, seconds, cycle, rest) => `.${name}{animation:${name} ${cycle}s step-end${rest ? '' : ';visibility:hidden'}}`
  + `@keyframes ${name}{0%{visibility:visible}${percent(seconds, cycle)},to{visibility:hidden}}`

// Dither bars as on mkuch.pl: a checker of 2px dots, the earlier value at 43% opacity.
const DITHER = `<pattern id="d" width="4" height="4" patternUnits="userSpaceOnUse"><path fill="${color.signal}" d="M0 0h2v2H0zM2 2h2v2H2z"/></pattern>`

// The rows of results take turns in the cycle of the figure, from the top row down. At the
// start of its turn the value of a row goes under the dots and the last bar goes back to the
// length of the first. Then the bar moves to its own length (the change itself) and the value
// comes back. In a row of states the last state goes and comes back in place of the bar.
// Between its turns, and without animation, a row shows its result.
const TURN_FIRST = 1.5 // seconds from the start of a cycle to the first turn
const TURN = 2.5 // seconds from the start of one turn to the start of the next
const TURN_BACK = 0.5 // seconds for the bar to go back
const TURN_WAIT = 0.2 // seconds at the length of the first bar
const TURN_MOVE = 1.4 // seconds for the bar to move to its own length
const TURN_VALUE = 1.75 // seconds from the start of a turn until the dots start to leave the value

// A part of a result row that goes under the dots at the start of the turn. The dots start to
// leave it `seconds` later. Under all the dots the part does not show: at some display scales
// the dots leave seams.
function replay(name, part, x, y, width, height, turn, seconds) {
  const cover = dots(`${name}d`, x, y, width, height, [[turn, turn + seconds]], CYCLE, STOP)
  return {
    css: cover.css + shows(name, CYCLE - seconds + DOTS - DOT_STEP, CYCLE, true),
    body: `<g class="${name}" style="${loop(turn + seconds, CYCLE, STOP)}">${part}</g>${cover.body}`,
  }
}

// The two lines beside the label: measured values as bars, or states as words. `turn` is the
// second of the cycle at which the turn of the row starts.
function comparison(sheet, item, turn, { x, y, gap, track, labelWidth, numberRight }) {
  let body = ''
  if (item.states) {
    const style = sans(13, color.ink)
    let css = ''
    item.states.forEach(([label, text], i) => {
      fit(text, style, numberRight - x - labelWidth)
      const baseline = y + i * gap + 4
      let state = sheet.text(text, x + labelWidth, baseline, style)
      if (i === item.states.length - 1) {
        const last = replay('s', state, x + labelWidth - 2, baseline - 12, Math.ceil(measure(text, style) / 2) * 2 + 4, 16, turn, TURN_BACK + TURN_WAIT)
        state = last.body
        css = last.css
      }
      body += sheet.text(label, x, baseline - 0.5, mono(10.5)) + state
    })
    return { body, css }
  }
  const lengths = item.bars.map(([, value]) => Math.max(2, Math.round(value / item.scale * track)))
  let bars = ''
  item.bars.forEach(([label, , number], i) => {
    const top = y + i * gap - 5
    const last = i === item.bars.length - 1
    body += sheet.text(label, x, y + i * gap + 3.5, mono(10.5)) + sheet.text(number, numberRight, y + i * gap + 3.5, { ...mono(10.5), anchor: 'end' })
    bars += `<rect x="${x + labelWidth}" y="${top}" width="${track}" height="10" fill="${color.line}" opacity=".22"/>`
      + `<rect${last ? ` class="a" style="${loop(turn, CYCLE, STOP)}"` : ''} x="${x + labelWidth}" y="${top}" width="${lengths[i]}" height="10" fill="url(#d)"${last ? '' : ' opacity=".43"'}/>`
  })
  // Between the turns the last bar has its own length, so it is right when a browser stops the
  // animation of the image.
  const at = seconds => percent(seconds, CYCLE)
  const css = `.a{animation:a ${CYCLE}s cubic-bezier(.5,0,.2,1)}`
    + `@keyframes a{0%,${at(TURN_BACK + TURN_WAIT + TURN_MOVE)},to{width:${lengths.at(-1)}px}${at(TURN_BACK)},${at(TURN_BACK + TURN_WAIT)}{width:${lengths[0]}px}}`
    + `${REDUCED}{.a{animation:none}}`
  return { body: `${body}<g shape-rendering="crispEdges">${bars}</g>`, css }
}

function result(item, narrow, turn) {
  const sheet = new Sheet()
  const width = narrow ? NARROW : WIDE
  const pad = narrow ? 22 : 36
  const value = valueStyle(item.value, narrow)
  const unit = mono(narrow ? 13 : 14)
  const unitWidth = item.unit ? measure(item.unit, unit) + 8 : 0
  const valueWidth = measure(item.value, value)
  let body = keepAlive(STOP) + rule(width, pad)
  let height
  let lines
  fit(item.label, sans(15), narrow ? width - pad * 2 : 290)
  fit(item.value, value, (narrow ? width - pad * 2 : 190) - unitWidth)
  // The value with its unit, from the left edge `x` on the baseline `y`.
  const amount = (x, y) => {
    const left = Math.floor(x / 2) * 2 - 2
    return replay('n', sheet.text(item.value, x, y, value) + (item.unit ? sheet.text(item.unit, x + valueWidth + 8, y, unit) : ''),
      left, y - 24, Math.ceil((x + valueWidth + unitWidth - left) / 2) * 2 + 2, 32, turn, TURN_VALUE)
  }
  if (narrow) {
    lines = wrap(item.detail, width - pad * 2, sans(13))
    const pair = comparison(sheet, item, turn, { x: pad, y: 92, gap: 18, track: 190, labelWidth: 52, numberRight: width - pad })
    const number = amount(pad, 66)
    const detailTop = 138
    const sourceY = detailTop + lines.length * 18 + 4
    body += sheet.text(item.label, pad, 32, sans(15, color.ink)) + number.body
      + pair.body + lines.map((line, i) => sheet.text(line, pad, detailTop + i * 18, sans(13))).join('')
      + sheet.text(item.source, pad, sourceY, sans(13, color.signal))
    height = sourceY + 22
    return svg({ width, height, sheet, css: pair.css + number.css, body: DITHER + body, title: item.alt })
  }
  lines = wrap(item.detail, 290, sans(13))
  if (lines.length > 2) throw new Error(`The detail of "${item.id}" needs more than two lines.`)
  const right = width - pad
  const pair = comparison(sheet, item, turn, { x: 346, y: 36, gap: 20, track: 160, labelWidth: 54, numberRight: 600 })
  const number = amount(right - valueWidth - unitWidth, 48)
  body += sheet.text(item.label, pad, 40, sans(15, color.ink))
    + lines.map((line, i) => sheet.text(line, pad, 62 + i * 18, sans(13))).join('')
    + pair.body
    + number.body
    + sheet.text(item.source, right, 76, { ...sans(13, color.signal), anchor: 'end' })
  return svg({ width, height: 102, sheet, css: pair.css + number.css, body: DITHER + body, title: item.alt })
}

// The `out` line of a project row shows one output after the other, then the whole list again.
// A line goes under the dots and the next one comes out of them. The rows take turns. Without
// animation a row shows its whole list.
const OUT_VIEW = 1.7 // seconds from the change to one output to the change to the next
const OUT_GAP = 0.5 // seconds between the end of one row and the start of the next
const OUT_HOLD = 3 // seconds at the start of a cycle with every list complete
// The animation ends after this many cycles and one more second, with every list complete.
const OUT_RUNS = 4

// The second of the cycle at which each project row starts, and the length of the cycle.
function turns(items) {
  let cycle = OUT_HOLD
  const starts = items.map(item => {
    const start = cycle
    cycle += DOTS * 2 + item.outputs.length * OUT_VIEW + OUT_GAP
    return round(start)
  })
  return { starts, cycle: round(cycle) }
}

// The `in` and `out` lines of a project row. `y` is the baseline of the first line.
function conversion(sheet, item, { start, cycle }, { x, y, gap, labelWidth, right }) {
  const style = sans(13, color.ink)
  const left = x + labelWidth
  const list = item.outputs.join(', ')
  fit(item.input, style, right - left)
  fit(list, style, right - left)
  const stop = round(OUT_RUNS * cycle + 1)
  const count = item.outputs.length
  // The dots start to come at each change of the text and start to go one dissolve later.
  const cover = dots('c', left - 2, y + gap - 12, Math.ceil(measure(list, style) / 2) * 2 + 4, 16,
    Array.from({ length: count + 1 }, (_, i) => [start + i * OUT_VIEW, start + i * OUT_VIEW + DOTS]), cycle, stop)
  // A text shows from the step in which the first dot goes to the step in which the last dot
  // comes. In the step between, the dots cover the line and no text is under them: at some
  // display scales the dots leave seams.
  const view = (name, text, i) => `<g class="${name}" style="${loop(start + DOTS + i * OUT_VIEW, cycle, stop)}">${sheet.text(text, left, y + gap, style)}</g>`
  return {
    css: cover.css + shows('o', OUT_VIEW - DOT_STEP, cycle, false) + shows('l', cycle - count * OUT_VIEW - DOT_STEP, cycle, true),
    body: keepAlive(stop) + sheet.text('in', x, y - 0.5, mono(10.5)) + sheet.text(item.input, left, y, style)
      + sheet.text('out', x, y + gap - 0.5, mono(10.5))
      + item.outputs.map((text, i) => view('o', text, i)).join('') + view('l', list, count) + cover.body,
  }
}

// A project row: the name and what the project does, what goes in and what comes out, and one
// fact with its basis. `turn` is the start of the row in the cycle of the outputs.
function project(item, narrow, turn) {
  const sheet = new Sheet()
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
  let body = rule(width, pad)
  if (narrow) {
    const lines = wrap(item.does, width - pad * 2, sans(13))
    const flowY = 66 + lines.length * 18
    const flow = conversion(sheet, item, turn, { x: pad, y: flowY, gap: 18, labelWidth: 34, right: width - pad })
    const valueY = flowY + 60
    body += sheet.text(item.name, pad, 34, name)
      + lines.map((line, i) => sheet.text(line, pad, 56 + i * 18, sans(13))).join('')
      + flow.body
      + sheet.text(item.value, pad, valueY, value)
      + (item.unit ? sheet.text(item.unit, pad + measure(item.value, value) + 8, valueY, unit) : '')
      + sheet.text(item.basis, pad, valueY + 22, sans(13))
      + sheet.text(item.repo, pad, valueY + 44, sans(13, color.signal))
    return svg({ width, height: valueY + 66, sheet, css: flow.css, body, title: item.alt })
  }
  const lines = wrap(item.does, 290, sans(13))
  if (lines.length > 2) throw new Error(`The text of "${item.id}" needs more than two lines.`)
  const right = width - pad
  // The three columns share their baselines: 42, 64 and 82. The middle column is that of `result`.
  const flow = conversion(sheet, item, turn, { x: 346, y: 42, gap: 22, labelWidth: 54, right: 600 })
  body += sheet.text(item.name, pad, 42, name)
    + lines.map((line, i) => sheet.text(line, pad, 64 + i * 18, sans(13))).join('')
    + flow.body
    + sheet.text(item.value, right - unitWidth, 42, { ...value, anchor: 'end' })
    + (item.unit ? sheet.text(item.unit, right, 42, { ...unit, anchor: 'end' }) : '')
    + sheet.text(item.basis, right, 64, { ...sans(13), anchor: 'end' })
    + sheet.text(item.repo, right, 82, { ...sans(13, color.signal), anchor: 'end' })
  return svg({ width, height: 106, sheet, css: flow.css, body, title: item.alt })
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
// One list of images per card. Each card is a paragraph of the README, so GitHub leaves a gap
// between two cards.
const cards = [[]]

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
  cards.at(-1).push(`<a href="${href}"><picture><source media="${NARROW_MEDIA}" srcset="assets/${name}-narrow.svg"><img src="assets/${name}.svg" alt="${escape(alt)}" width="100%" align="top"></picture></a>`)
}

const views = ditherViews()
emit('hero', profile.href, `${profile.name}, ${profile.role}. ${profile.headline.join(' ')} ${profile.lines.join(' ')} A dithered figure dissolves from a tangle into a ribbon, then a cube.`, narrow => hero(views, narrow))
emit('performance', performance.href, performance.heading, narrow => heading(performance.heading, narrow))
if (TURN_FIRST + performance.results.length * TURN > CYCLE) throw new Error('The turns of the results do not fit in the cycle of the figure.')
performance.results.forEach((item, i) => emit(`result-${item.id}`, item.href, item.alt, narrow => result(item, narrow, TURN_FIRST + i * TURN)))
emit('note', performance.href, performance.note, narrow => note(performance.note, narrow))

cards.push([])
emit('projects', projects.href, projects.heading, narrow => heading(projects.heading, narrow, true))
const { starts, cycle } = turns(projects.items)
projects.items.forEach((item, i) => emit(`project-${item.id}`, `https://github.com/${item.repo}`, item.alt, narrow => project(item, narrow, { start: starts[i], cycle })))
emit('projects-note', projects.href, projects.note, narrow => note(projects.note, narrow))

const START = '<!-- panel: tools/build.mjs writes this block from tools/data.mjs -->'
const END = '<!-- /panel -->'
const readme = new URL('../README.md', import.meta.url)
const before = readFileSync(readme, 'utf8')
const from = before.indexOf(START)
const to = before.indexOf(END)
if (from < 0 || to < from) throw new Error(`README.md needs the lines "${START}" and "${END}".`)
writeFileSync(readme, `${before.slice(0, from)}${START}\n${cards.map(card => `<p align="center">\n${card.join('\n')}\n</p>\n`).join('')}${before.slice(to)}`)

for (const [file, raw, zipped] of report) console.log(`${file.padEnd(30)}${String(raw).padStart(8)} B${String(zipped).padStart(8)} B gzip`)
