import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GEO_PHOTOS } from '../data'

// multiple CDN sources — try threejs.org first, then jsdelivr
const TX_SOURCES = [
  'https://threejs.org/examples/textures/planets/',
  'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures/planets/',
]

export default function Globe({ active }) {
  const mountRef = useRef(null)
  const apiRef = useRef(null)

  // react to the active location (declarative — works for any globe impl)
  useEffect(() => {
    if (!apiRef.current) return
    if (active) apiRef.current.focus(active.lat, active.lon, active.geoIndex)
    else apiRef.current.auto()
  }, [active])

  useEffect(() => {
    const mount = mountRef.current
    const size = () => Math.min(mount.clientWidth, 560)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default', failIfMajorPerformanceCaveat: false })
    renderer.setSize(size(), size()); renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    mount.appendChild(renderer.domElement)
    // don't let a transient GPU context loss throw and crash the section
    renderer.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault(), false)
    renderer.domElement.style.cursor = 'grab'
    renderer.domElement.style.touchAction = 'pan-y'

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100); camera.position.z = 3.75
    const group = new THREE.Group(); scene.add(group)

    // procedural fallback texture
    const procTex = () => {
      const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024
      const x = cv.getContext('2d')
      const o = x.createLinearGradient(0, 0, 0, 1024)
      o.addColorStop(0, '#0a1a30'); o.addColorStop(.5, '#0e2547'); o.addColorStop(1, '#0a1a30')
      x.fillStyle = o; x.fillRect(0, 0, 2048, 1024); x.fillStyle = '#16331f'
      ;[[200, 180, 280, 240], [180, 240, 200, 80], [360, 200, 80, 140], [320, 420, 120, 240], [840, 160, 160, 120], [860, 200, 120, 100], [860, 300, 200, 320], [1000, 140, 500, 280], [1020, 200, 480, 200], [1360, 540, 200, 160], [360, 80, 120, 100]]
        .forEach(([a, b, w, h]) => { x.beginPath(); x.ellipse(a + w / 2, b + h / 2, w / 2, h / 2, 0, 0, 6.28); x.fill() })
      return new THREE.CanvasTexture(cv)
    }

    const mat = new THREE.MeshPhongMaterial({ map: procTex(), shininess: 18, specular: new THREE.Color(0x223344) })
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), mat); group.add(earth)

    const loader = new THREE.TextureLoader(); loader.setCrossOrigin('anonymous')
    // try loading from each CDN source in order
    const loadTex = (file, onOk) => {
      const tryNext = (i) => {
        if (i >= TX_SOURCES.length) return
        loader.load(TX_SOURCES[i] + file, onOk, undefined, () => tryNext(i + 1))
      }
      tryNext(0)
    }
    loadTex('earth_atmos_2048.jpg', (t) => { mat.map = t; mat.needsUpdate = true })
    loadTex('earth_specular_2048.jpg', (t) => { mat.specularMap = t; mat.specular = new THREE.Color(0x777777); mat.shininess = 28; mat.needsUpdate = true })

    const clouds = new THREE.Mesh(new THREE.SphereGeometry(1.012, 64, 64), new THREE.MeshPhongMaterial({ transparent: true, opacity: 0, depthWrite: false }))
    group.add(clouds)
    loadTex('earth_clouds_1024.png', (t) => { clouds.material.map = t; clouds.material.opacity = 0.32; clouds.material.needsUpdate = true })

    scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.09, 64, 64), new THREE.ShaderMaterial({
      transparent: true, side: THREE.BackSide,
      vertexShader: 'varying vec3 n; void main(){ n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 n; void main(){ float i=pow(0.72-dot(n,vec3(0,0,1)),3.5); gl_FragColor=vec4(0.35,0.6,1.,1.)*i*0.75; }',
    })))

    scene.add(new THREE.AmbientLight(0x445577, 1.3))
    const sun = new THREE.DirectionalLight(0xfff6e8, 2.8); sun.position.set(5, 3, 5); scene.add(sun)
    const fillL = new THREE.DirectionalLight(0x223355, 0.5); fillL.position.set(-5, -2, -4); scene.add(fillL)

    const ll2v = (lat, lon, r = 1) => {
      const ph = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180
      return new THREE.Vector3(-r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th))
    }
    const geo = GEO_PHOTOS
    const slerp = (a, b, t) => {
      const d = Math.min(1, Math.max(-1, a.dot(b))), an = Math.acos(d)
      if (an < 1e-4) return a.clone().lerp(b, t).normalize()
      return a.clone().multiplyScalar(Math.sin((1 - t) * an) / Math.sin(an)).add(b.clone().multiplyScalar(Math.sin(t * an) / Math.sin(an)))
    }
    const arc = (la, lb, n = 64) => {
      const v1 = ll2v(la.lat, la.lon).normalize(), v2 = ll2v(lb.lat, lb.lon).normalize()
      const dist = Math.acos(Math.min(1, v1.dot(v2))), mh = Math.min(0.22, dist * 0.45), out = []
      for (let i = 0; i <= n; i++) { const t = i / n, p = slerp(v1, v2, t); out.push(p.multiplyScalar(1.004 + mh * Math.sin(t * Math.PI))) }
      return out
    }
    const allPts = [], segEnd = []
    for (let i = 0; i < geo.length - 1; i++) {
      if (i === 0) allPts.push(ll2v(geo[0].loc.lat, geo[0].loc.lon, 1.004))
      arc(geo[i].loc, geo[i + 1].loc).forEach((p, j) => { if (j > 0 || i === 0) allPts.push(p) })
      segEnd.push(allPts.length)
    }
    const pathGeo = new THREE.BufferGeometry().setFromPoints(allPts); pathGeo.setDrawRange(0, 0)
    const pathLine = new THREE.Line(pathGeo, new THREE.LineBasicMaterial({ color: 0x5ab0ff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }))
    group.add(pathLine)
    const glowGeo = new THREE.BufferGeometry().setFromPoints(allPts); glowGeo.setDrawRange(0, 0)
    const glowLine = new THREE.Line(glowGeo, new THREE.LineBasicMaterial({ color: 0x9fd4ff, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }))
    group.add(glowLine)

    const dotG = new THREE.SphereGeometry(0.013, 10, 10)
    const dots = geo.map((p) => {
      const d = new THREE.Mesh(dotG, new THREE.MeshBasicMaterial({ color: 0x5ab0ff, transparent: true, opacity: 0.8 }))
      d.position.copy(ll2v(p.loc.lat, p.loc.lon, 1.006)); d.visible = false; group.add(d); return d
    })
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 16), new THREE.MeshBasicMaterial({ color: 0xd8b46a })); pin.visible = false; group.add(pin)
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.046, 32), new THREE.MeshBasicMaterial({ color: 0xf3dca5, side: THREE.DoubleSide, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }))
    ring.visible = false; group.add(ring)

    // comet that traces along the revealed journey path
    const comet = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 12), new THREE.MeshBasicMaterial({ color: 0xcdecff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }))
    comet.visible = false; group.add(comet)
    const cometGlow = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), new THREE.MeshBasicMaterial({ color: 0x5ab0ff, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }))
    comet.add(cometGlow)

    let autoR = true, pulse = 0, dragT = 0, visible = true, revealEnd = 0, cometT = 0
    let dragging = false, px = 0, py = 0

    // Target orientation that brings a lat/lon to face the camera (north stays up).
    const AXIS_Y = new THREE.Vector3(0, 1, 0), AXIS_X = new THREE.Vector3(1, 0, 0)
    const targetQuat = new THREE.Quaternion()
    const computeTargetQuat = (lat, lon, out) => {
      const dir = ll2v(lat, lon, 1).normalize()
      const yaw = Math.atan2(-dir.x, dir.z)
      const pitch = Math.asin(Math.max(-1, Math.min(1, dir.y)))
      const qy = new THREE.Quaternion().setFromAxisAngle(AXIS_Y, yaw)
      const qx = new THREE.Quaternion().setFromAxisAngle(AXIS_X, pitch)
      return out.copy(qx.multiply(qy))
    }
    computeTargetQuat(20, 78, targetQuat) // sensible default (India)

    const revealTo = (gi) => {
      if (gi < 0) return
      const e = segEnd[Math.min(gi, segEnd.length - 1)] || allPts.length
      pathGeo.setDrawRange(0, e); glowGeo.setDrawRange(0, e)
      revealEnd = e
      dots.forEach((d, i) => { d.visible = i <= gi })
    }
    const focus = (lat, lon, gi) => {
      autoR = false; dragT = 0
      computeTargetQuat(lat, lon, targetQuat)
      const pos = ll2v(lat, lon, 1.006); pin.position.copy(pos); pin.visible = true
      ring.position.copy(pos); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize()); ring.visible = true
      if (gi !== undefined) revealTo(gi)
    }
    apiRef.current = { focus, auto: () => { autoR = true } }
    if (active) focus(active.lat, active.lon, active.geoIndex) // apply current location on (re)mount

    const el = renderer.domElement
    el.addEventListener('pointerdown', (e) => { dragging = true; px = e.clientX; py = e.clientY; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing' })
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return
      const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY
      group.rotation.y += dx * 0.006
      group.rotation.x = Math.max(-1, Math.min(1, group.rotation.x + dy * 0.006))
      dragT = Date.now(); autoR = false
    })
    const endDrag = () => { dragging = false; el.style.cursor = 'grab' }
    el.addEventListener('pointerup', endDrag); el.addEventListener('pointercancel', endDrag); el.addEventListener('pointerleave', endDrag)

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0.01 })
    io.observe(renderer.domElement)
    const onVis = () => { visible = !document.hidden }
    document.addEventListener('visibilitychange', onVis)

    let raf
    const animate = () => {
      raf = requestAnimationFrame(animate)
      if (!visible) return
      pulse += 0.045; clouds.rotation.y += 0.0003
      const recent = Date.now() - dragT < 2500
      if (dragging || recent) { /* user controls */ }
      else if (autoR) { group.rotation.y += 0.0011 }
      else { group.quaternion.slerp(targetQuat, 0.07) }
      if (ring.visible) { const s = 1 + 0.45 * Math.sin(pulse); ring.scale.set(s, s, s); ring.material.opacity = 0.65 + 0.35 * Math.sin(pulse) }
      if (revealEnd > 2) {
        comet.visible = true
        cometT += Math.max(1, revealEnd / 460)
        if (cometT >= revealEnd) cometT = 0
        comet.position.copy(allPts[Math.min(allPts.length - 1, Math.floor(cometT))])
        const cs = 1 + 0.4 * Math.sin(pulse * 2.5); comet.scale.set(cs, cs, cs)
      } else { comet.visible = false }
      renderer.render(scene, camera)
    }
    raf = requestAnimationFrame(animate)

    const onResize = () => renderer.setSize(size(), size())
    addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={mountRef} style={{ width: '100%', maxWidth: 560, aspectRatio: '1', display: 'grid', placeItems: 'center' }} />
}
