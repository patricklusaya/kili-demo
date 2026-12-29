import type { ReactNode } from 'react'
import Reveal from './Reveal'

export default function SectionHeading({
  eyebrow,
  title,
  children,
  align = 'left',
  dark = true,
}: {
  eyebrow: string
  title: ReactNode
  children?: ReactNode
  align?: 'left' | 'center'
  dark?: boolean
}) {
  return (
    <Reveal className={`max-w-3xl ${align === 'center' ? 'mx-auto text-center' : ''}`}>
      <p className={`eyebrow mb-4 ${dark ? '' : '!text-earth-700'}`}>{eyebrow}</p>
      <h2 className={`text-4xl leading-[1.05] font-light sm:text-5xl lg:text-[3.6rem] ${dark ? 'text-snow-50' : 'text-ink-900'}`}>{title}</h2>
      {children && <div className={`mt-6 text-[17px] leading-relaxed ${dark ? 'text-snow-100/65' : 'text-ink-700'}`}>{children}</div>}
    </Reveal>
  )
}
