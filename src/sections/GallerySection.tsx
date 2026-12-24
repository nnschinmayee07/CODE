import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { GALLERY_PLATES, GalleryPlate } from '../data/clubData';
import { sound } from '../utils/sound';

export function GallerySection() {
  const [selected, setSelected] = useState<GalleryPlate | null>(null);

  return (
    <section
      id="gallery"
      style={{
        paddingBlock: 'var(--section-y)',
        borderBottom: '1px solid var(--white-12)',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '1.5rem',
            marginBottom: 'clamp(2.5rem, 5vw, 4rem)',
          }}
        >
          <div>
            <span className="mono-label">[ 07 // ARCHIVE_FRAMES ]</span>
            <h2
              style={{
                marginTop: '1rem',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 'clamp(2.3rem, 5.2vw, 4.4rem)',
                lineHeight: 0.96,
                textTransform: 'uppercase',
              }}
            >
              Lab <span style={{ color: 'var(--green)' }}>Moments.</span>
            </h2>
          </div>
          <span className="mono-dim">[ CLICK ANY FRAME TO INSPECT ]</span>
        </div>

        {/* Asymmetric Editorial Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1.25rem',
          }}
        >
          {GALLERY_PLATES.map((plate, idx) => (
            <motion.button
              key={plate.id}
              type="button"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: idx * 0.06 }}
              onClick={() => {
                sound.playClick();
                setSelected(plate);
              }}
              data-cursor="interactive"
              className="gallery-plate"
              style={{
                position: 'relative',
                aspectRatio: plate.aspect === 'wide' ? '16 / 10' : plate.aspect === 'tall' ? '4 / 5' : '1 / 1',
                border: '1px solid var(--white-18)',
                background: 'var(--black)',
                overflow: 'hidden',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                textAlign: 'left',
                transition: 'border-color 0.25s ease',
                gridColumn: plate.aspect === 'wide' ? 'span 1' : 'span 1',
              }}
            >
              {/* Wireframe Blueprint Backdrop */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundImage:
                    'linear-gradient(var(--green-08) 1px, transparent 1px), linear-gradient(90deg, var(--green-08) 1px, transparent 1px)',
                  backgroundSize: '32px 32px',
                  opacity: 0.7,
                }}
              />
              <div className="crt-scanlines" style={{ position: 'absolute', inset: 0, opacity: 0.22 }} />

              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  justifyContent: 'space-between',
                  width: '100%',
                }}
              >
                <span className="mono-label">{plate.code}</span>
                <span className="mono-dim">PHOTO SLOT</span>
              </div>

              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 'clamp(1.6rem, 3vw, 2.5rem)',
                  color: 'transparent',
                  WebkitTextStroke: '1px var(--green-60)',
                  textTransform: 'uppercase',
                  alignSelf: 'center',
                }}
              >
                {plate.glyph}
              </div>

              <div style={{ position: 'relative', zIndex: 2 }}>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '1.05rem',
                    color: 'var(--white)',
                  }}
                >
                  {plate.title}
                </div>
                <div style={{ marginTop: '0.25rem', fontSize: '0.82rem', color: 'var(--white-50)' }}>
                  {plate.caption}
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 90,
              background: 'rgba(0, 0, 0, 0.92)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2rem',
            }}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: 'min(92vw, 760px)',
                border: '1px solid var(--green)',
                background: 'var(--black)',
                padding: 'clamp(1.5rem, 4vw, 2.5rem)',
                position: 'relative',
              }}
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close preview"
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  width: 36,
                  height: 36,
                  border: '1px solid var(--white-30)',
                  display: 'grid',
                  placeItems: 'center',
                  color: 'var(--green)',
                }}
              >
                <X size={16} />
              </button>

              <span className="mono-label">{selected.code} // ARCHIVE_FRAME</span>
              <div
                style={{
                  marginTop: '1.5rem',
                  aspectRatio: '16 / 9',
                  border: '1px dashed var(--green-40)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  backgroundImage:
                    'linear-gradient(var(--green-08) 1px, transparent 1px), linear-gradient(90deg, var(--green-08) 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: 'clamp(2rem, 5vw, 3.5rem)',
                    color: 'var(--green)',
                  }}
                >
                  {selected.glyph}
                </span>
                <span className="mono-dim">[ REPLACE WITH OFFICIAL EVENT PHOTO ]</span>
              </div>
              <h3
                style={{
                  marginTop: '1.25rem',
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.5rem',
                  textTransform: 'uppercase',
                }}
              >
                {selected.title}
              </h3>
              <p style={{ marginTop: '0.5rem', color: 'var(--white-70)' }}>{selected.caption}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .gallery-plate:hover {
          border-color: #66FF00 !important;
        }
      `}</style>
    </section>
  );
}
