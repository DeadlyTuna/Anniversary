import { useEffect, useRef } from 'react'
import Lenis from 'lenis'

// Smooth scrolling, exposed via a ref so other components can scrollTo.
export function useLenis() {
  const lenisRef = useRef(null)
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 1 })
    lenisRef.current = lenis
    window.__lenis = lenis
    let raf
    const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); lenis.destroy(); lenisRef.current = null; if (window.__lenis === lenis) window.__lenis = null }
  }, [])
  return lenisRef
}
