import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { WEDDING_DATE, NAMES } from '../data'
import ErrorBoundary from './ErrorBoundary'

// ── live "together since" counter ──
function useTogether() {
  const [t, setT] = useState(() => calc())
  useEffect(() => { const id = setInterval(() => setT(calc()), 1000); return () => clearInterval(id) }, [])
  return t
}
function calc() {
  const now = new Date()
  const ms = now - WEDDING_DATE
  const days = Math.floor(ms / 86400000)
  let y = now.getFullYear() - WEDDING_DATE.getFullYear()
  let mo = now.getMonth() - WEDDING_DATE.getMonth()
  let d = now.getDate() - WEDDING_DATE.getDate()
  if (d < 0) { mo--; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate() }
  if (mo < 0) { y--; mo += 12 }
  return { y, mo, d, days, h: now.getHours(), mi: now.getMinutes(), s: now.getSeconds() }
}

// ── Particle heart (2D canvas — no WebGL, so the globe gets the only GPU context) ──
function ParticleHeart() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let W, H, DPR = Math.min(devicePixelRatio || 1, 2)
    const colors = ['#f3dca5', '#e3a7b8', '#c4748a']

    // heart-shaped point cloud (parametric heart, filled toward edges)
    const COUNT = 3200
    const pts = []
    for (let i = 0; i < COUNT; i++) {
      const t = Math.random() * Math.PI * 2
      let x = 16 * Math.pow(Math.sin(t), 3)
      let y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
      const r = Math.pow(Math.random(), 0.45) // denser toward the edges
      x *= r; y *= r
      pts.push({
        x: x + (Math.random() - 0.5) * 1.1,
        y: -y + (Math.random() - 0.5) * 1.1, // flip y (canvas y is down)
        size: Math.random() * 1.5 + 0.55,
        color: colors[Math.random() < 0.4 ? 0 : Math.random() < 0.65 ? 1 : 2],
        tw: Math.random() * 6.28, tws: Math.random() * 0.04 + 0.01,
      })
    }
    // background sparkles
    const stars = Array.from({ length: 90 }, () => ({
      x: Math.random(), y: Math.random(), r: Math.random() * 1.2 + 0.3,
      tw: Math.random() * 6.28, tws: Math.random() * 0.03 + 0.005,
    }))

    const resize = () => {
      W = canvas.clientWidth; H = canvas.clientHeight
      canvas.width = W * DPR; canvas.height = H * DPR
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0)
    }
    resize(); addEventListener('resize', resize)

    let mx = 0, my = 0
    const onMove = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5 }
    addEventListener('mousemove', onMove)

    let raf, t0 = 0, running = true
    const onVis = () => { running = !document.hidden; if (running) raf = requestAnimationFrame(loop) }
    document.addEventListener('visibilitychange', onVis)

    const loop = () => {
      if (!running) return
      raf = requestAnimationFrame(loop)
      t0 += 0.016
      ctx.clearRect(0, 0, W, H)

      // background sparkles
      ctx.globalCompositeOperation = 'lighter'
      for (const s of stars) {
        s.tw += s.tws
        ctx.globalAlpha = 0.15 + 0.25 * (0.5 + 0.5 * Math.sin(s.tw))
        ctx.fillStyle = '#d8b46a'
        ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 6.28); ctx.fill()
      }

      // heartbeat + mouse parallax + rotation
      const pulse = Math.sin(t0 * 2.6)
      const beat = 1 + 0.045 * pulse * Math.max(0, pulse)
      const scale = Math.min(W, H) / 42 * beat
      const cx = W / 2 + mx * 40
      const cy = H * 0.46 + my * 26

      // slow Y-axis rotation (3D-like spin around vertical axis)
      const rotAngle = t0 * 0.45 // radians per "second" (~26 deg/s)
      const cosR = Math.cos(rotAngle)
      // slight tilt on the other axis for depth feel
      const tiltAngle = Math.sin(t0 * 0.18) * 0.15
      const cosT = Math.cos(tiltAngle)
      const sinT = Math.sin(tiltAngle)

      for (const p of pts) {
        p.tw += p.tws
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(p.tw)
        ctx.fillStyle = p.color
        // apply Y-axis rotation: compress X by cos(angle), with horizontal stretch
        const rx = p.x * 1.2 * cosR
        // apply subtle X-axis tilt: blend Y with depth
        const ry = p.y * cosT - p.x * 1.2 * sinT * 0.15
        ctx.beginPath()
        ctx.arc(cx + rx * scale, cy + ry * scale, p.size, 0, 6.28)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf); removeEventListener('mousemove', onMove)
      removeEventListener('resize', resize); document.removeEventListener('visibilitychange', onVis)
    }
  }, [])
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
}

