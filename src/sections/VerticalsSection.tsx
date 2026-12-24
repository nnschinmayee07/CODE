import { useState } from 'react';
import { motion } from 'framer-motion';
import { VERTICALS } from '../data/clubData';

export function VerticalsSection() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  return (
    <section
      id="domains"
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
            marginBottom: 'clamp(3rem, 6vw, 5rem)',
          }}
        >
          <div>
            <span className="mono-label">[ 02 // WHAT_WE_DO ]</span>
            <h2
              style={{
                marginTop: '1rem',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 'clamp(2.4rem, 5.5vw, 4.8rem)',
                lineHeight: 0.95,
                textTransform: 'uppercase',
              }}
            >
              Core <span style={{ color: 'var(--green)' }}>Domains.</span>
            </h2>
          </div>
          <p className="mono-dim" style={{ maxWidth: 340, lineHeight: 1.6 }}>
            FOUR PILLARS DRIVING EVERY BUILD SPRINT, LAB SESSION, AND CAMPUS RELEASE.
          </p>
        </div>

        {/* Alternating Zigzag 01–04 Layout */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(3rem, 6vw, 5.5rem)' }}>
          {VERTICALS.map((item, idx) => {
            const isReversed = idx % 2 === 1;
            const isActive = activeIdx === idx;

            return (
              <motion.article
                key={item.number}
                initial={{ opacity: 0, y: 34 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.28 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx(null)}
                data-cursor="interactive"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                  gap: 'clamp(1.5rem, 4vw, 4rem)',
                  alignItems: 'center',
                  paddingBlock: 'clamp(2rem, 3.5vw, 3rem)',
                  borderTop: `1px solid ${isActive ? 'var(--green)' : 'var(--white-18)'}`,
                  transition: 'border-color 0.3s ease',
                }}
              >
                {/* Monumental Numeral (transitions outline -> solid #66FF00 on hover/view) */}
                <div
                  style={{
                    order: isReversed ? 2 : 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isReversed ? 'flex-end' : 'flex-start',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: 'clamp(4.6rem, 11vw, 9.5rem)',
                      lineHeight: 0.85,
                      color: isActive ? 'var(--green)' : 'transparent',
                      WebkitTextStroke: '2px var(--green)',
                      transition: 'color 0.35s var(--ease-out-expo), text-shadow 0.35s ease',
                      textShadow: isActive ? '0 0 36px rgba(102, 255, 0, 0.32)' : 'none',
                      userSelect: 'none',
                    }}
                  >
                    {item.number}
                  </span>
                  <span className="mono-dim" style={{ marginTop: '0.75rem' }}>
                    [ {item.code} ]
                  </span>
                </div>

                {/* Content Block */}
                <div
                  style={{
                    order: isReversed ? 1 : 2,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.15rem',
                  }}
                >
                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 700,
                      fontSize: 'clamp(1.85rem, 3.4vw, 2.85rem)',
                      lineHeight: 1.05,
                      textTransform: 'uppercase',
                      color: isActive ? 'var(--green)' : 'var(--white)',
                      transition: 'color 0.3s ease',
                    }}
                  >
                    {item.title}
                  </h3>

                  <div
                    style={{
                      width: isActive ? 120 : 64,
                      height: 3,
                      background: 'var(--green)',
                      transition: 'width 0.35s var(--ease-out-expo)',
                    }}
                  />

                  <p style={{ color: 'var(--white-70)', lineHeight: 1.72, maxWidth: 540 }}>
                    {item.description}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.4rem' }}>
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          padding: '0.32rem 0.65rem',
                          border: `1px solid ${isActive ? 'var(--green-60)' : 'var(--white-18)'}`,
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.66rem',
                          letterSpacing: '0.12em',
                          color: isActive ? 'var(--green)' : 'var(--white-70)',
                          transition: 'all 0.25s ease',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
