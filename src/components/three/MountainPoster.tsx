/** Lightweight SVG silhouette of Kilimanjaro, used for SSR, loading and no-WebGL fallback. */
export default function MountainPoster({ className = '', loading = false }: { className?: string; loading?: boolean }) {
  return (
    <div className={`relative overflow-hidden ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="mp-sky" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#0b1116" />
            <stop offset="0.55" stopColor="#1f2a30" />
            <stop offset="0.8" stopColor="#4b3a2c" />
            <stop offset="1" stopColor="#2a2b2a" />
          </linearGradient>
          <radialGradient id="mp-sun" cx="0.82" cy="0.78" r="0.45">
            <stop offset="0" stopColor="#d98f4a" stopOpacity="0.55" />
            <stop offset="1" stopColor="#d98f4a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="mp-kibo" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#5d554e" />
            <stop offset="0.45" stopColor="#3d3a33" />
            <stop offset="1" stopColor="#1d2a20" />
          </linearGradient>
          <linearGradient id="mp-far" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#2c3230" />
            <stop offset="1" stopColor="#1a201c" />
          </linearGradient>
        </defs>
        <rect width="1600" height="900" fill="url(#mp-sky)" />
        <rect width="1600" height="900" fill="url(#mp-sun)" />
        <path d="M0 720 L220 660 L420 610 L560 520 L640 470 L700 452 L760 440 L800 438 L860 440 L930 455 L1000 485 L1060 500 L1110 470 L1135 440 L1160 455 L1185 430 L1210 470 L1260 520 L1400 600 L1600 650 L1600 900 L0 900 Z" fill="url(#mp-kibo)" />
        <path d="M700 452 L760 440 L800 438 L860 440 L930 455 L905 470 L880 462 L850 476 L820 462 L790 472 L760 460 L735 474 Z" fill="#eef1f3" opacity="0.92" />
        <path d="M0 800 L300 760 L600 790 L900 770 L1200 800 L1600 770 L1600 900 L0 900 Z" fill="url(#mp-far)" />
        <path d="M0 860 L400 835 L800 860 L1200 840 L1600 860 L1600 900 L0 900 Z" fill="#111513" />
      </svg>
      {loading && (
        <div className="absolute bottom-6 right-6 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-snow-100/50">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sun-400" /> Loading 3D terrain
        </div>
      )}
    </div>
  )
}
