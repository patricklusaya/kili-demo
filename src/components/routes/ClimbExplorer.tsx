import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Crosshair, Pause, Play, RotateCcw, Wind } from 'lucide-react'
import Mountain3D from '../three/Mountain3D'
import ElevationProfile, { altitudeAtKm } from '../viz/ElevationProfile'
import { place, zoneFor } from '../../data/places'
import { routeLegs, type Route } from '../../data/routes'

/** Share of sea-level oxygen pressure at a given altitude (standard atmosphere). */
export function oxygenShare(alt: number) {
  return Math.pow(1 - 2.25577e-5 * alt, 5.25588)
}

export default function ClimbExplorer({ route, jumpTo }: { route: Route; jumpTo?: { day: number; nonce: number } | null }) {
  const legs = useMemo(() => routeLegs(route), [route])
  const totalKm = legs[legs.length - 1].startKm + legs[legs.length - 1].km
  const dayStarts = useMemo(() => route.itinerary.map((d) => legs.find((l) => l.day === d.day)!.startKm), [legs, route])

  const [km, setKm] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [follow, setFollow] = useState(true)
  const kmRef = useRef(0)
  kmRef.current = km
  const routesArr = useMemo(() => [route], [route])
  const stopFollow = useCallback(() => setFollow(false), [])

  // playback loop: the whole climb takes about 55 seconds
  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    const speed = totalKm / 55
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const next = kmRef.current + dt * speed
      if (next >= totalKm) {
        setKm(totalKm)
        setPlaying(false)
        return
      }
      setKm(next)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, totalKm])

  const goToDay = useCallback(
    (day: number) => {
      setKm(dayStarts[day - 1] + 0.001)
      setFollow(true)
      setPlaying(true)
    },
    [dayStarts],
  )

  useEffect(() => {
    if (jumpTo) goToDay(jumpTo.day)
  }, [jumpTo, goToDay])

  const leg = legs.find((l) => km < l.startKm + l.km) ?? legs[legs.length - 1]
  const day = route.itinerary[leg.day - 1]
  const alt = altitudeAtKm(route, km)
  const zone = zoneFor(alt)
  const t = (km - leg.startKm) / leg.km
  const where = t < 0.08 ? `At ${place(leg.from).name}` : t > 0.92 ? `Arriving at ${place(leg.to).name}` : `${place(leg.from).name} to ${place(leg.to).name}`
  const o2 = Math.round(oxygenShare(alt) * 100)

  return (
    <div>
      <div className="relative h-[72vh] min-h-[520px] overflow-hidden border border-snow-100/10 bg-ink-950">
        <Mountain3D
          className="absolute inset-0"
          routes={routesArr}
          activeSlug={route.slug}
          progressKm={km}
          follow={follow}
          showCamps
          onUserInteract={stopFollow}
        />

        {/* status card */}
        <div className="pointer-events-none absolute left-3 top-3 w-[min(22rem,calc(100%-1.5rem))] sm:left-5 sm:top-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={day.day}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="border border-snow-100/10 bg-ink-950/80 p-4 backdrop-blur-md sm:p-5"
            >
              <p className="eyebrow">
                Day {day.day} of {route.itinerary.length}
              </p>
              <h3 className="mt-1.5 text-xl leading-tight text-snow-50">{day.title}</h3>
              <p className="mt-1 text-xs text-snow-100/55">{where}</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-px grid grid-cols-3 border border-t-0 border-snow-100/10 bg-ink-950/80 backdrop-blur-md">
            <div className="p-3">
              <div className="text-[10px] uppercase tracking-wider text-snow-100/45">Altitude</div>
              <div className="mt-0.5 font-display text-lg tabular-nums text-snow-50">{Math.round(alt).toLocaleString('en-US')} m</div>
            </div>
            <div className="border-l border-snow-100/10 p-3">
              <div className="text-[10px] uppercase tracking-wider text-snow-100/45">Oxygen</div>
              <div className="mt-0.5 flex items-center gap-1 font-display text-lg tabular-nums text-snow-50">
                <Wind size={13} className="text-snow-100/40" />
                {o2}%
              </div>
            </div>
            <div className="border-l border-snow-100/10 p-3">
              <div className="text-[10px] uppercase tracking-wider text-snow-100/45">Zone</div>
              <div className="mt-1 flex items-center gap-1.5 text-[12px] leading-tight text-snow-50">
                <span className="h-2 w-2 shrink-0" style={{ background: zone.color }} />
                {zone.short}
              </div>
            </div>
          </div>
        </div>

        {/* controls */}
        <div className="absolute inset-x-3 bottom-3 border border-snow-100/10 bg-ink-950/80 p-3 backdrop-blur-md sm:inset-x-5 sm:bottom-5 sm:p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (km >= totalKm - 0.01) setKm(0)
                setFollow(true)
                setPlaying((p) => !p)
              }}
              className="flex h-11 w-11 shrink-0 items-center justify-center bg-sun-400 text-ink-950 transition-colors hover:bg-sun-300"
              aria-label={playing ? 'Pause the climb' : 'Play the climb'}
            >
              {playing ? <Pause size={18} /> : <Play size={18} className="translate-x-px" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false)
                setKm(0)
                setFollow(true)
              }}
              className="flex h-11 w-11 shrink-0 items-center justify-center border border-snow-100/15 text-snow-100/75 hover:text-snow-50"
              aria-label="Restart"
            >
              <RotateCcw size={16} />
            </button>
            <div className="min-w-0 flex-1">
              <input
                type="range"
                className="k-range w-full"
                min={0}
                max={totalKm}
                step={0.05}
                value={km}
                onChange={(e) => {
                  setPlaying(false)
                  setFollow(true)
                  setKm(Number(e.target.value))
                }}
                aria-label="Position along the route"
                aria-valuetext={`Day ${day.day}, ${Math.round(alt)} metres`}
              />
              {/* day markers placed where each day starts along the route */}
              <div className="relative mt-1 hidden h-4 sm:block">
                {route.itinerary.map((d, i) => (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => goToDay(d.day)}
                    style={{ left: `${(dayStarts[i] / totalKm) * 100}%` }}
                    className={`absolute top-0 border-l pl-1 text-[11px] leading-none tabular-nums transition-colors ${
                      d.day === day.day ? 'border-sun-400 text-sun-300' : 'border-snow-100/20 text-snow-100/45 hover:text-snow-100'
                    }`}
                  >
                    {dayStarts[i + 1] !== undefined && (dayStarts[i + 1] - dayStarts[i]) / totalKm < 0.06 ? d.day : `Day ${d.day}`}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFollow((f) => !f)}
              aria-pressed={follow}
              className={`hidden h-11 shrink-0 items-center gap-2 border px-3 text-xs sm:flex ${follow ? 'border-sun-400/60 text-sun-300' : 'border-snow-100/15 text-snow-100/60'}`}
            >
              <Crosshair size={14} /> Follow
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 border border-snow-100/10 bg-ink-850 p-4 sm:p-6">
        <ElevationProfile
          route={route}
          progressKm={km}
          onScrub={(v) => {
            setPlaying(false)
            setFollow(true)
            setKm(v)
          }}
        />
      </div>
    </div>
  )
}
