import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { fmtDate } from '../data'

export default function Lightbox({ list, index, onClose, onNav }) {
  const open = index !== null && index >= 0
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') onNav(1)
      else if (e.key === 'ArrowLeft') onNav(-1)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open, onClose, onNav])

  let tx = 0
  const onTouchStart = (e) => { tx = e.touches[0].clientX }
  const onTouchEnd = (e) => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) onNav(dx < 0 ? 1 : -1) }

  const item = open ? list[index] : null
  return (
    <AnimatePresence>
      {open && (
        <motion.div style={S.wrap} className="clickable"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
          onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <button style={S.close} className="clickable" onClick={onClose} title="Close (Esc)">✕</button>
          <button style={{ ...S.nav, left: '2rem' }} className="clickable" onClick={() => onNav(-1)} title="Previous (←)">❮</button>
          <motion.img key={item.src} src={item.src} alt="Memory" style={S.img}
            initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }} />
          <button style={{ ...S.nav, right: '2rem' }} className="clickable" onClick={() => onNav(1)} title="Next (→)">❯</button>
          <div style={S.caption}>
            {item.title && <div style={S.capTitle}>{item.title}</div>}
            {(item.date || item.loc) && (
              <div>{item.date && <b className="gold-text">{fmtDate(item.date)}</b>}{item.loc ? ' · ' + item.loc.name : ''}</div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const S = {
  wrap: { position: 'fixed', inset: 0, zIndex: 5000, background: 'rgba(5,3,8,0.94)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  img: { maxWidth: '88vw', maxHeight: '84vh', objectFit: 'contain', borderRadius: 6, boxShadow: '0 30px 100px rgba(0,0,0,0.8)' },
  nav: { position: 'fixed', top: '50%', transform: 'translateY(-50%)', width: 54, height: 54, borderRadius: '50%', background: 'rgba(255,255,255,0.07)', border: '1px solid var(--faint)', color: 'var(--ink)', fontSize: '1.3rem', cursor: 'pointer', display: 'grid', placeItems: 'center', zIndex: 5001 },
  close: { position: 'fixed', top: '1.5rem', right: '2rem', fontSize: '1.6rem', color: 'var(--muted)', cursor: 'pointer', zIndex: 5001, background: 'none', border: 'none' },
  caption: { position: 'fixed', bottom: '1.4rem', left: '50%', transform: 'translateX(-50%)', fontFamily: 'var(--sans)', fontSize: '0.74rem', letterSpacing: '0.16em', color: 'var(--muted)', textAlign: 'center' },
  capTitle: { fontFamily: 'var(--serif)', fontSize: '1.4rem', color: 'var(--ink)', letterSpacing: '0.02em', marginBottom: '0.4rem' },
}
