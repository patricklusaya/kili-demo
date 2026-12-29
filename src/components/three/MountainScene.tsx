import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { buildRoutePath, buildTerrain, makeCloudTexture, pointAtKm, toWorld, type RoutePath } from './geometry'
import { place } from '../../data/places'
import type { Route } from '../../data/routes'
import { VERTICAL_EXAGGERATION as V } from '../../lib/terrain'

export interface MountainSceneProps {
  routes: Route[]
  activeSlug?: string | null
  /** distance travelled along the active route, in km; null hides the climber */
  progressKm?: number | null
  follow?: boolean
  autoRotate?: boolean
  showCamps?: boolean
  showPeakLabels?: boolean
  intro?: boolean
  onSelectRoute?: (slug: string) => void
  onUserInteract?: () => void
  className?: string
  quality?: 'high' | 'low'
  /** allow wheel / pinch zoom (off in the hero so the page scrolls normally) */
  enableZoom?: boolean
  /** allow drag-to-orbit; when false, touch gestures scroll the page */
  interactive?: boolean
  /** shift the rendered scene horizontally (fraction of width) on wide screens, to make room for text */
  viewOffset?: number
}

function ViewOffset({ fraction }: { fraction: number }) {
  const { camera, size } = useThree() as unknown as { camera: THREE.PerspectiveCamera; size: { width: number; height: number } }
  useEffect(() => {
    if (!fraction) camera.clearViewOffset()
    // wide screens: move the mountain right of the text; narrow screens: lift it above the text
    else if (size.width >= 1024) camera.setViewOffset(size.width, size.height, -size.width * fraction, 0, size.width, size.height)
    else camera.setViewOffset(size.width, size.height, 0, size.height * 0.17, size.width, size.height)
    return () => camera.clearViewOffset()
  }, [camera, size.width, size.height, fraction])
  return null
}

/** OrbitControls sets touch-action: none, which traps page scrolling on phones. */
function TouchPassthrough({ active }: { active: boolean }) {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    if (!active) return
    const el = gl.domElement
    const id = window.setTimeout(() => (el.style.touchAction = 'pan-y'), 50)
    return () => window.clearTimeout(id)
  }, [gl, active])
  return null
}

const FOG = new THREE.Color('#77706a')
const SUN_DIR = new THREE.Vector3(0.85, 0.5, 0.5).normalize()

