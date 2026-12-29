import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import ClientOnly, { supportsWebGL } from '../ui/ClientOnly'
import MountainPoster from './MountainPoster'
import type { MountainSceneProps } from './MountainScene'

const MountainScene = lazy(() => import('./MountainScene'))

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/**
 * Interactive 3D mountain. Server-rendered as an SVG poster; the Three.js chunk
 * loads only in the browser, only when the element is near the viewport, and only with WebGL.
 */
export default function Mountain3D({ className = '', ...props }: MountainSceneProps & { className?: string }) {
  const poster = <MountainPoster className="absolute inset-0" />
  return (
    <div className={/\b(absolute|fixed|relative)\b/.test(className) ? className : `relative ${className}`}>
      <ClientOnly fallback={poster}>
        <LazyScene poster={poster} {...props} />
      </ClientOnly>
    </div>
  )
}

function LazyScene({ poster, ...props }: MountainSceneProps & { poster: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [webgl] = useState(() => supportsWebGL())

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className="absolute inset-0">
      {!webgl ? (
        poster
      ) : visible ? (
        <SceneBoundary fallback={poster}>
          <Suspense fallback={<MountainPoster className="absolute inset-0" loading />}>
            <MountainScene {...props} className="!absolute inset-0" />
          </Suspense>
        </SceneBoundary>
      ) : (
        poster
      )}
    </div>
  )
}
