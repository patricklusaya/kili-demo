import * as THREE from 'three'
import { fbm, heightAt, VERTICAL_EXAGGERATION as V } from '../../lib/terrain'
import { place } from '../../data/places'
import { routeLegs, type Route } from '../../data/routes'

/** Convert local km coordinates (x east, y north, h km) to world space. */
export function toWorld(x: number, y: number, h = heightAt(x, y)): THREE.Vector3 {
  return new THREE.Vector3(x, h * V, -y)
}

export const HALF_EXTENT = 85

const C = (hex: string) => new THREE.Color(hex)
const PAL = {
  plains: C('#3f4529'),
  farm: C('#3d5a2a'),
  forest: C('#173f22'),
  forestLight: C('#2b5a30'),
  moor: C('#6b6a3e'),
  heath: C('#4f5a33'),
  alpine: C('#6b5f54'),
  scree: C('#7d7268'),
  rock: C('#463d36'),
  snow: C('#eef1f3'),
  ice: C('#cfe0ea'),
}

function zoneColor(h: number, x: number, y: number, slope: number, out: THREE.Color) {
  const jitter = fbm(x * 0.45 + 7, y * 0.45 - 3, 3) * 0.28
  const hj = h + jitter
  const t = (a: number, b: number) => THREE.MathUtils.smoothstep(hj, a, b)

  out.copy(PAL.plains)
  out.lerp(PAL.farm, t(1.15, 1.45))
  // forest band, with lighter patches
  const patch = fbm(x * 1.3, y * 1.3, 2) * 0.5 + 0.5
  const forest = PAL.forest.clone().lerp(PAL.forestLight, patch * 0.6)
  out.lerp(forest, t(1.65, 1.9))
  const moor = PAL.heath.clone().lerp(PAL.moor, patch)
  out.lerp(moor, t(2.75, 3.0))
  out.lerp(PAL.alpine, t(3.85, 4.15))
  out.lerp(PAL.scree, t(4.75, 5.1))

  // steep slopes show darker rock
  const steep = THREE.MathUtils.smoothstep(slope, 0.18, 0.5)
  out.lerp(PAL.rock, steep * THREE.MathUtils.smoothstep(h, 2.6, 3.4) * 0.85)

  // glaciers & snow: summit cap plus the southern and northern icefields
  const dk = Math.hypot(x, y)
  const n = fbm(x * 1.9 + 21, y * 1.9 - 9, 4)
  let snow = THREE.MathUtils.smoothstep(h + n * 0.22, 5.62, 5.78)
  const southIce = y < -0.3 && dk > 0.6 && dk < 2.4 && h > 5.15 + n * 0.25 ? 1 : 0
  const northIce = y > 0.1 && x < 0.6 && dk > 0.75 && dk < 2.0 && h > 5.35 + n * 0.2 ? 1 : 0
  const craterIce = dk < 0.85 && x < -0.05 && n > -0.05 ? 1 : 0
  snow = Math.max(snow * (1 - steep * 0.5), southIce * 0.95, northIce * 0.9, craterIce * 0.9)
  if (snow > 0) out.lerp(steep > 0.6 ? PAL.ice : PAL.snow, snow)
}

/**
 * Terrain mesh with a non-uniform grid: dense near the mountain, coarse towards the horizon.
 */
