// Text as glyph outlines of IBM Plex, the typeface of mkuch.pl.
// GitHub shows README images without web fonts. Outlines give the same result on every system.
// IBM Plex: Copyright 2017 IBM Corp., SIL Open Font License 1.1.
import { readFileSync } from 'node:fs'
import opentype from 'opentype.js'

function load(pkg, name) {
  const bytes = readFileSync(new URL(`../node_modules/@ibm/${pkg}/fonts/complete/woff/${name}.woff`, import.meta.url))
  return opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))
}

export const fonts = {
  sans: load('plex-sans', 'IBMPlexSans-Regular'),
  sansBold: load('plex-sans', 'IBMPlexSans-SemiBold'),
  mono: load('plex-mono', 'IBMPlexMono-Regular'),
  monoMedium: load('plex-mono', 'IBMPlexMono-Medium'),
}

// Glyph positions of one line, in font units. `tracking` is in em.
function layout(text, font, tracking) {
  const step = tracking * font.unitsPerEm
  const glyphs = []
  let x = 0
  let previous
  for (const character of text) {
    const glyph = font.charToGlyph(character)
    if (glyph.index === 0) throw new Error(`The font has no glyph for "${character}" in "${text}".`)
    if (previous) x += font.getKerningValue(previous, glyph) + step
    glyphs.push([glyph, x])
    x += glyph.advanceWidth
    previous = glyph
  }
  return { glyphs, width: x }
}

export function measure(text, { font, size, tracking = 0 }) {
  return layout(text, font, tracking).width * size / font.unitsPerEm
}

// Greedy line break at spaces.
export function wrap(text, width, style) {
  const lines = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && measure(next, style) > width) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

function outline(glyph) {
  let d = ''
  for (const c of glyph.path.commands) {
    if (c.type === 'Z') d += 'Z'
    else if (c.type === 'Q') d += `Q${Math.round(c.x1)} ${Math.round(c.y1)} ${Math.round(c.x)} ${Math.round(c.y)}`
    else if (c.type === 'C') d += `C${Math.round(c.x1)} ${Math.round(c.y1)} ${Math.round(c.x2)} ${Math.round(c.y2)} ${Math.round(c.x)} ${Math.round(c.y)}`
    else d += `${c.type}${Math.round(c.x)} ${Math.round(c.y)}`
  }
  return d
}

const round = value => Math.round(value * 100) / 100

// One sheet per SVG file: each glyph outline is written once and reused.
export class Sheet {
  #ids = new Map()
  #defs = []

  #id(font, glyph) {
    let ids = this.#ids.get(font)
    if (!ids) this.#ids.set(font, ids = new Map())
    let id = ids.get(glyph.index)
    if (!id) {
      id = `g${this.#defs.length.toString(36)}`
      ids.set(glyph.index, id)
      this.#defs.push(`<path id="${id}" d="${outline(glyph)}"/>`)
    }
    return id
  }

  // `x` is the left edge, or the right edge with anchor "end". `y` is the baseline.
  text(text, x, y, { font, size, fill, tracking = 0, anchor = 'start' }) {
    const { glyphs, width } = layout(text, font, tracking)
    const scale = size / font.unitsPerEm
    const left = anchor === 'end' ? x - width * scale : x
    let uses = ''
    for (const [glyph, offset] of glyphs) {
      if (glyph.path.commands.length) uses += `<use href="#${this.#id(font, glyph)}"${offset ? ` x="${Math.round(offset)}"` : ''}/>`
    }
    return `<g transform="translate(${round(left)} ${round(y)}) scale(${+scale.toFixed(5)} ${-scale.toFixed(5)})" fill="${fill}">${uses}</g>`
  }

  get defs() {
    return `<defs>${this.#defs.join('')}</defs>`
  }
}

// A font file with only the given characters, as base64. The ASCII frames stay real text
// (they are too large as outlines), so they carry this font and fall back to a system face
// with the same advance.
export function subsetFont(font, characters, familyName) {
  const glyphs = [new opentype.Glyph({ name: '.notdef', unicode: 0, advanceWidth: font.charToGlyph(' ').advanceWidth, path: new opentype.Path() })]
  for (const character of characters) {
    const glyph = font.charToGlyph(character)
    glyphs.push(new opentype.Glyph({ name: glyph.name, unicode: character.codePointAt(0), advanceWidth: glyph.advanceWidth, path: glyph.path }))
  }
  // The license asks for its notice in the font and for a name without "Plex".
  const subset = new opentype.Font({
    familyName,
    styleName: 'Regular',
    unitsPerEm: font.unitsPerEm,
    ascender: font.ascender,
    descender: font.descender,
    copyright: 'Glyphs from IBM Plex Mono, Copyright 2017 IBM Corp.',
    license: 'SIL Open Font License 1.1',
    licenseURL: 'https://openfontlicense.org',
    glyphs,
  })
  // opentype.js writes the current time into the font. A fixed time gives the same file each build.
  const RealDate = globalThis.Date
  globalThis.Date = class extends RealDate {
    constructor() {
      super(0)
    }
  }
  try {
    return Buffer.from(subset.toArrayBuffer()).toString('base64')
  } finally {
    globalThis.Date = RealDate
  }
}
