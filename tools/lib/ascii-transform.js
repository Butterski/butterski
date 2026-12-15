// The ASCII renderer of mkuch.pl (src/lib/ascii-transform.js in the portfolio repository).
// One difference: a frame call can set pitch and roll, so build.mjs can close the loop.

export const TRANSFORM_COLS = 68
export const TRANSFORM_ROWS = 36
const RAMP = ' .,:;=+*#%@'
const RAMP_CODES = Uint8Array.from(RAMP, character => character.charCodeAt(0))
const TAU = Math.PI * 2
const steps = 36
// Fields of one sample: ribbon xyz, cube xyz, ribbon normal, cube normal, cube edge flag,
// tangle xyz, tangle normal, reveal threshold.
const STRIDE = 20
const LINE = TRANSFORM_COLS + 1

const noise = seed => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}

// The same samples have tangled, ribbon, and cube positions. Compute all three once,
// on first use, into one flat array; frames only blend, rotate, and shade them.
// The angle terms depend only on face and column, so they are computed once per column.
let samples
function getSamples() {
  if (samples) return samples
  samples = new Float64Array(6 * steps * steps * STRIDE)
  for (let face = 0; face < 6; face++) {
    for (let col = 0; col < steps; col++) {
      const u = col / (steps - 1)
      const a = (u * 2 - 1) * 0.72
      const theta = (face + u) / 6 * TAU
      const c = Math.cos(theta)
      const s = Math.sin(theta)
      const halfC = Math.cos(theta / 2)
      const halfS = Math.sin(theta / 2)
      const across0 = halfC * c
      const across1 = halfC * s
      const across2 = halfS
      const loop0 = (Math.sin(theta * 3 + 0.6) + Math.sin(theta * 7) * 0.32) * 0.73
      const wave0 = Math.cos(theta * 5)
      const loop1 = (Math.cos(theta * 2 + 0.4) + Math.sin(theta * 5) * 0.38) * 0.68
      const wave1 = Math.sin(theta * 3)
      const loop2 = Math.sin(theta * 4 + 0.9) * 0.64 + Math.cos(theta * 9) * 0.18
      for (let row = 0; row < steps; row++) {
        const v = row / (steps - 1)
        const b = (v * 2 - 1) * 0.72
        const w = (v - 0.5) * 0.85
        const radius = 0.92 + w * halfC
        const tangent0 = -radius * s - 0.5 * w * halfS * c
        const tangent1 = radius * c - 0.5 * w * halfS * s
        const tangent2 = 0.5 * w * halfC
        const n0 = tangent1 * across2 - tangent2 * across1
        const n1 = tangent2 * across0 - tangent0 * across2
        const n2 = tangent0 * across1 - tangent1 * across0
        const length = Math.hypot(n0, n1, n2)
        const seed = face * steps * steps + row * steps + col
        const tangled0 = loop0 + w * wave0 * 0.6 + (noise(seed) - 0.5) * 0.28
        const tangled1 = loop1 + w * wave1 * 0.6 + (noise(seed + 37) - 0.5) * 0.28
        const tangled2 = loop2 + w * 0.4 + (noise(seed + 83) - 0.5) * 0.28
        const tangledLength = Math.hypot(tangled0, tangled1, tangled2)
        const bound = Math.min(1, 1.28 / tangledLength)
        const normalLength = tangledLength || 1
        // Samples stay in face, row, column order: the depth test keeps the first point on a tie.
        const o = seed * STRIDE
        // Ribbon position.
        samples[o] = radius * c
        samples[o + 1] = radius * s
        samples[o + 2] = w * halfS
        // Cube position: face 0 to 5 is +x, -x, +y, -y, +z, -z.
        samples[o + 3] = face === 0 ? 0.72 : face === 1 ? -0.72 : face === 5 ? -a : a
        samples[o + 4] = face === 2 ? 0.72 : face === 3 ? -0.72 : face < 2 ? a : b
        samples[o + 5] = face === 4 ? 0.72 : face === 5 ? -0.72 : face === 1 || face === 3 ? -b : b
        samples[o + 6] = n0 / length
        samples[o + 7] = n1 / length
        samples[o + 8] = n2 / length
        samples[o + 9] = face === 0 ? 1 : face === 1 ? -1 : 0
        samples[o + 10] = face === 2 ? 1 : face === 3 ? -1 : 0
        samples[o + 11] = face === 4 ? 1 : face === 5 ? -1 : 0
        samples[o + 12] = Number(row === 0 || col === 0 || row === steps - 1 || col === steps - 1)
        samples[o + 13] = tangled0 * bound
        samples[o + 14] = tangled1 * bound
        samples[o + 15] = tangled2 * bound
        samples[o + 16] = tangled0 / normalLength
        samples[o + 17] = tangled1 / normalLength
        samples[o + 18] = tangled2 / normalLength
        samples[o + 19] = noise(seed + 149)
      }
    }
  }
  return samples
}

