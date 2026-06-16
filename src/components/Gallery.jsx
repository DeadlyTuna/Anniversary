import { motion } from 'framer-motion'
import { UNDATED } from '../data'

export default function Gallery({ onOpen }) {
  return (
    <section style={S.section}>
      <motion.div style={S.head}
        initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.7 }}>
        <p className="section-label">More Memories</p>
        <h2 className="section-title">Moments in <em>Time</em></h2>
      </motion.div>
      <div className="mosaic" style={S.mosaic}>
        {UNDATED.map((p, i) => (
          <motion.div key={p.file} className="clickable mosaic-item" style={S.item}
            onClick={() => onOpen?.(i, 'mosaic')}
            initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6, delay: (i % 3) * 0.08 }}>
            <img src={p.src} alt={p.title || 'Memory'} loading="lazy" decoding="async" style={S.img} />
            {p.title && <div className="mosaic-caption" style={S.caption}>{p.title}</div>}
          </motion.div>
        ))}
      </div>
    </section>
  )
}

const S = {
  section: { padding: '7rem 2rem', maxWidth: 1240, margin: '0 auto' },
  head: { textAlign: 'center', marginBottom: '3rem' },
  mosaic: { columnCount: 3, columnGap: '1rem' },
  item: { position: 'relative', breakInside: 'avoid', marginBottom: '1rem', borderRadius: 10, overflow: 'hidden', cursor: 'pointer', background: 'var(--bg-soft)' },
  img: { width: '100%', transition: 'transform 0.6s ease, filter 0.4s', filter: 'brightness(0.92)' },
  caption: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: '2rem 1.1rem 1rem', fontSize: '1.15rem', color: 'var(--ink)', background: 'linear-gradient(transparent, rgba(0,0,0,0.75))' },
}