export default function Hero({ started }) {
  const t = useTogether()

  useEffect(() => {
    if (!started) return
    const burst = () => {
      const opts = { spread: 90, ticks: 260, gravity: 0.85,
        colors: ['#d8b46a', '#f3dca5', '#e3a7b8', '#c4748a'], scalar: 1.15 }
      confetti({ ...opts, particleCount: 160, origin: { x: 0.0, y: 0.35 }, angle: 60 })
      confetti({ ...opts, particleCount: 160, origin: { x: 1.0, y: 0.35 }, angle: 120 })
      confetti({ ...opts, particleCount: 120, spread: 130, origin: { x: 0.5, y: 0.2 }, startVelocity: 45 })
    }
    const id = setTimeout(burst, 900)
    const id2 = setTimeout(burst, 1500)
    return () => { clearTimeout(id); clearTimeout(id2) }
  }, [started])

  const words = ['Twenty', 'Years', 'of']
  return (
    <section style={S.hero}>
      <div style={S.aurora} />
      <ErrorBoundary name="hero-heart"><ParticleHeart /></ErrorBoundary>
      <div style={S.content}>
        <motion.p style={S.eyebrow}
          initial={{ opacity: 0, y: 16 }} animate={started ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.3, duration: 1 }}>
          16 June 2006 — 16 June 2026
        </motion.p>

        <h1 style={S.title}>
          {words.map((w, i) => (
            <motion.span key={w} style={{ display: 'inline-block', marginRight: '0.25em' }}
              initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
              animate={started ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
              transition={{ delay: 0.5 + i * 0.14, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}>
              {w}
            </motion.span>
          ))}
          <motion.span style={S.loveWord}
            initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
            animate={started ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
            transition={{ delay: 0.5 + 3 * 0.14, duration: 0.9 }}>
            Love
          </motion.span>
        </h1>

        <motion.div style={S.rule}
          initial={{ width: 0 }} animate={started ? { width: 110 } : {}} transition={{ delay: 1.4, duration: 1 }} />

        <motion.p style={S.names}
          initial={{ opacity: 0 }} animate={started ? { opacity: 1 } : {}} transition={{ delay: 1.6, duration: 1 }}>
          {NAMES.a} <span style={{ color: 'var(--rose)' }}>{NAMES.amp}</span> {NAMES.b}
        </motion.p>

        <motion.div style={S.counter}
          initial={{ opacity: 0 }} animate={started ? { opacity: 1 } : {}} transition={{ delay: 1.9, duration: 1 }}>
          <Unit n={t.y} l="years" /><Dot /><Unit n={t.mo} l="months" /><Dot /><Unit n={t.d} l="days" />
          <Dot /><Unit n={t.h} l="hrs" /><Dot /><Unit n={t.mi} l="min" /><Dot /><Unit n={t.s} l="sec" />
        </motion.div>
        <motion.p style={S.daysLine}
          initial={{ opacity: 0 }} animate={started ? { opacity: 1 } : {}} transition={{ delay: 2.1, duration: 1 }}>
          <span className="gold-text" style={{ fontWeight: 600 }}>{t.days.toLocaleString()}</span> days of love & counting
        </motion.p>
      </div>

      <motion.div style={S.scroll}
        initial={{ opacity: 0 }} animate={started ? { opacity: 1 } : {}} transition={{ delay: 2.5, duration: 1 }}>
        <span style={S.scrollText}>Scroll</span>
        <div style={S.mouse}><div style={S.wheel} /></div>
      </motion.div>
    </section>
  )
}

const Unit = ({ n, l }) => (
  <div style={S.unit}>
    <div style={S.unitNum}>{String(n).padStart(2, '0')}</div>
    <div style={S.unitLabel}>{l}</div>
  </div>
)
const Dot = () => <div style={S.sep}>:</div>

const S = {
  hero: { position: 'relative', height: '100vh', minHeight: 620, overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
  aurora: {
    position: 'absolute', inset: '-20%', zIndex: 0, pointerEvents: 'none', filter: 'blur(24px)',
    background:
      'radial-gradient(40% 50% at 25% 30%, rgba(124,63,99,0.5), transparent 70%),' +
      'radial-gradient(45% 55% at 75% 65%, rgba(45,80,150,0.35), transparent 70%),' +
      'radial-gradient(35% 40% at 60% 20%, rgba(216,180,106,0.2), transparent 70%)',
  },
  content: { position: 'relative', zIndex: 2, textAlign: 'center', padding: '2rem', pointerEvents: 'none' },
  eyebrow: { fontFamily: 'var(--sans)', fontSize: 'clamp(0.62rem,1.3vw,0.8rem)', letterSpacing: '0.55em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '1.6rem' },
  title: { fontSize: 'clamp(3.2rem,11vw,9rem)', lineHeight: 0.95, fontWeight: 600, letterSpacing: '-0.01em' },
  loveWord: {
    display: 'inline-block', fontStyle: 'italic', fontWeight: 500,
    background: 'linear-gradient(120deg,#f3dca5,#d8b46a,#e3a7b8)', backgroundSize: '200% auto',
    WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent',
    animation: 'shimmer 4s linear infinite',
  },
  rule: { height: 1, margin: '1.8rem auto', background: 'linear-gradient(90deg,transparent,var(--gold),transparent)' },
  names: { fontFamily: 'var(--script)', fontSize: 'clamp(1.6rem,3.5vw,2.6rem)', color: 'var(--gold-lt)' },
  counter: { display: 'flex', gap: '0.4rem', justifyContent: 'center', alignItems: 'flex-start', marginTop: '1.6rem', flexWrap: 'wrap' },
  unit: { display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 46 },
  unitNum: { fontSize: 'clamp(1.4rem,3vw,2rem)', fontWeight: 600, color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' },
  unitLabel: { fontFamily: 'var(--sans)', fontSize: '0.55rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--muted)' },
  sep: { color: 'var(--gold)', fontSize: '1.2rem', alignSelf: 'flex-start', marginTop: 2 },
  daysLine: { fontSize: '1.1rem', color: 'var(--muted)', marginTop: '1rem', fontStyle: 'italic' },
  scroll: { position: 'absolute', bottom: '2rem', left: '50%', transform: 'translateX(-50%)', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' },
  scrollText: { fontFamily: 'var(--sans)', fontSize: '0.6rem', letterSpacing: '0.4em', color: 'var(--gold)', textTransform: 'uppercase' },
  mouse: { width: 22, height: 34, border: '1px solid rgba(216,180,106,0.5)', borderRadius: 12, position: 'relative' },
  wheel: { position: 'absolute', top: 6, left: '50%', width: 3, height: 6, background: 'var(--gold)', borderRadius: 2, transform: 'translateX(-50%)', animation: 'wheelMove 1.6s ease infinite' },
}
