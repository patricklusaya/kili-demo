import { PLACES } from '../data/places'

/**
 * Procedural, deterministic model of the Kilimanjaro massif.
 * Units: kilometres (x east, y north), height in km above sea level.
 * Used by the 3D scene and the server-rendered SVG topographic map.
 */

// ---------- deterministic value noise ----------
function hash(ix: number, iy: number): number {
  let h = (ix * 374761393 + iy * 668265263) | 0
  h = (h ^ (h >>> 13)) * 1274126177
  h = h ^ (h >>> 16)
  return ((h >>> 0) % 100000) / 100000
}

function smooth(t: number) {
  return t * t * (3 - 2 * t)
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = smooth(x - ix)
  const fy = smooth(y - iy)
  const a = hash(ix, iy)
  const b = hash(ix + 1, iy)
  const c = hash(ix, iy + 1)
  const d = hash(ix + 1, iy + 1)
  return (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * 2 - 1
}

export function fbm(x: number, y: number, octaves = 5): number {
  let amp = 0.5
  let freq = 1
  let sum = 0
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise(x * freq, y * freq)
    freq *= 2.03
    amp *= 0.5
  }
  return sum
}

function ridged(x: number, y: number, octaves = 4): number {
  let amp = 0.5
  let freq = 1
  let sum = 0
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(valueNoise(x * freq, y * freq))
    sum += amp * n * n
    freq *= 2.1
    amp *= 0.5
  }
  return sum
}

function lerpTable(table: [number, number][], d: number): number {
  if (d <= table[0][0]) return table[0][1]
  for (let i = 1; i < table.length; i++) {
    if (d <= table[i][0]) {
      const [d0, h0] = table[i - 1]
      const [d1, h1] = table[i]
      const t = smooth((d - d0) / (d1 - d0))
      return h0 + (h1 - h0) * t
    }
  }
  return table[table.length - 1][1]
}

// distance from the massif's long axis (Shira plateau to Mawenzi)
function axisDistance(x: number, y: number): number {
  const ax = -8
  const bx = 11
  const ay = -1
  const cx = Math.max(ax, Math.min(bx, x))
  return Math.hypot(x - cx, (y - ay) * 1.05)
}

const MASSIF: [number, number][] = [
  [0, 3.9],
  [4, 3.72],
  [8, 3.05],
  [12, 2.35],
  [16, 1.8],
  [20, 1.38],
  [26, 0.95],
  [34, 0.8],
]

const KIBO: [number, number][] = [
  [0, 1.95],
  [1.0, 2.0],
  [2, 1.5],
  [3, 1.08],
  [4, 0.78],
  [5, 0.58],
  [7, 0.4],
  [9, 0.22],
  [12, 0.06],
  [15, 0],
]

function baseHeight(x: number, y: number): number {
  const dAxis = axisDistance(x, y)
  let h = lerpTable(MASSIF, dAxis)

  // Kibo cone with Reusch crater
  const dk = Math.hypot(x, y)
  h += lerpTable(KIBO, dk)
  if (dk < 0.95) {
    const t = 1 - (dk / 0.95) ** 2
    h -= 0.2 * t
    // small inner ash cone
    h += 0.09 * Math.exp(-((dk / 0.28) ** 2))
  }

  // Mawenzi: jagged secondary summit to the east
  const mx = x - 11.5
  const my = y + 1.0
  const dm = Math.hypot(mx, my * 1.25)
  const mEnv = Math.exp(-((dm / 2.1) ** 2))
  h += mEnv * (0.85 + 0.75 * ridged(x * 0.9 + 3.1, y * 0.9 - 7.2))

  // Shira plateau: flatten the western shoulder slightly and add the eroded rim
  const sx = x + 10.5
  const sy = y + 0.5
  const ds = Math.hypot(sx, sy * 1.3)
  const plateau = Math.exp(-((ds / 6.5) ** 4))
  h = h * (1 - plateau * 0.35) + 3.78 * plateau * 0.35
  const rim = Math.exp(-(((ds - 5.2) / 0.7) ** 2)) * (y < 1 ? 1 : 0.4)
  h += rim * 0.12 * (0.6 + ridged(x * 0.6, y * 0.6))

  // radial erosion gullies (barrancos) below the summit cone
  const angle = Math.atan2(y, x)
  const gullyMask = smooth(Math.min(1, Math.max(0, (dk - 2.5) / 5))) * smooth(Math.min(1, Math.max(0, (22 - dk) / 8)))
  const warp = fbm(x * 0.12 + 11, y * 0.12 - 4, 3) * 2.4
  const g = Math.sin(angle * 23 + warp + dk * 0.15)
  h -= gullyMask * 0.055 * Math.pow(Math.max(0, g), 3)

  // general surface detail
  h += fbm(x * 0.35 + 50, y * 0.35 + 50, 5) * 0.07 * (0.4 + Math.min(1, h / 3))

  return h
}