function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: { value: new THREE.Color('#0b1116') },
          mid: { value: new THREE.Color('#1f2a30') },
          horizon: { value: FOG.clone().convertLinearToSRGB() },
          glow: { value: new THREE.Color('#d98f4a') },
          sun: { value: SUN_DIR.clone() },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 top; uniform vec3 mid; uniform vec3 horizon; uniform vec3 glow; uniform vec3 sun;
          varying vec3 vDir;
          void main() {
            float h = vDir.y;
            vec3 col = mix(mid, top, smoothstep(0.05, 0.75, h));
            float s = max(dot(normalize(vDir), sun), 0.0);
            float band = smoothstep(0.4, 0.0, h);
            col += glow * (pow(s, 6.0) * 0.5 + pow(s, 64.0) * 0.6) * (0.3 + band);
            col += glow * band * 0.12;
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            // three mixes fog in after colour-space conversion, so blend to the raw fog colour here too
            gl_FragColor.rgb = mix(horizon, gl_FragColor.rgb, smoothstep(-0.12, 0.1, h));
          }`,
      }),
    [],
  )
  return (
    <mesh material={mat} renderOrder={-1}>
      <sphereGeometry args={[400, 32, 16]} />
    </mesh>
  )
}

function Terrain({ segments }: { segments: number }) {
  const geo = useMemo(() => buildTerrain(segments), [segments])
  useEffect(() => () => geo.dispose(), [geo])
  return (
    <mesh geometry={geo} receiveShadow castShadow>
      <meshStandardMaterial vertexColors roughness={0.96} metalness={0} />
    </mesh>
  )
}

function Clouds({ count }: { count: number }) {
  const tex = useMemo(() => makeCloudTexture(), [])
  const group = useRef<THREE.Group>(null)
  const sprites = useRef<(THREE.Sprite | null)[]>([])
  const clouds = useMemo(() => {
    const rnd = (a: number, b: number) => a + Math.random() * (b - a)
    return Array.from({ length: count }, () => {
      const a = Math.random() * Math.PI * 2
      const r = rnd(18, 40)
      return {
        pos: new THREE.Vector3(Math.cos(a) * r, rnd(1.9, 2.7) * V, Math.sin(a) * r),
        scale: rnd(6, 12),
        opacity: rnd(0.1, 0.24),
      }
    })
  }, [count])
  const wp = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera }, dt) => {
    if (group.current) group.current.rotation.y += dt * 0.006
    // fade clouds that drift close to the camera so they never smear the view
    sprites.current.forEach((s, i) => {
      if (!s) return
      s.getWorldPosition(wp)
      const d = wp.distanceTo(camera.position)
      ;(s.material as THREE.SpriteMaterial).opacity = clouds[i].opacity * THREE.MathUtils.smoothstep(d, 10, 24)
    })
  })
  return (
    <group ref={group}>
      {clouds.map((c, i) => (
        <sprite key={i} ref={(el) => (sprites.current[i] = el)} position={c.pos} scale={[c.scale, c.scale * 0.42, 1]}>
          <spriteMaterial map={tex} transparent opacity={c.opacity} depthWrite={false} color="#e9e4dc" />
        </sprite>
      ))}
    </group>
  )
}

function RouteLine({
  route,
  path,
  state,
  onSelect,
}: {
  route: Route
  path: RoutePath
  state: 'active' | 'dim' | 'normal'
  onSelect?: (slug: string) => void
}) {
  const flow = useRef<any>(null)
  useFrame((_, dt) => {
    if (flow.current?.material) flow.current.material.dashOffset -= dt * 0.9
  })
  const width = state === 'active' ? 3.2 : 1.8
  const opacity = state === 'dim' ? 0.28 : state === 'active' ? 1 : 0.75
  return (
    <group>
      <Line
        points={path.points}
        color={route.color}
        lineWidth={width}
        transparent
        opacity={opacity}
        onClick={(e) => {
          e.stopPropagation()
          onSelect?.(route.slug)
        }}
        onPointerOver={() => onSelect && (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      />
      {state === 'active' && (
        <Line
          ref={flow}
          points={path.points}
          color="#fff7e6"
          lineWidth={1.6}
          dashed
          dashSize={0.35}
          gapSize={1.1}
          transparent
          opacity={0.9}
        />
      )}
    </group>
  )
}

function Climber({ path, progressKm, color }: { path: RoutePath; progressKm: number; color: string }) {
  const traveled = useRef<any>(null)
  const marker = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    const { point, index } = pointAtKm(path, progressKm)
    if (marker.current) marker.current.position.copy(point)
    if (traveled.current?.geometry) traveled.current.geometry.instanceCount = Math.max(1, Math.floor(index))
    if (ring.current) {
      const s = 1 + ((clock.elapsedTime * 0.8) % 1) * 2.2
      ring.current.scale.setScalar(s)
      ;(ring.current.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - ((clock.elapsedTime * 0.8) % 1))
    }
  })
  return (
    <>
      <Line ref={traveled} points={path.points} color="#fff3d6" lineWidth={4.5} transparent opacity={0.95} />
      <group ref={marker}>
        <mesh position={[0, 0.25, 0]}>
          <sphereGeometry args={[0.16, 20, 20]} />
          <meshBasicMaterial color="#fff6e0" />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 1.3, 6]} />
          <meshBasicMaterial color={color} transparent opacity={0.8} />
        </mesh>
        <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[0.22, 0.3, 40]} />
          <meshBasicMaterial color={color} transparent depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        <pointLight color="#ffd9a0" intensity={4} distance={4} />
      </group>
    </>
  )
}

function CampMarkers({ route }: { route: Route }) {
  const ids = useMemo(() => {
    const s = new Set<string>()
    route.itinerary.forEach((d) => d.path.forEach((id) => s.add(id)))
    return [...s]
  }, [route])
  return (
    <>
      {ids.map((id) => {
        const p = place(id)
        const w = toWorld(p.x, p.y).add(new THREE.Vector3(0, 0.12, 0))
        const major = p.kind === 'summit' || p.kind === 'gate'
        return (
          <group key={id} position={w}>
            <mesh>
              <sphereGeometry args={[major ? 0.13 : 0.09, 12, 12]} />
              <meshBasicMaterial color={p.kind === 'summit' ? '#e5ad55' : '#f4efe6'} />
            </mesh>
          </group>
        )
      })}
    </>
  )
}

export interface SceneLabel {
  id: string
  world: THREE.Vector3
  title: string
  sub: string
  kind: 'peak' | 'camp' | 'summit'
}

function sceneLabels(route: Route | null, showCamps: boolean, showPeaks: boolean): SceneLabel[] {
  const out: SceneLabel[] = []
  if (showPeaks) {
    for (const [id, title, sub, lift] of [
      ['uhuru', 'Kibo \u00b7 Uhuru Peak', '5,895 m', 1.6],
      ['mawenzi', 'Mawenzi', '5,149 m', 1.2],
      ['shira1', 'Shira Plateau', '3,800 m', 1.0],
    ] as const) {
      const p = place(id)
      out.push({ id: 'peak-' + id, world: toWorld(p.x, p.y).add(new THREE.Vector3(0, lift, 0)), title, sub, kind: 'peak' })
    }
  }
  if (route && showCamps) {
    const seen = new Set<string>()
    route.itinerary.forEach((d) => d.path.forEach((id) => seen.add(id)))
    for (const id of seen) {
      const p = place(id)
      out.push({
        id: 'camp-' + id,
        world: toWorld(p.x, p.y).add(new THREE.Vector3(0, 0.35, 0)),
        title: p.name,
        sub: `${p.alt.toLocaleString('en-US')} m`,
        kind: p.kind === 'summit' ? 'summit' : 'camp',
      })
    }
  }
  return out
}

/** Projects label anchors to screen space every frame and moves the DOM labels. */
function LabelProjector({ labels, els }: { labels: SceneLabel[]; els: React.RefObject<Map<string, HTMLDivElement>> }) {
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, size }) => {
    const map = els.current
    if (!map) return
    for (const l of labels) {
      const el = map.get(l.id)
      if (!el) continue
      v.copy(l.world).project(camera)
      const dist = camera.position.distanceTo(l.world)
      if (v.z > 1 || Math.abs(v.x) > 1.2 || Math.abs(v.y) > 1.2) {
        el.style.opacity = '0'
        continue
      }
      const x = ((v.x + 1) / 2) * size.width
      const y = ((1 - v.y) / 2) * size.height
      const scale = THREE.MathUtils.clamp(34 / dist, 0.7, 1.15)
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%) scale(${scale.toFixed(3)})`
      el.style.opacity = l.kind === 'camp' ? String(THREE.MathUtils.clamp(1.6 - dist / 40, 0.25, 1)) : '1'
      el.style.zIndex = String(1000 - Math.round(dist))
    }
  })
  return null
}

