// The three forms of the figure on mkuch.pl: a tangle, a ribbon and a cube.
// Positions, normals and light follow src/lib/ascii-transform.js of the portfolio repository.
// Three differences: the samples are denser, a view is a square grid of brightness values and
// not characters, and the faces of the complete cube have flat tones.

const TAU = Math.PI * 2
// Fields of one sample: ribbon xyz, cube xyz, ribbon normal, cube normal, cube edge flag,
// tangle xyz, tangle normal, reveal threshold.
const STRIDE = 20

const noise = seed => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}

// The same samples have tangle, ribbon and cube positions. `steps` samples per side of each
// of the six surface patches.
function sampleForms(steps) {
  const samples = new Float64Array(6 * steps * steps * STRIDE)
  // A cube edge is a band of this many samples, so its width does not depend on the density.
  const edge = Math.max(1, Math.round(steps / 36))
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
        const o = seed * STRIDE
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
        samples[o + 12] = Number(row < edge || col < edge || row >= steps - edge || col >= steps - edge)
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

// The weights of one form. A view can also mix them.
export const TANGLE = { tangle: 1, ribbon: 0, cube: 0 }
export const RIBBON = { tangle: 0, ribbon: 1, cube: 0 }
export const CUBE = { tangle: 0, ribbon: 0, cube: 1 }

// Face 0 to 5 of the cube is +x, -x, +y, -y, +z, -z.
const FACE_NORMALS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
// The visible faces of the complete cube, from the darkest to the lightest. In a 4 by 4 dither
// each of these tones is one even pattern; the middle one is the checker of the bars.
const FACE_TONES = [0.25, 0.5, 0.875]

// Returns a function that draws one view into a grid of `size` by `size` cells.
// A cell is 0 where the figure is absent, else a brightness from 0.1 to 1.
// `scale` is the number of cells for one unit of the model.
export function createForms({ size, scale, steps }) {
  const points = sampleForms(steps)
  const depth = new Float32Array(size * size)
  return ({ tangle, ribbon, cube }, yaw, pitch, roll) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw)
    const cx = Math.cos(pitch), sx = Math.sin(pitch)
    const cz = Math.cos(roll), sz = Math.sin(roll)
    // Combined rotation matrix, shared by positions and their light normals.
    const m00 = cz * cy - sz * sx * sy, m01 = -sz * cx, m02 = cz * sy + sz * sx * cy
    const m10 = sz * cy + cz * sx * sy, m11 = cz * cx, m12 = sz * sy - cz * sx * cy
    const m20 = -cx * sy, m21 = sx, m22 = cx * cy
    // The tangle shows only a part of the samples, as loose strands.
    const hidden = tangle * 0.92
    const edges = cube > 0.92
    const light = (nx, ny, nz) => (m00 * nx + m01 * ny + m02 * nz) * -0.45
      + (m10 * nx + m11 * ny + m12 * nz) * 0.55
      + (m20 * nx + m21 * ny + m22 * nz) * 0.7
    let tones
    if (cube === 1) {
      const visible = FACE_NORMALS.map((normal, face) => ({ face, normal }))
        .filter(({ normal: [nx, ny, nz] }) => m20 * nx + m21 * ny + m22 * nz > 0)
        .sort((a, b) => light(...a.normal) - light(...b.normal))
      tones = new Float32Array(6)
      visible.forEach(({ face }, i) => { tones[face] = FACE_TONES[FACE_TONES.length - visible.length + i] })
    }
    const faceSpan = points.length / 6
    const view = new Float32Array(size * size)
    depth.fill(-Infinity)
    for (let o = 0; o < points.length; o += STRIDE) {
      if (points[o + 19] < hidden) continue
      const x = points[o] * ribbon + points[o + 3] * cube + points[o + 13] * tangle
      const y = points[o + 1] * ribbon + points[o + 4] * cube + points[o + 14] * tangle
      const z = points[o + 2] * ribbon + points[o + 5] * cube + points[o + 15] * tangle
      const rx = m00 * x + m01 * y + m02 * z
      const ry = m10 * x + m11 * y + m12 * z
      const rz = m20 * x + m21 * y + m22 * z
      const perspective = 4 / (4.5 - rz)
      const px = Math.round(size / 2 + rx * perspective * scale)
      const py = Math.round(size / 2 - ry * perspective * scale)
      if (px < 0 || px >= size || py < 0 || py >= size) continue
      const index = py * size + px
      if (rz <= depth[index]) continue
      const nx = points[o + 6] * ribbon + points[o + 9] * cube + points[o + 16] * tangle
      const ny = points[o + 7] * ribbon + points[o + 10] * cube + points[o + 17] * tangle
      const nz = points[o + 8] * ribbon + points[o + 11] * cube + points[o + 18] * tangle
      const inverseLength = 1 / (Math.hypot(nx, ny, nz) || 1)
      const shade = 0.24 + Math.max(0, light(nx, ny, nz) * inverseLength) * 0.65 + (rz + 1.5) * 0.035 + (points[o + 19] - 0.5) * tangle * 0.3
      view[index] = edges && points[o + 12] ? 1 : tones ? tones[Math.floor(o / faceSpan)] : Math.min(1, Math.max(0.1, shade))
      depth[index] = rz
    }
    return view
  }
}