function smooth(from, to, value) {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

// Each renderer owns its buffers: a frame allocates only the returned string.
export function createAsciiTransform() {
  const points = getSamples()
  const depth = new Float32Array(TRANSFORM_COLS * TRANSFORM_ROWS)
  // The frame text: rows of character codes separated by line feeds.
  const text = new Uint8Array(TRANSFORM_ROWS * LINE - 1)
  const decoder = new TextDecoder()
  return (time, turn = 0, pitch = 0.55 + Math.sin(time * 0.17) * 0.12, roll = -0.16 + Math.sin(time * 0.13) * 0.12) => {
    const phase = time % 18
    const reset = smooth(13.5, 17, phase)
    const chaos = 1 - smooth(2.5, 5.5, phase) + reset
    const packed = smooth(7.5, 10.5, phase) * (1 - reset)
    const ribbon = Math.max(0, 1 - chaos - packed)
    const yaw = time * 0.34 + turn + 0.3
    const cy = Math.cos(yaw), sy = Math.sin(yaw)
    const cx = Math.cos(pitch), sx = Math.sin(pitch)
    const cz = Math.cos(roll), sz = Math.sin(roll)
    // Combined rotation matrix, shared by positions and their light normals.
    const m00 = cz * cy - sz * sx * sy, m01 = -sz * cx, m02 = cz * sy + sz * sx * cy
    const m10 = sz * cy + cz * sx * sy, m11 = cz * cx, m12 = sz * sy - cz * sx * cy
    const m20 = -cx * sy, m21 = sx, m22 = cx * cy
    // Reveal the surface gradually as the loose strands become ordered.
    const hidden = chaos * 0.82
    const edges = packed > 0.92
    text.fill(32)
    for (let row = 1; row < TRANSFORM_ROWS; row++) text[row * LINE - 1] = 10
    depth.fill(-Infinity)
    for (let o = 0; o < points.length; o += STRIDE) {
      if (points[o + 19] < hidden) continue
      const x = points[o] * ribbon + points[o + 3] * packed + points[o + 13] * chaos
      const y = points[o + 1] * ribbon + points[o + 4] * packed + points[o + 14] * chaos
      const z = points[o + 2] * ribbon + points[o + 5] * packed + points[o + 15] * chaos
      const rx = m00 * x + m01 * y + m02 * z
      const ry = m10 * x + m11 * y + m12 * z
      const rz = m20 * x + m21 * y + m22 * z
      const perspective = 4 / (4.5 - rz)
      const px = Math.round(TRANSFORM_COLS / 2 + rx * perspective * 22.8)
      const py = Math.round(TRANSFORM_ROWS / 2 - ry * perspective * 13)
      if (px < 0 || px >= TRANSFORM_COLS || py < 0 || py >= TRANSFORM_ROWS) continue
      const index = py * TRANSFORM_COLS + px
      if (rz <= depth[index]) continue
      const nx = points[o + 6] * ribbon + points[o + 9] * packed + points[o + 16] * chaos
      const ny = points[o + 7] * ribbon + points[o + 10] * packed + points[o + 17] * chaos
      const nz = points[o + 8] * ribbon + points[o + 11] * packed + points[o + 18] * chaos
      const inverseLength = 1 / (Math.hypot(nx, ny, nz) || 1)
      const light = ((m00 * nx + m01 * ny + m02 * nz) * -0.45
        + (m10 * nx + m11 * ny + m12 * nz) * 0.55
        + (m20 * nx + m21 * ny + m22 * nz) * 0.7) * inverseLength
      const shade = 0.24 + Math.max(0, light) * 0.65 + (rz + 1.5) * 0.035 + (points[o + 19] - 0.5) * chaos * 0.3
      text[index + py] = edges && points[o + 12] ? 64
        : RAMP_CODES[Math.min(RAMP.length - 1, Math.max(1, Math.floor(shade * (RAMP.length - 1))))]
      depth[index] = rz
    }
    return decoder.decode(text)
  }
}