// ---------- calibration: nudge the surface so named places sit at their real altitude ----------
interface Bump {
  x: number
  y: number
  amp: number
  s2: number
}

let BUMPS: Bump[] | null = null

function bumps(): Bump[] {
  if (BUMPS) return BUMPS
  const pts = Object.values(PLACES).filter((p) => p.id !== 'mawenzi')
  const list: Bump[] = pts.map((p) => {
    const rim = Math.hypot(p.x, p.y) < 1.5
    const s = rim ? 0.45 : 1.15
    return { x: p.x, y: p.y, amp: 0, s2: s * s }
  })
  const sumAt = (x: number, y: number) => {
    let c = 0
    for (const b of list) c += b.amp * Math.exp(-((x - b.x) ** 2 + (y - b.y) ** 2) / b.s2)
    return c
  }
  for (let iter = 0; iter < 6; iter++) {
    const residuals = pts.map((p) => p.alt / 1000 - (baseHeight(p.x, p.y) + sumAt(p.x, p.y)))
    residuals.forEach((r, i) => (list[i].amp += r * 0.8))
  }
  BUMPS = list
  return list
}

/** Height in km at (x, y). */
export function heightAt(x: number, y: number): number {
  let h = baseHeight(x, y)
  for (const b of bumps()) {
    const d2 = (x - b.x) ** 2 + (y - b.y) ** 2
    if (d2 < b.s2 * 9) h += b.amp * Math.exp(-d2 / b.s2)
  }
  return h
}

export const TERRAIN_SIZE = 60 // km square
export const VERTICAL_EXAGGERATION = 2.0

// ---------- contour lines via marching squares (for SVG topo map) ----------
export interface ContourSet {
  level: number
  path: string
}

/**
 * Generate contour paths for the SVG map.
 * project maps world km to SVG coordinates.
 */
export function contours(
  levels: number[],
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  res: number,
  project: (x: number, y: number) => [number, number],
): ContourSet[] {
  const nx = res
  const ny = Math.round((res * (bounds.maxY - bounds.minY)) / (bounds.maxX - bounds.minX))
  const dx = (bounds.maxX - bounds.minX) / nx
  const dy = (bounds.maxY - bounds.minY) / ny
  const grid: number[] = new Array((nx + 1) * (ny + 1))
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      grid[j * (nx + 1) + i] = heightAt(bounds.minX + i * dx, bounds.minY + j * dy) * 1000
    }
  }
  const v = (i: number, j: number) => grid[j * (nx + 1) + i]
  const fmt = (n: number) => Math.round(n * 10) / 10

  return levels.map((level) => {
    let d = ''
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const a = v(i, j)
        const b = v(i + 1, j)
        const c = v(i + 1, j + 1)
        const e = v(i, j + 1)
        const idx = (a > level ? 1 : 0) | (b > level ? 2 : 0) | (c > level ? 4 : 0) | (e > level ? 8 : 0)
        if (idx === 0 || idx === 15) continue
        const x0 = bounds.minX + i * dx
        const y0 = bounds.minY + j * dy
        const interp = (p: number, q: number) => (level - p) / (q - p)
        const top = (): [number, number] => [x0 + dx * interp(a, b), y0]
        const right = (): [number, number] => [x0 + dx, y0 + dy * interp(b, c)]
        const bottom = (): [number, number] => [x0 + dx * interp(e, c), y0 + dy]
        const left = (): [number, number] => [x0, y0 + dy * interp(a, e)]
        const segs: [[number, number], [number, number]][] = []
        switch (idx) {
          case 1: case 14: segs.push([left(), top()]); break
          case 2: case 13: segs.push([top(), right()]); break
          case 3: case 12: segs.push([left(), right()]); break
          case 4: case 11: segs.push([right(), bottom()]); break
          case 5: segs.push([left(), top()], [right(), bottom()]); break
          case 6: case 9: segs.push([top(), bottom()]); break
          case 7: case 8: segs.push([left(), bottom()]); break
          case 10: segs.push([top(), right()], [left(), bottom()]); break
        }
        for (const [p, q] of segs) {
          const [px, py] = project(p[0], p[1])
          const [qx, qy] = project(q[0], q[1])
          d += `M${fmt(px)} ${fmt(py)}L${fmt(qx)} ${fmt(qy)}`
        }
      }
    }
    return { level, path: d }
  })
}
