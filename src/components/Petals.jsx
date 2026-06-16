import { useEffect, useRef } from 'react'

// Floating rose petals + soft bokeh hearts drifting across the whole page.
export default function Petals() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let W, H, raf, running = true
    const resize = () => { W = canvas.width = innerWidth; H = canvas.height = innerHeight }
    resize(); addEventListener('resize', resize)

    const onVis = () => { running = !document.hidden; if (running) raf = requestAnimationFrame(draw) }
    document.addEventListener('visibilitychange', onVis)

    const N = Math.min(22, Math.floor(innerWidth / 72))
    const colors = ['rgba(227,167,184,', 'rgba(216,180,106,', 'rgba(196,116,138,']
    const petals = Array.from({ length: N }, () => spawn())
    function spawn() {
      return {
        x: Math.random() * 1, y: Math.random() * 1,
        size: Math.random() * 9 + 5, sway: Math.random() * 1.8 + 0.5,
        speed: Math.random() * 0.00008 + 0.000035, rot: Math.random() * 6.28,
        rotSpeed: (Math.random() - 0.5) * 0.04, t: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.42 + 0.12, heart: Math.random() > 0.5,
      }
    }
    function petalPath(s) {
      ctx.beginPath()
      ctx.moveTo(0, -s / 2)
      ctx.bezierCurveTo(s / 2, -s / 2, s / 2, s / 2, 0, s / 2)
      ctx.bezierCurveTo(-s / 2, s / 2, -s / 2, -s / 2, 0, -s / 2)
      ctx.fill()
    }
    function heartPath(s) {
      const k = s / 16
      ctx.beginPath()
      ctx.moveTo(0, 4 * k)
      ctx.bezierCurveTo(-6 * k, -3 * k, -10 * k, 4 * k, 0, 11 * k)
      ctx.bezierCurveTo(10 * k, 4 * k, 6 * k, -3 * k, 0, 4 * k)
      ctx.fill()
    }
    function draw() {
      if (!running) return
      raf = requestAnimationFrame(draw)
      ctx.clearRect(0, 0, W, H)
      for (const p of petals) {
        p.t += 0.012
        p.y += p.speed * 12
        p.x += Math.sin(p.t * p.sway) * 0.0006
        p.rot += p.rotSpeed
        if (p.y > 1.1) { Object.assign(p, spawn(), { y: -0.1 }) }
        const px = p.x * W, py = p.y * H
        ctx.save()
        ctx.translate(px, py)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color + (p.alpha * (0.7 + 0.3 * Math.sin(p.t * 2))) + ')'
        if (p.heart) heartPath(p.size); else petalPath(p.size)
        ctx.restore()
      }
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); document.removeEventListener('visibilitychange', onVis) }
  }, [])

  return <canvas ref={ref} style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 5 }} />
}
