import { useEffect, useState } from 'react'

const SECTIONS = [
  { id: 'sec-hero', label: 'Home' },
  { id: 'sec-story', label: 'Their Story' },
  { id: 'sec-journey', label: 'Journey' },
  { id: 'sec-gallery', label: 'Gallery' },
  { id: 'sec-finale', label: 'Celebrate' },
]

export default function NavDots() {
  const [active, setActive] = useState('sec-hero')

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id) })
      },
      { threshold: 0.01, rootMargin: '-45% 0px -45% 0px' }
    )
    SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [])

  const go = (id) => {
    const el = document.getElementById(id)
    if (!el) return
    if (window.__lenis) window.__lenis.scrollTo(el, { duration: 1.3 })
    else el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav className="nav-dots" aria-label="Section navigation">
      {SECTIONS.map((s) => (
        <button key={s.id} className={'nav-dot clickable' + (active === s.id ? ' active' : '')}
          onClick={() => go(s.id)} title={s.label} aria-label={s.label}>
          <span className="nav-dot-label">{s.label}</span>
        </button>
      ))}
    </nav>
  )
}
