import { useEffect, useRef } from 'react'
import { GEO_PHOTOS } from '../data'

// A globe that needs NO WebGL — pure 2D canvas. Used wherever WebGL is unavailable.
// Same { active } prop interface as the 3D Globe so it's a drop-in fallback.

// rough continent regions (lonC, latC, lonHalf, latHalf) for a recognizable dotted Earth
const LAND = [
  [20, 5, 20, 33], [16, 50, 24, 16], [95, 50, 62, 26], [80, 23, 13, 15],
  [108, 12, 20, 20], [-100, 45, 32, 23], [-62, -18, 17, 25], [134, -25, 17, 13],
  [-42, 72, 18, 10], [105, 62, 55, 12],
]
const isLand = (lat, lon) => {
  let L = ((lon + 180) % 360 + 360) % 360 - 180
  for (const [cl, ct, al, at] of LAND) {
    const dl = ((L - cl + 180) % 360 + 360) % 360 - 180
    if ((dl / al) ** 2 + ((lat - ct) / at) ** 2 < 1) return true
  }
  return false
}
const D2R = Math.PI / 180
const toVec = (lat, lon) => {
  const a = lat * D2R, b = lon * D2R
  return { x: Math.cos(a) * Math.sin(b), y: Math.sin(a), z: Math.cos(a) * Math.cos(b) }
}
const slerp = (a, b, t) => {
  let d = a.x * b.x + a.y * b.y + a.z * b.z
  d = Math.max(-1, Math.min(1, d))
  const o = Math.acos(d)
  if (o < 1e-4) return a
  const s = Math.sin(o), w1 = Math.sin((1 - t) * o) / s, w2 = Math.sin(t * o) / s
  const v = { x: a.x * w1 + b.x * w2, y: a.y * w1 + b.y * w2, z: a.z * w1 + b.z * w2 }
  const m = Math.hypot(v.x, v.y, v.z)
  return { x: v.x / m, y: v.y / m, z: v.z / m }
}

