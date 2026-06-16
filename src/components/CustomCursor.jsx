import { useEffect, useRef } from 'react'

// A glowing dot + trailing heart sparkles. Disabled on touch devices.
export default function CustomCursor() {
  const dot = useRef(null)
  const ring = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    document.body.classList.add('custom-cursor')
    const d = dot.current, r = ring.current
    let mx = innerWidth / 2, my = innerHeight / 2
    let rx = mx, ry = my
    let raf

    const move = (e) => {
      mx = e.clientX; my = e.clientY
      d.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`
      if (Math.random() > 0.72) sparkle(mx, my)
    }
    const follow = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18
      r.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`
      raf = requestAnimationFrame(follow)
    }
    const grow = () => r.classList.add('cc-grow')
    const shrink = () => r.classList.remove('cc-grow')

    const sparkle = (x, y) => {
      const s = document.createElement('div')
      s.textContent = '♥'
      s.className = 'cc-spark'
      s.style.left = x + 'px'; s.style.top = y + 'px'
      document.body.appendChild(s)
      setTimeout(() => s.remove(), 900)
    }

    addEventListener('mousemove', move)
    document.querySelectorAll('a, button, .clickable').forEach((el) => {
      el.addEventListener('mouseenter', grow); el.addEventListener('mouseleave', shrink)
    })
    raf = requestAnimationFrame(follow)
    return () => {
      removeEventListener('mousemove', move); cancelAnimationFrame(raf)
      document.body.classList.remove('custom-cursor')
    }
  }, [])

  return (
    <>
      <div ref={ring} className="cc-ring" />
      <div ref={dot} className="cc-dot" />
      <style>{`
        .cc-dot, .cc-ring { position: fixed; top: 0; left: 0; pointer-events: none; z-index: 10000; border-radius: 50%; }
        .cc-dot { width: 7px; height: 7px; background: var(--gold-lt); box-shadow: 0 0 10px var(--gold); }
        .cc-ring { width: 34px; height: 34px; border: 1.5px solid rgba(216,180,106,0.6);
          transition: width .25s, height .25s, background .25s, border-color .25s; }
        .cc-ring.cc-grow { width: 54px; height: 54px; background: rgba(227,167,184,0.12); border-color: var(--rose); }
        .cc-spark { position: fixed; transform: translate(-50%,-50%); pointer-events: none; z-index: 9999;
          color: var(--rose); font-size: 12px; animation: cc-fade .9s ease forwards; }
        @keyframes cc-fade { 0%{opacity:.9; transform: translate(-50%,-50%) scale(1)}
          100%{opacity:0; transform: translate(-50%,-160%) scale(.4)} }
        @media (pointer: coarse) { .cc-dot, .cc-ring { display: none; } }
      `}</style>
    </>
  )
}
