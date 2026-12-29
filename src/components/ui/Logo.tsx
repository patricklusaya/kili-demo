export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <svg width="30" height="22" viewBox="0 0 30 22" aria-hidden="true">
        <path d="M1 21 L9 11 L12 13 L16.5 4 L21 9 L29 21 Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M14.4 8.2 L16.5 4 L18.8 6.6" fill="none" stroke="#e5ad55" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      <span className="leading-none">
        <span className="block font-display text-[17px] font-medium tracking-tight">Kilimanjaro</span>
        <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.32em] text-snow-100/55">Explorer</span>
      </span>
    </span>
  )
}
