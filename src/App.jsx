import { useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { useLenis } from './hooks/useLenis'
import { PHOTOS, UNDATED, NAMES } from './data'

import Preloader from './components/Preloader'
import Petals from './components/Petals'
import CustomCursor from './components/CustomCursor'
import MusicToggle from './components/MusicToggle'
import Hero from './components/Hero'
import Stats from './components/Stats'
import Slideshow from './components/Slideshow'
import Journey from './components/Journey'
import Gallery from './components/Gallery'
import Finale from './components/Finale'
import Lightbox from './components/Lightbox'
import NavDots from './components/NavDots'
import ErrorBoundary from './components/ErrorBoundary'

export default function App() {
  const [started, setStarted] = useState(false)
  useLenis()

  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })

  // lightbox state
  const [lb, setLb] = useState({ list: [], index: null })
  const openLightbox = (i, source) => {
    setLb({ list: source === 'timeline' ? PHOTOS : UNDATED, index: i })
  }
  const navLightbox = (d) => setLb((s) => ({ ...s, index: (s.index + d + s.list.length) % s.list.length }))
  const closeLightbox = () => setLb((s) => ({ ...s, index: null }))

  return (
    <>
      <Preloader onDone={() => setStarted(true)} />
      <Petals />
      <CustomCursor />
      <MusicToggle />
      <NavDots />

      <motion.div style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: 3, transformOrigin: '0%',
        background: 'linear-gradient(90deg, var(--gold), var(--rose))', zIndex: 2000,
        boxShadow: '0 0 12px rgba(216,180,106,0.6)', scaleX,
      }} />

      <main style={{ position: 'relative', zIndex: 1 }}>
        <section id="sec-hero"><ErrorBoundary name="hero"><Hero started={started} /></ErrorBoundary></section>
        <section id="sec-stats"><ErrorBoundary name="stats"><Stats /></ErrorBoundary></section>
        <section id="sec-story"><ErrorBoundary name="story"><Slideshow /></ErrorBoundary></section>
        <section id="sec-journey"><ErrorBoundary name="journey"><Journey onOpen={openLightbox} /></ErrorBoundary></section>
        <section id="sec-gallery"><ErrorBoundary name="gallery"><Gallery onOpen={openLightbox} /></ErrorBoundary></section>
        <section id="sec-finale"><ErrorBoundary name="finale"><Finale /></ErrorBoundary></section>

        <footer style={F.footer}>
          <div style={F.heart}>♥</div>
          <p style={F.msg}>{NAMES.a} &amp; {NAMES.b} · 2006 — 2026</p>
          <p style={F.sub}>Made with love</p>
        </footer>
      </main>

      <Lightbox list={lb.list} index={lb.index} onClose={closeLightbox} onNav={navLightbox} />
    </>
  )
}

const F = {
  footer: { padding: '6rem 2rem', textAlign: 'center', borderTop: '1px solid var(--faint)', background: 'radial-gradient(60% 100% at 50% 100%, rgba(124,63,99,0.18), transparent 70%)' },
  heart: { fontSize: '1.8rem', color: 'var(--rose)', marginBottom: '1rem', animation: 'heartbeat 2.4s ease infinite' },
  msg: { fontFamily: 'var(--script)', fontSize: '1.8rem', color: 'var(--gold-lt)', marginBottom: '0.6rem' },
  sub: { fontFamily: 'var(--sans)', fontSize: '0.66rem', color: 'var(--muted)', letterSpacing: '0.34em', textTransform: 'uppercase' },
}
