export default function Dots({ value, max = 5, color = '#e5ad55', label }: { value: number; max?: number; color?: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label={`${label}: ${value} out of ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className="h-1.5 w-4" style={{ background: i < value ? color : 'rgb(244 239 230 / 0.14)' }} />
      ))}
    </span>
  )
}
