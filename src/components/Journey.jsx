import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import Globe from './Globe'
import Globe2D from './Globe2D'
import ErrorBoundary from './ErrorBoundary'
import { PHOTOS, GEO_PHOTOS, fmtDate } from '../data'

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}

export default function Journey({ onOpen }) {
  const [active, setActive] = useState(null) // { lat, lon, geoIndex, name, date, idx }
  const [use3D] = useState(() => !/[?&]force2d/.test(location.search) && hasWebGL())
  const cardsRef = useRef([])
  const sectionRef = useRef(null)

  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        const i = +e.target.dataset.index
        const p = PHOTOS[i]
        if (!p.loc) return
        const gi = GEO_PHOTOS.findIndex((g) => g.file === p.file)
        setActive({ lat: p.loc.lat, lon: p.loc.lon, geoIndex: gi, name: p.loc.name, date: fmtDate(p.date), idx: i })
      })
    }, { threshold: 0.5, rootMargin: '-8% 0px -8% 0px' })
    cardsRef.current.forEach((c) => c && obs.observe(c))

    const exit = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) setActive(null)
    }, { threshold: 0.01 })
    if (sectionRef.current) exit.observe(sectionRef.current)

    return () => { obs.disconnect(); exit.disconnect() }
  }, [])

  let lastYear = ''
  return (
    <section ref={sectionRef} style={S.section}>
      <motion.div style={S.head}
        initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.7 }}>
        <p className="section-label">Their Journey</p>
        <h2 className="section-title">Places &amp; <em>Memories</em></h2>
        <p style={S.sub}>From the EXIF in every photo — the exact spots they made memories, mapped across the world.</p>
      </motion.div>

      <div style={S.layout}>
        <div style={S.globePane}>
          <ErrorBoundary name="globe" fallback={<Globe2D active={active} />}>
            {use3D ? <Globe active={active} /> : <Globe2D active={active} />}
          </ErrorBoundary>
          <div style={S.loc}>
            <div style={{ ...S.locName, opacity: active ? 1 : 0.5 }}>{active ? active.name : 'Scroll to explore'}</div>
            <div style={S.locDate}>{active?.date || ''}</div>
          </div>
          <div style={S.hint}>drag to spin · scroll to follow their path</div>
        </div>

        <div style={S.timeline}>
          {PHOTOS.map((p, i) => {
            const year = p.date.slice(0, 4)
            const showYear = year !== lastYear
            lastYear = year
            return (
              <div key={p.file}>
                {showYear && <div className="tl-year" style={S.year}>{year}</div>}
                <motion.div
                  ref={(el) => (cardsRef.current[i] = el)}
                  data-index={i}
                  className={'clickable journey-card' + (active?.idx === i ? ' jc-active' : '')}
                  style={S.card}
                  onClick={() => onOpen?.(i, 'timeline')}
                  initial={{ opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.7 }}>
                  <div style={S.imgWrap}>
                    <img src={p.src} alt={'Memory from ' + fmtDate(p.date)} loading="lazy" decoding="async" style={S.img} />
                  </div>
                  <div style={S.meta}>
                    <div style={{ minWidth: 0 }}>
                      <div style={S.cardTitle}>{p.title}</div>
                      <span style={S.metaDate}>{fmtDate(p.date)}</span>
                    </div>
                    {p.loc && <span style={S.metaLoc}>◎ {p.loc.name}</span>}
                  </div>
                </motion.div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const S = {
  section: { padding: '5rem 0 7rem' },
  head: { textAlign: 'center', padding: '0 2rem 1rem', maxWidth: 760, margin: '0 auto' },
  sub: { fontStyle: 'italic', color: 'var(--muted)', marginTop: '0.8rem', fontSize: '1.05rem' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 1fr', maxWidth: 1440, margin: '0 auto', alignItems: 'start' },
  globePane: { position: 'sticky', top: 0, height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem' },
  globeFallback: { width: 'min(80vw, 480px)', aspectRatio: '1', borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: '5rem', background: 'radial-gradient(circle at 35% 30%, #1a3a6a, #0a1830 70%)', boxShadow: '0 0 80px rgba(90,176,255,0.25)' },
  loc: { marginTop: '1rem', textAlign: 'center', minHeight: '4rem' },
  locName: { fontSize: '1.35rem', color: 'var(--gold)', letterSpacing: '0.04em', transition: 'opacity 0.4s' },
  locDate: { fontFamily: 'var(--sans)', fontSize: '0.68rem', color: 'var(--muted)', letterSpacing: '0.28em', textTransform: 'uppercase', marginTop: '0.5rem' },
  hint: { fontFamily: 'var(--sans)', fontSize: '0.6rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(243,236,226,0.25)', marginTop: '0.8rem' },
  timeline: { padding: '2rem 3rem 4rem 2rem' },
  year: { fontFamily: 'var(--sans)', fontSize: '0.66rem', letterSpacing: '0.5em', color: 'var(--gold)', textTransform: 'uppercase', margin: '3.5rem 0 1.6rem', display: 'flex', alignItems: 'center', gap: '1rem' },
  card: { background: 'rgba(255,255,255,0.025)', border: '1px solid var(--faint)', borderRadius: 12, overflow: 'hidden', marginBottom: '1.5rem', cursor: 'pointer' },
  imgWrap: { overflow: 'hidden', height: 300 },
  img: { width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.7s ease' },
  meta: { padding: '1rem 1.3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' },
  cardTitle: { fontSize: '1.25rem', color: 'var(--ink)', fontWeight: 500, lineHeight: 1.1, marginBottom: '0.25rem' },
  metaDate: { fontFamily: 'var(--sans)', fontSize: '0.72rem', color: 'var(--muted)', letterSpacing: '0.12em' },
  metaLoc: { fontFamily: 'var(--sans)', fontSize: '0.72rem', color: 'var(--gold)', letterSpacing: '0.06em', whiteSpace: 'nowrap' },
}
