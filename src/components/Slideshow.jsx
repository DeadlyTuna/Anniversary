import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useMotionTemplate, useMotionValue, useMotionValueEvent } from 'framer-motion'
import { ALL_PHOTOS, fmtDate } from '../data'

const DISPLAY = 4200, FADE = 950

export default function Slideshow() {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const wrapRef = useRef(null)
  const stateRef = useRef({ cur: 0, nxt: 1, phase: 'display', el: 0, last: null, playing: true, visible: true })
  const [loaded, setLoaded] = useState(false)
  const [counter, setCounter] = useState(`1 / ${ALL_PHOTOS.length}`)
  const [fill, setFill] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [expanded, setExpanded] = useState(false)
  const imgsRef = useRef([])
  const kbRef = useRef([])

  // ── scroll-driven fullscreen expansion ──
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const wv = useTransform(scrollYProgress, [0, 0.4], [66, 100])
  const hv = useTransform(scrollYProgress, [0, 0.4], [58, 100])
  const rv = useTransform(scrollYProgress, [0, 0.4], [14, 0])
  const ba = useTransform(scrollYProgress, [0, 0.4], [0.18, 0])
  const ga = useTransform(scrollYProgress, [0, 0.4], [0.1, 0])
  const headOpacity = useTransform(scrollYProgress, [0, 0.22], [1, 0])
  const width = useMotionTemplate`${wv}vw`
  const height = useMotionTemplate`${hv}vh`
  const borderRadius = useMotionTemplate`${rv}px`
  const boxShadow = useMotionTemplate`0 30px 90px rgba(0,0,0,0.55), 0 0 0 1px rgba(216,180,106,${ba}), 0 0 80px rgba(216,180,106,${ga})`
  useMotionValueEvent(scrollYProgress, 'change', (v) => setExpanded(v > 0.35))

  // ── mouse-reactive parallax tilt (disabled when fullscreen) ──
  const rotateX = useMotionValue(0)
  const rotateY = useMotionValue(0)
  const onMouseMove = (e) => {
    if (expanded) { rotateX.set(0); rotateY.set(0); return }
    const r = wrapRef.current.getBoundingClientRect()
    const nx = (e.clientX - r.left) / r.width - 0.5
    const ny = (e.clientY - r.top) / r.height - 0.5
    rotateY.set(nx * 6)
    rotateX.set(-ny * 6)
  }
  const onMouseLeave = () => { rotateX.set(0); rotateY.set(0) }

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const N = ALL_PHOTOS.length
    const fit = () => { const r = canvas.getBoundingClientRect(); canvas.width = Math.round(r.width * devicePixelRatio); canvas.height = Math.round(r.height * devicePixelRatio) }
    fit()
    const ro = new ResizeObserver(fit); ro.observe(canvas)

    const imgs = new Array(N).fill(null); imgsRef.current = imgs
    let count = 0
    ALL_PHOTOS.forEach((p, i) => {
      const im = new Image()
      im.onload = () => { imgs[i] = im; if (++count >= Math.min(2, N)) setLoaded(true) }
      im.onerror = () => { count++ }
      im.src = p.src
    })

    kbRef.current = ALL_PHOTOS.map(() => {
      const v = [
        { x0: .5, y0: .5, x1: .47, y1: .47, s0: 1.08, s1: 1 },
        { x0: .47, y0: .5, x1: .53, y1: .5, s0: 1, s1: 1.09 },
        { x0: .5, y0: .53, x1: .5, y1: .47, s0: 1.05, s1: 1 },
        { x0: .52, y0: .48, x1: .48, y1: .52, s0: 1, s1: 1.07 },
      ]
      return v[Math.floor(Math.random() * v.length)]
    })

    const io = new IntersectionObserver(([e]) => { stateRef.current.visible = e.isIntersecting }, { threshold: 0.02 })
    io.observe(canvas)
    const onVis = () => { if (document.hidden) stateRef.current.last = null }
    document.addEventListener('visibilitychange', onVis)

    const paint = (img, t, kb, alpha) => {
      if (!img) return
      const W = canvas.width, H = canvas.height
      const pr = Math.max(0, Math.min(1, t)), sc = kb.s0 + (kb.s1 - kb.s0) * pr
      const cx = (kb.x0 + (kb.x1 - kb.x0) * pr) * W, cy = (kb.y0 + (kb.y1 - kb.y0) * pr) * H
      const ia = img.naturalWidth / img.naturalHeight, ca = W / H
      let dw, dh
      if (ia > ca) { dh = H * sc; dw = dh * ia } else { dw = W * sc; dh = dw / ia }
      ctx.save(); ctx.globalAlpha = alpha; ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh); ctx.restore()
    }
    const overlay = (i, alpha) => {
      const W = canvas.width, H = canvas.height, s = ALL_PHOTOS[i]
      ctx.save(); ctx.globalAlpha = alpha * 0.5
      const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.95)
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.72)')
      ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); ctx.restore()
      ctx.save(); ctx.globalAlpha = alpha * 0.9
      const g = ctx.createLinearGradient(0, H * 0.55, 0, H)
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.78)')
      ctx.fillStyle = g; ctx.fillRect(0, H * 0.55, W, H * 0.45); ctx.restore()
      ctx.save(); ctx.globalAlpha = alpha
      const fs = Math.max(20, W * 0.032)
      ctx.textBaseline = 'alphabetic'
      if (s.title) { ctx.fillStyle = 'rgba(243,236,226,0.98)'; ctx.font = `500 ${fs}px "Cormorant Garamond",Georgia`; ctx.fillText(s.title, W * 0.05, H * 0.84) }
      const meta = []
      if (s.date) meta.push(fmtDate(s.date))
      if (s.loc) meta.push('◎ ' + s.loc.name)
      if (meta.length) { ctx.fillStyle = 'rgba(243,220,165,0.85)'; ctx.font = `${fs * 0.42}px Inter,sans-serif`; ctx.fillText(meta.join('     '), W * 0.05, H * 0.9) }
      ctx.restore()
    }

    let raf
    const render = (ts) => {
      raf = requestAnimationFrame(render)
      const st = stateRef.current
      if (!st.visible) { st.last = null; return }
      if (st.last !== null && st.playing) st.el += ts - st.last
      st.last = ts
      const W = canvas.width, H = canvas.height; ctx.clearRect(0, 0, W, H)
      const KB = kbRef.current
      if (st.phase === 'display') {
        const t = st.el / DISPLAY
        paint(imgs[st.cur], t, KB[st.cur], 1); overlay(st.cur, 1)
        setFill(((st.cur + Math.min(1, t)) / N) * 100)
        if (st.el >= DISPLAY) { st.phase = 'fade'; st.el = 0; st.nxt = (st.cur + 1) % N }
      } else {
        const r = st.el / FADE, t = r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2
        paint(imgs[st.cur], 1, KB[st.cur], 1 - t); overlay(st.cur, 1 - t)
        if (imgs[st.nxt]) { paint(imgs[st.nxt], 0, KB[st.nxt], t); overlay(st.nxt, t) }
        if (st.el >= FADE) { st.cur = st.nxt; st.phase = 'display'; st.el = 0; setCounter(`${st.cur + 1} / ${N}`) }
      }
    }
    raf = requestAnimationFrame(render)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis) }
  }, [])

  const go = (i) => { const N = ALL_PHOTOS.length; const st = stateRef.current; st.cur = (i + N) % N; st.phase = 'display'; st.el = 0; setCounter(`${st.cur + 1} / ${N}`) }
  const togglePlay = () => { const st = stateRef.current; st.playing = !st.playing; setPlaying(st.playing) }
  const seek = (e) => { const r = e.currentTarget.getBoundingClientRect(); go(Math.floor(((e.clientX - r.left) / r.width) * ALL_PHOTOS.length)) }
  const onKey = (e) => {
    if (e.key === 'ArrowLeft') go(stateRef.current.cur - 1)
    else if (e.key === 'ArrowRight') go(stateRef.current.cur + 1)
    else if (e.key === ' ') { e.preventDefault(); togglePlay() }
  }

  return (
    <section ref={sectionRef} style={S.section}>
      <div style={S.sticky}>
        <motion.div style={{ ...S.head, opacity: headOpacity }}>
          <p className="section-label">Their Story</p>
          <h2 className="section-title">A Life <em>Together</em></h2>
          <p style={S.sub}>Every photo, in the order it happened — scroll to step inside.</p>
        </motion.div>

        <motion.div
          ref={wrapRef}
          style={{ ...S.wrap, width, height, borderRadius, boxShadow, rotateX, rotateY }}
          className="clickable ss-wrap" tabIndex={0} onKeyDown={onKey}
          onMouseMove={onMouseMove} onMouseLeave={onMouseLeave}>
          <canvas ref={canvasRef} style={S.canvas} />
          {!loaded && <div style={S.loading}><div style={S.ring} /></div>}
          <div style={S.controls} className="ss-controls">
            <div style={S.bar} onClick={seek}><div style={{ ...S.barFill, width: `${fill}%` }} /></div>
            <div style={S.btns}>
              <button style={S.btn} onClick={() => go(stateRef.current.cur - 1)} title="Previous (←)">❮</button>
              <button style={S.btn} onClick={togglePlay} title="Play / Pause (space)">{playing ? '❚❚' : '▶'}</button>
              <button style={S.btn} onClick={() => go(stateRef.current.cur + 1)} title="Next (→)">❯</button>
              <span style={S.counter}>{counter}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

const S = {
  section: { position: 'relative', height: '260vh' },
  sticky: { position: 'sticky', top: 0, height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  head: { position: 'absolute', top: '7vh', left: 0, right: 0, textAlign: 'center', zIndex: 3, pointerEvents: 'none' },
  sub: { fontStyle: 'italic', color: 'var(--muted)', marginTop: '0.8rem', fontSize: '1.05rem' },
  wrap: { position: 'relative', background: '#000', overflow: 'hidden', transformStyle: 'preserve-3d', perspective: 1000 },
  canvas: { width: '100%', height: '100%', display: 'block' },
  loading: { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'var(--bg)' },
  ring: { width: 46, height: 46, borderRadius: '50%', border: '2px solid var(--faint)', borderTopColor: 'var(--gold)', animation: 'spin 0.9s linear infinite' },
  controls: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: '2rem 1.6rem 1.1rem', background: 'linear-gradient(transparent, rgba(0,0,0,0.6))', display: 'flex', flexDirection: 'column', gap: '0.8rem', zIndex: 4 },
  bar: { width: '100%', height: 3, background: 'rgba(255,255,255,0.15)', cursor: 'pointer', borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', background: 'linear-gradient(90deg, var(--gold), var(--rose))', borderRadius: 3, pointerEvents: 'none' },
  btns: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  btn: { background: 'rgba(255,255,255,0.07)', border: 'none', color: 'rgba(255,255,255,0.85)', cursor: 'pointer', width: 38, height: 38, borderRadius: '50%', fontSize: '0.8rem', display: 'grid', placeItems: 'center' },
  counter: { fontFamily: 'var(--sans)', fontSize: '0.72rem', color: 'rgba(255,255,255,0.55)', letterSpacing: '0.12em', marginLeft: 'auto' },
}