export function buildTerrain(segments: number): THREE.BufferGeometry {
  const n = segments
  const count = (n + 1) * (n + 1)
  const pos = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const kmX: number[] = new Array(count)
  const kmY: number[] = new Array(count)
  const warp = (u: number) => Math.sign(u) * Math.pow(Math.abs(u), 1.7) * HALF_EXTENT

  let k = 0
  for (let j = 0; j <= n; j++) {
    const y = warp((j / n) * 2 - 1)
    for (let i = 0; i <= n; i++) {
      const x = warp((i / n) * 2 - 1)
      const h = heightAt(x, y)
      pos[k * 3] = x
      pos[k * 3 + 1] = h * V
      pos[k * 3 + 2] = -y
      kmX[k] = x
      kmY[k] = y
      k++
    }
  }

  const idx: number[] = []
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i
      const b = a + 1
      const c = a + (n + 1)
      const d = c + 1
      // winding so normals point up (world z = -north)
      idx.push(a, b, c, b, d, c)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()

  const normals = geo.getAttribute('normal') as THREE.BufferAttribute
  const col = new THREE.Color()
  for (let v = 0; v < count; v++) {
    const ny = normals.getY(v)
    if (ny < 0) normals.setXYZ(v, -normals.getX(v), -ny, -normals.getZ(v))
    const slope = 1 - Math.abs(normals.getY(v))
    zoneColor(pos[v * 3 + 1] / V, kmX[v], kmY[v], slope, col)
    colors[v * 3] = col.r
    colors[v * 3 + 1] = col.g
    colors[v * 3 + 2] = col.b
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return geo
}

export interface RoutePath {
  points: THREE.Vector3[]
  /** cumulative real-world km at each point */
  km: number[]
  totalKm: number
  /** index of the first point of each itinerary day */
  dayStart: number[]
}

/** Build a draped 3D path for a route, with a km value for every vertex. */
export function buildRoutePath(route: Route, lift = 0.07): RoutePath {
  const legs = routeLegs(route)
  const ctrl = [legs[0].from, ...legs.map((l) => l.to)].map((id) => {
    const p = place(id)
    return new THREE.Vector3(p.x, 0, -p.y)
  })
  const curve = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal', 0.5)
  const segs = ctrl.length - 1

  const points: THREE.Vector3[] = []
  const km: number[] = []
  const dayStart: number[] = []
  let lastDay = 0

  legs.forEach((leg, i) => {
    if (leg.day !== lastDay) {
      dayStart.push(points.length)
      lastDay = leg.day
    }
    const a = ctrl[i]
    const b = ctrl[i + 1]
    const planar = a.distanceTo(b)
    const samples = Math.max(6, Math.round(planar * 9))
    for (let s = 0; s < samples; s++) {
      const t = s / samples
      const p = curve.getPoint((i + t) / segs)
      // gentle meander so trails do not look ruler-straight
      const wig = fbm(p.x * 0.9 + i, p.z * 0.9, 2) * 0.35 * Math.sin(Math.PI * t)
      const dir = b.clone().sub(a).normalize()
      p.x += -dir.z * wig
      p.z += dir.x * wig
      const h = heightAt(p.x, -p.z)
      points.push(new THREE.Vector3(p.x, h * V + lift, p.z))
      km.push(leg.startKm + leg.km * t)
    }
  })
  const last = legs[legs.length - 1]
  const end = place(last.to)
  points.push(toWorld(end.x, end.y).add(new THREE.Vector3(0, lift, 0)))
  km.push(last.startKm + last.km)

  return { points, km, totalKm: km[km.length - 1], dayStart }
}

/** Position along the path for a given distance in km. Returns point and fractional index. */
export function pointAtKm(path: RoutePath, d: number): { point: THREE.Vector3; index: number } {
  const { km, points } = path
  if (d <= 0) return { point: points[0].clone(), index: 0 }
  if (d >= path.totalKm) return { point: points[points.length - 1].clone(), index: points.length - 1 }
  let lo = 0
  let hi = km.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (km[mid] <= d) lo = mid
    else hi = mid
  }
  const t = (d - km[lo]) / Math.max(1e-6, km[hi] - km[lo])
  return { point: points[lo].clone().lerp(points[hi], t), index: lo + t }
}

/** Soft cloud sprite texture generated on a canvas (no external assets). */
export function makeCloudTexture(): THREE.Texture {
  const size = 256
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  for (let i = 0; i < 14; i++) {
    const x = size / 2 + (Math.random() - 0.5) * size * 0.45
    const y = size / 2 + (Math.random() - 0.5) * size * 0.2
    const r = size * (0.16 + Math.random() * 0.18)
    const grad = g.createRadialGradient(x, y, 0, x, y, r)
    grad.addColorStop(0, 'rgba(255,255,255,0.55)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
