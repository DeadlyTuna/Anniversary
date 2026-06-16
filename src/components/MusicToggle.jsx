import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

// Plays /public/music.mp3 if the user drops one in. Gracefully shows a hint if absent.
export default function MusicToggle() {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [available, setAvailable] = useState(true)

  useEffect(() => {
    const url = `${import.meta.env.BASE_URL}music.mp3`
    fetch(url, { method: 'HEAD' }).then((r) => setAvailable(r.ok)).catch(() => setAvailable(false))
  }, [])

  const toggle = async () => {
    const a = audioRef.current
    if (!a) return
    if (playing) { a.pause(); setPlaying(false) }
    else {
      try { a.volume = 0; await a.play(); setPlaying(true); fade(a, 0.55, 1) }
      catch { setAvailable(false) }
    }
  }
  const fade = (a, to, dir) => {
    const step = () => {
      a.volume = Math.max(0, Math.min(1, a.volume + 0.04 * dir))
      if ((dir > 0 && a.volume < to) || (dir < 0 && a.volume > to)) requestAnimationFrame(step)
    }
    step()
  }

  return (
    <motion.button
      onClick={toggle}
      className="clickable"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 2.4, duration: 0.6 }}
      title={available ? (playing ? 'Pause music' : 'Play music') : 'Add music.mp3 to /public to enable'}
      style={S.btn}
    >
      <audio ref={audioRef} src={`${import.meta.env.BASE_URL}music.mp3`} loop preload="none" />
      <div style={S.bars}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} style={{
            ...S.bar,
            animation: playing ? `eq 0.9s ease ${i * 0.12}s infinite alternate` : 'none',
            height: playing ? undefined : 5,
          }} />
        ))}
      </div>
      <style>{`@keyframes eq { from { height: 4px } to { height: 16px } }`}</style>
    </motion.button>
  )
}

const S = {
  btn: {
    position: 'fixed', bottom: 24, right: 24, zIndex: 900,
    width: 52, height: 52, borderRadius: '50%', border: '1px solid var(--faint)',
    background: 'rgba(15,9,21,0.7)', backdropFilter: 'blur(10px)',
    display: 'grid', placeItems: 'center', color: 'var(--gold)',
    boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
  },
  bars: { display: 'flex', alignItems: 'center', gap: 3, height: 18 },
  bar: { width: 3, height: 5, background: 'var(--gold)', borderRadius: 2, display: 'block' },
}