export default function Globe2D({ active }) {
  const ref = useRef(null)
  const apiRef = useRef(null)

  useEffect(() => {
    if (!apiRef.current) return
    if (active) apiRef.current.focus(active.lat, active.lon, active.geoIndex)
    else apiRef.current.auto()
  }, [active])

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let W, H, R, cx, cy, DPR = Math.min(devicePixelRatio || 1, 2)

    const resize = () => {
      const s = Math.min(canvas.clientWidth, canvas.clientHeight) || 460
      W = canvas.clientWidth; H = canvas.clientHeight
      canvas.width = W * DPR; canvas.height = H * DPR
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0)
      R = s * 0.42; cx = W / 2; cy = H / 2
    }

    // land dots
    const landPts = []
    for (let lat = -82; lat <= 82; lat += 3.6) {
      const step = Math.max(3.4, 3.4 / Math.max(0.18, Math.cos(lat * D2R)))
      for (let lon = -180; lon < 180; lon += step) {
        if (isLand(lat, lon)) landPts.push(toVec(lat, lon))
      }
    }
    // cities + great-circle path
    const cities = GEO_PHOTOS.map((p) => toVec(p.loc.lat, p.loc.lon))
    const pathPts = [], segEnd = []
    for (let i = 0; i < cities.length - 1; i++) {
      if (i === 0) pathPts.push(cities[0])
      for (let j = 1; j <= 40; j++) pathPts.push(slerp(cities[i], cities[i + 1], j / 40))
      segEnd.push(pathPts.length)
    }

    // grid (meridians + parallels)
    const grid = []
    for (let lon = -150; lon <= 180; lon += 30) { const line = []; for (let lat = -80; lat <= 80; lat += 5) line.push(toVec(lat, lon)); grid.push(line) }
    for (let lat = -60; lat <= 60; lat += 30) { const line = []; for (let lon = -180; lon <= 180; lon += 5) line.push(toVec(lat, lon)); grid.push(line) }

    resize(); addEventListener('resize', resize)

    let alpha = -78 * D2R, beta = 0.35 // current rotation (spin, tilt)
    let tAlpha = alpha, tBeta = beta, autoR = true, dragT = 0, pulse = 0, visible = true
    let revealEnd = 0, cometT = 0, curGi = -1
    let dragging = false, px = 0, py = 0

    const project = (v) => {
      const sa = Math.sin(alpha), ca = Math.cos(alpha)
      const x1 = v.x * ca + v.z * sa, z1 = -v.x * sa + v.z * ca, y1 = v.y
      const sb = Math.sin(beta), cb = Math.cos(beta)
      const y2 = y1 * cb - z1 * sb, z2 = y1 * sb + z1 * cb
      return { sx: cx + x1 * R, sy: cy - y2 * R, z: z2 }
    }

    const focus = (lat, lon, gi) => {
      autoR = false; dragT = 0
      tBeta = Math.max(-1.2, Math.min(1.2, lat * D2R))
      // shortest-path unwrap for alpha
      const goal = -lon * D2R
      let d = ((goal - alpha + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI
      tAlpha = alpha + d
      if (gi !== undefined && gi >= 0) { curGi = gi; revealEnd = segEnd[Math.min(gi, segEnd.length - 1)] || pathPts.length }
    }
    apiRef.current = { focus, auto: () => { autoR = true } }
    if (active) focus(active.lat, active.lon, active.geoIndex)

    // drag
    canvas.addEventListener('pointerdown', (e) => { dragging = true; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing' })
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return
      alpha += (e.clientX - px) * 0.006; beta = Math.max(-1.2, Math.min(1.2, beta + (e.clientY - py) * 0.006))
      tAlpha = alpha; tBeta = beta; px = e.clientX; py = e.clientY; dragT = Date.now(); autoR = false
    })
    const end = () => { dragging = false; canvas.style.cursor = 'grab' }
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end); canvas.addEventListener('pointerleave', end)
    canvas.style.cursor = 'grab'; canvas.style.touchAction = 'pan-y'

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0.01 })
    io.observe(canvas)
    const onVis = () => { visible = !document.hidden }
    document.addEventListener('visibilitychange', onVis)

    let raf
    const draw = () => {
      raf = requestAnimationFrame(draw)
      if (!visible) return
      pulse += 0.045
      const recent = Date.now() - dragT < 2500
      if (dragging || recent) { /* user */ }
      else if (autoR) { alpha += 0.0016; beta += (0 - beta) * 0.02 }
      else { alpha += (tAlpha - alpha) * 0.06; beta += (tBeta - beta) * 0.06 }

      ctx.clearRect(0, 0, W, H)

      // atmosphere glow
      const glow = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.18)
      glow.addColorStop(0, 'rgba(90,176,255,0.22)'); glow.addColorStop(1, 'rgba(90,176,255,0)')
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R * 1.18, 0, 6.28); ctx.fill()

      // ocean sphere
      const oc = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R)
      oc.addColorStop(0, '#13386e'); oc.addColorStop(0.6, '#0c2649'); oc.addColorStop(1, '#071831')
      ctx.fillStyle = oc; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.28); ctx.fill()

      // clip to sphere
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.28); ctx.clip()

      // grid
      ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1
      for (const line of grid) {
        ctx.beginPath(); let pen = false
        for (const v of line) { const p = project(v); if (p.z > 0.02) { if (pen) ctx.lineTo(p.sx, p.sy); else { ctx.moveTo(p.sx, p.sy); pen = true } } else pen = false }
        ctx.stroke()
      }

      // land dots
      for (const v of landPts) {
        const p = project(v)
        if (p.z <= 0.02) continue
        const sh = 0.35 + 0.65 * p.z
        ctx.fillStyle = `rgba(${Math.round(74 * sh + 20)}, ${Math.round(150 * sh + 30)}, ${Math.round(96 * sh + 20)}, ${0.55 + 0.4 * p.z})`
        const s = 1.4 + 1.2 * p.z
        ctx.fillRect(p.sx - s / 2, p.sy - s / 2, s, s)
      }

      // travel path
      if (revealEnd > 1) {
        ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(90,176,255,0.9)'; ctx.shadowColor = 'rgba(90,176,255,0.8)'; ctx.shadowBlur = 6
        ctx.beginPath(); let pen = false
        for (let i = 0; i < revealEnd && i < pathPts.length; i++) {
          const p = project(pathPts[i])
          if (p.z > 0.02) { if (pen) ctx.lineTo(p.sx, p.sy); else { ctx.moveTo(p.sx, p.sy); pen = true } } else pen = false
        }
        ctx.stroke(); ctx.shadowBlur = 0
      }

      // city pins — show all revealed up to the current city
      let maxCity = revealEnd > 0 ? 0 : -1
      for (let k = 0; k < segEnd.length; k++) if (segEnd[k] <= revealEnd) maxCity = k + 1
      cities.forEach((v, i) => {
        if (i > maxCity && i !== curGi) return
        const p = project(v)
        if (p.z <= 0.02) return
        if (i === curGi) {
          const rr = 6 + 3 * Math.sin(pulse)
          ctx.strokeStyle = `rgba(243,220,165,${0.5 + 0.4 * Math.sin(pulse)})`; ctx.lineWidth = 2
          ctx.beginPath(); ctx.arc(p.sx, p.sy, rr, 0, 6.28); ctx.stroke()
          ctx.fillStyle = '#f3dca5'; ctx.beginPath(); ctx.arc(p.sx, p.sy, 3.5, 0, 6.28); ctx.fill()
        } else {
          ctx.fillStyle = 'rgba(90,176,255,0.9)'; ctx.beginPath(); ctx.arc(p.sx, p.sy, 2.4, 0, 6.28); ctx.fill()
        }
      })

      // comet
      if (revealEnd > 2) {
        cometT += Math.max(1, revealEnd / 460); if (cometT >= revealEnd) cometT = 0
        const cp = project(pathPts[Math.min(pathPts.length - 1, Math.floor(cometT))])
        if (cp.z > 0.02) {
          ctx.fillStyle = 'rgba(205,236,255,0.95)'; ctx.shadowColor = 'rgba(120,200,255,0.9)'; ctx.shadowBlur = 12
          ctx.beginPath(); ctx.arc(cp.sx, cp.sy, 3 + Math.sin(pulse * 2.5), 0, 6.28); ctx.fill(); ctx.shadowBlur = 0
        }
      }

      ctx.restore()

      // limb shading for sphere depth
      const limb = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R)
      limb.addColorStop(0, 'rgba(0,0,0,0)'); limb.addColorStop(1, 'rgba(0,0,0,0.45)')
      ctx.fillStyle = limb; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.28); ctx.fill()
    }
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return <canvas ref={ref} style={{ width: '100%', maxWidth: 560, aspectRatio: '1' }} />
}
