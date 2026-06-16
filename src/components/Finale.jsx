import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import confetti from 'canvas-confetti'
import { useEffect } from 'react'
import { NAMES, ANNIV_YEARS } from '../data'

export default function Finale() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })

  useEffect(() => { if (inView) fireworks(3200) }, [inView])

  const fireworks = (duration = 3000) => {
    const end = performance.now() + duration
    const colors = ['#d8b46a', '#f3dca5', '#e3a7b8', '#c4748a', '#ffffff']
    const frame = () => {
      const left = end - performance.now()
      if (left <= 0) return
      confetti({ particleCount: 9, angle: 60, spread: 75, origin: { x: 0, y: 0.7 }, colors })
      confetti({ particleCount: 9, angle: 120, spread: 75, origin: { x: 1, y: 0.7 }, colors })
      if (Math.random() > 0.82) {
        confetti({ particleCount: 160, spread: 360, startVelocity: 35, ticks: 110, gravity: 1,
          origin: { x: Math.random(), y: Math.random() * 0.4 + 0.1 }, colors, scalar: 1.15 })
      }
      requestAnimationFrame(frame)
    }
    frame()
  }

  const celebrate = () => {
    fireworks(3200)
    const colors = ['#d8b46a', '#f3dca5', '#e3a7b8', '#c4748a']
    confetti({ particleCount: 320, spread: 130, origin: { y: 0.6 }, colors, scalar: 1.25 })
    confetti({ particleCount: 160, angle: 60, spread: 90, origin: { x: 0, y: 0.65 }, colors })
    confetti({ particleCount: 160, angle: 120, spread: 90, origin: { x: 1, y: 0.65 }, colors })
  }

  return (
    <section ref={ref} style={S.section}>
      <div style={S.aura} />
      <motion.div
        initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 0.9 }}
        style={{ position: 'relative', zIndex: 2 }}>
        <div style={S.heart}>♥</div>
        <p className="section-label" style={{ textAlign: 'center' }}>Here's to forever</p>
        <h2 style={S.big}>
          Happy <span className="gold-text">{ANNIV_YEARS}th</span><br />Anniversary
        </h2>
        <p style={S.names}>{NAMES.a} <span style={{ color: 'var(--rose)' }}>{NAMES.amp}</span> {NAMES.b}</p>
        <div style={{ textAlign: 'center', marginTop: '2.4rem' }}>
          <motion.button className="clickable" style={S.btn} onClick={celebrate}
            whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.96 }}>
            ✨ Celebrate again ✨
          </motion.button>
        </div>
      </motion.div>
    </section>
  )
}

const S = {
  section: { position: 'relative', padding: '8rem 2rem 4rem', textAlign: 'center', overflow: 'hidden' },
  aura: { position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', background: 'radial-gradient(60% 60% at 50% 40%, rgba(124,63,99,0.28), transparent 70%)' },
  heart: { fontSize: '2.6rem', color: 'var(--rose)', animation: 'heartbeat 2.2s ease infinite', marginBottom: '1rem' },
  big: { fontSize: 'clamp(2.6rem, 8vw, 6rem)', fontWeight: 700, lineHeight: 1.02, color: 'var(--ink)', margin: '0.5rem 0' },
  names: { fontFamily: 'var(--script)', fontSize: 'clamp(2rem, 5vw, 3.4rem)', color: 'var(--gold-lt)', marginTop: '1rem' },
  btn: {
    fontFamily: 'var(--sans)', fontSize: '0.8rem', letterSpacing: '0.2em', textTransform: 'uppercase',
    color: 'var(--bg)', background: 'linear-gradient(120deg, var(--gold-lt), var(--gold))',
    border: 'none', padding: '1rem 2.2rem', borderRadius: 100, cursor: 'pointer', fontWeight: 600,
    boxShadow: '0 10px 40px rgba(216,180,106,0.35)',
  },
}
