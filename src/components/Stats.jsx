import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { ALL_PHOTOS, COUNTRIES, PLACES, WEDDING_DATE } from '../data'

function Counter({ to, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!inView) return
    const dur = 1500, t0 = performance.now()
    let raf
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur)
      const e = 1 - Math.pow(1 - k, 3)
      setVal(Math.round(to * e))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, to])
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>
}

export default function Stats() {
  const days = Math.floor((new Date() - WEDDING_DATE) / 86400000)
  const items = [
    { n: 20, label: 'Years Together' },
    { n: days, label: 'Days & Counting' },
    { n: COUNTRIES.length, label: 'Countries' },
    { n: PLACES.length, label: 'Cities Visited' },
    { n: ALL_PHOTOS.length, label: 'Memories' },
  ]
  return (
    <section style={S.section}>
      <div style={S.grid}>
        {items.map((it, i) => (
          <motion.div key={it.label} style={S.card}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, delay: i * 0.08 }}
            whileHover={{ y: -6, borderColor: 'rgba(216,180,106,0.5)' }}>
            <div style={S.num}><Counter to={it.n} /></div>
            <div style={S.label}>{it.label}</div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

const S = {
  section: { padding: '4rem 2rem', maxWidth: 1200, margin: '0 auto' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' },
  card: {
    textAlign: 'center', padding: '2.2rem 1rem', borderRadius: 14,
    background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01))',
    border: '1px solid var(--faint)',
  },
  num: {
    fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)', fontWeight: 700, lineHeight: 1,
    background: 'linear-gradient(120deg, var(--gold-lt), var(--gold))',
    WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  label: { fontFamily: 'var(--sans)', fontSize: '0.64rem', letterSpacing: '0.26em', textTransform: 'uppercase', color: 'var(--muted)', marginTop: '0.8rem' },
}
