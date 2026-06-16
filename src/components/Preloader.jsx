import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { NAMES } from '../data'

export default function Preloader({ onDone }) {
  const [progress, setProgress] = useState(0)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    let p = 0
    const id = setInterval(() => {
      p += Math.random() * 18 + 6
      if (p >= 100) { p = 100; clearInterval(id); setTimeout(() => { setGone(true); onDone?.() }, 650) }
      setProgress(Math.min(100, Math.round(p)))
    }, 180)
    return () => clearInterval(id)
  }, [onDone])

  return (
    <AnimatePresence>
      {!gone && (
        <motion.div
          className="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8 } }}
          style={S.wrap}
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            style={S.inner}
          >
            <div style={S.heart}>♥</div>
            <div style={S.names}>{NAMES.a} <span style={{ color: 'var(--rose)' }}>{NAMES.amp}</span> {NAMES.b}</div>
            <div style={S.barTrack}>
              <motion.div style={{ ...S.barFill, width: `${progress}%` }} />
            </div>
            <div style={S.count}>{progress}%</div>
            <div style={S.sub}>Gathering twenty years of memories</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const S = {
  wrap: {
    position: 'fixed', inset: 0, zIndex: 9999, background: 'var(--bg)',
    display: 'grid', placeItems: 'center',
  },
  inner: { textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem' },
  heart: { fontSize: '2.6rem', color: 'var(--rose)', animation: 'heartbeat 2s ease infinite' },
  names: { fontFamily: 'var(--script)', fontSize: '2.4rem', color: 'var(--gold-lt)' },
  barTrack: { width: 220, height: 2, background: 'var(--faint)', borderRadius: 2, overflow: 'hidden', marginTop: '0.5rem' },
  barFill: { height: '100%', background: 'linear-gradient(90deg, var(--gold), var(--rose))' },
  count: { fontFamily: 'var(--sans)', fontSize: '0.7rem', letterSpacing: '0.3em', color: 'var(--muted)' },
  sub: { fontFamily: 'var(--sans)', fontSize: '0.62rem', letterSpacing: '0.4em', textTransform: 'uppercase', color: 'rgba(243,236,226,0.3)' },
}