function LabelLayer({ labels, els }: { labels: SceneLabel[]; els: React.RefObject<Map<string, HTMLDivElement>> }) {
  return (
    <div className="pointer-events-none absolute inset-0 isolate z-0 overflow-hidden" aria-hidden="true">
      {labels.map((l) => (
        <div
          key={l.id}
          ref={(el) => {
            if (el) els.current?.set(l.id, el)
            else els.current?.delete(l.id)
          }}
          className="absolute left-0 top-0 origin-bottom opacity-0 transition-opacity duration-300"
          style={{ willChange: 'transform' }}
        >
          {l.kind === 'peak' ? (
            <div className="flex flex-col items-center whitespace-nowrap text-center">
              <span className="font-display text-[15px] text-snow-50 [text-shadow:0_1px_8px_rgba(0,0,0,.85)]">{l.title}</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-sun-300 [text-shadow:0_1px_6px_rgba(0,0,0,.85)]">{l.sub}</span>
              <span className="mt-1 h-6 w-px bg-snow-100/50" />
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className={`whitespace-nowrap border-l-2 bg-ink-950/75 px-2 py-1 text-[11px] leading-tight text-snow-50 backdrop-blur-sm ${l.kind === 'summit' ? 'border-sun-400' : 'border-snow-100/60'}`}>
                <div className="font-semibold">{l.title}</div>
                <div className="text-snow-100/60">{l.sub}</div>
              </div>
              <span className="h-3 w-px bg-snow-100/50" />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function CameraRig({
  intro,
  focus,
  follow,
  followTarget,
  onUserInteract,
}: {
  intro: boolean
  focus: THREE.Vector3 | null
  follow: boolean
  followTarget: React.RefObject<THREE.Vector3 | null>
  onUserInteract?: () => void
}) {
  const { camera, controls, size } = useThree() as unknown as {
    camera: THREE.PerspectiveCamera
    controls: OrbitControlsImpl | null
    size: { width: number; height: number }
  }
  // portrait screens have a narrow horizontal field of view: pull the camera back
  const fit = 1 / Math.sqrt(Math.min(1, (size.width / size.height) * 1.3))
  const introT = useRef(intro ? 0 : 1)
  const desiredAz = useRef<number | null>(null)
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const sph = useMemo(() => new THREE.Spherical(), [])

  useEffect(() => {
    if (!controls) return
    const onStart = () => {
      desiredAz.current = null
      introT.current = 1
      onUserInteract?.()
    }
    controls.addEventListener('start', onStart)
    return () => controls.removeEventListener('start', onStart)
  }, [controls, onUserInteract])

  // swing the camera to face the side of the mountain where the focused route lies
  useEffect(() => {
    if (focus) desiredAz.current = Math.atan2(focus.x, focus.z)
  }, [focus])

  useFrame((_, dt) => {
    if (!controls) return
    const target = controls.target

    if (introT.current < 1) {
      introT.current = Math.min(1, introT.current + dt / 3.2)
      const e = 1 - Math.pow(1 - introT.current, 3)
      sph.set(THREE.MathUtils.lerp(66, Math.min(64, 46 * fit), e), THREE.MathUtils.lerp(0.55, 1.1, e), THREE.MathUtils.lerp(-1.2, -0.62, e))
      camera.position.setFromSpherical(sph).add(target)
      camera.lookAt(target)
      return
    }

    if (follow && followTarget.current) {
      const hp = followTarget.current
      target.lerp(hp, 1 - Math.pow(0.02, dt))
      const out = tmp.set(hp.x, 0, hp.z)
      if (out.lengthSq() < 1) out.set(0, 0, 1)
      out.normalize()
      const desired = hp.clone().add(out.multiplyScalar(13)).add(new THREE.Vector3(0, 7, 0))
      camera.position.lerp(desired, 1 - Math.pow(0.08, dt))
      controls.update()
      return
    }

    if (desiredAz.current !== null) {
      tmp.copy(camera.position).sub(target)
      sph.setFromVector3(tmp)
      let diff = desiredAz.current - sph.theta
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      if (Math.abs(diff) < 0.01) desiredAz.current = null
      sph.theta += diff * (1 - Math.pow(0.15, dt))
      camera.position.setFromSpherical(sph).add(target)
      controls.update()
    }
  })
  return null
}

function SceneContents(
  props: MountainSceneProps & { segments: number; clouds: number; labels: SceneLabel[]; labelEls: React.RefObject<Map<string, HTMLDivElement>> },
) {
  const { routes, activeSlug, progressKm, follow, onSelectRoute, showCamps, intro, onUserInteract } = props
  const paths = useMemo(() => new Map(routes.map((r) => [r.slug, buildRoutePath(r)])), [routes])
  const active = routes.find((r) => r.slug === activeSlug) ?? null
  const activePath = active ? paths.get(active.slug)! : null

  const followTarget = useRef<THREE.Vector3 | null>(null)
  useFrame(() => {
    if (activePath && progressKm != null) followTarget.current = pointAtKm(activePath, progressKm).point
  })

  const focus = useMemo(() => {
    if (!activePath || follow) return null
    const c = new THREE.Vector3()
    activePath.points.forEach((p) => c.add(p))
    c.divideScalar(activePath.points.length)
    c.y = 0
    return c.lengthSq() < 4 ? null : c
  }, [activePath, follow])

  const sunPos = useMemo(() => SUN_DIR.clone().multiplyScalar(60), [])

  return (
    <>
      <fog attach="fog" args={[FOG, 34, 96]} />
      <Sky />
      <hemisphereLight args={['#c3d0dc', '#4a3c2c', 0.95]} />
      <ambientLight intensity={0.18} />
      <directionalLight
        position={sunPos}
        intensity={2.6}
        color="#ffd2a1"
        castShadow={props.quality !== 'low'}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-camera-far={140}
        shadow-bias={-0.0006}
      />
      <directionalLight position={[-40, 25, -30]} intensity={0.35} color="#8fa5c0" />

      <Terrain segments={props.segments} />
      <Clouds count={props.clouds} />

      {routes.map((r) => (
        <RouteLine
          key={r.slug}
          route={r}
          path={paths.get(r.slug)!}
          state={!activeSlug ? 'normal' : r.slug === activeSlug ? 'active' : 'dim'}
          onSelect={onSelectRoute}
        />
      ))}

      {active && activePath && progressKm != null && <Climber path={activePath} progressKm={progressKm} color={active.color} />}
      {active && showCamps && <CampMarkers route={active} />}
      <LabelProjector labels={props.labels} els={props.labelEls} />

      <OrbitControls
        makeDefault
        enabled={props.interactive !== false}
        enableZoom={props.enableZoom !== false}
        target={[0, 5.4, 0]}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={9}
        maxDistance={68}
        maxPolarAngle={1.38}
        minPolarAngle={0.2}
        autoRotate={props.autoRotate && !follow}
        autoRotateSpeed={0.35}
        rotateSpeed={0.55}
        zoomSpeed={0.7}
      />
      <TouchPassthrough active={props.interactive === false} />
      <ViewOffset fraction={props.viewOffset ?? 0} />
      <CameraRig intro={!!intro} focus={focus} follow={!!follow} followTarget={followTarget} onUserInteract={onUserInteract} />
    </>
  )
}

export default function MountainScene(props: MountainSceneProps) {
  const [low] = useState(() => props.quality === 'low' || (typeof window !== 'undefined' && window.innerWidth < 768))
  const segments = low ? 220 : 340
  const active = props.routes.find((r) => r.slug === props.activeSlug) ?? null
  const labels = useMemo(() => sceneLabels(active, !!props.showCamps, !!props.showPeakLabels), [active, props.showCamps, props.showPeakLabels])
  const labelEls = useRef(new Map<string, HTMLDivElement>())
  return (
    <div className={props.className}>
      <Canvas
        className="!absolute inset-0"
        shadows={!low}
        dpr={[1, low ? 1.5 : 1.8]}
        camera={{ position: [-30, 28, 32], fov: 38, near: 0.1, far: 900 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
        }}
      >
        <SceneContents {...props} quality={low ? 'low' : 'high'} segments={segments} clouds={low ? 16 : 30} labels={labels} labelEls={labelEls} />
      </Canvas>
      <LabelLayer labels={labels} els={labelEls} />
    </div>
  )
}
