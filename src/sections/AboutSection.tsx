import { motion } from 'framer-motion';
import { BRAND, STATS } from '../data/clubData';

export function AboutSection() {
  return (
    <section
      id="about"
      style={{
        paddingBlock: 'var(--section-y)',
        borderBottom: '1px solid var(--white-12)',
        position: 'relative',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 'clamp(2.5rem, 6vw, 5.5rem)',
            alignItems: 'start',
          }}
        >
          {/* Left Manifesto Header */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="mono-label">[ 01 // INSIDE_CODE_CLUB ]</span>
            <h2
              style={{
                marginTop: '1.25rem',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 'clamp(2.3rem, 5.2vw, 4.4rem)',
                lineHeight: 0.96,
                letterSpacing: '-0.025em',
                textTransform: 'uppercase',
              }}
            >
              Built by <span style={{ color: 'var(--green)' }}>students</span> who prefer shipping
              over slides.
            </h2>
          </motion.div>

          {/* Right Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1.4rem',
              paddingTop: 'clamp(0rem, 2.5vw, 2.4rem)',
            }}
          >
            <p style={{ fontSize: 'clamp(1.02rem, 1.5vw, 1.18rem)', color: 'var(--white)', lineHeight: 1.65 }}>
              {BRAND.tagline} Code Club MLRIT is the campus launchpad for engineers, problem
              solvers, AI explorers, open-source contributors, and creative technologists.
            </p>
            <p style={{ fontSize: '0.98rem', color: 'var(--white-70)', lineHeight: 1.72 }}>
              You don&apos;t need to know everything before walking into the lab. Bring curiosity,
              an unsolved problem, or a wild prototype — our peer mentors, weekly sessions,
              contests, and build nights take care of the momentum.
            </p>
            <div
              style={{
                borderLeft: '2px solid var(--green)',
                paddingLeft: '1.2rem',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem',
                color: 'var(--green)',
                letterSpacing: '0.06em',
              }}
            >
              // CODE · ALGORITHMS · AI/ML · SYSTEMS · WEBGL · OPEN SOURCE
            </div>
          </motion.div>
        </div>

        {/* High-Contrast Brutalist Stats Strip */}
        <div
          style={{
            marginTop: 'clamp(3.5rem, 7vw, 5.5rem)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            borderTop: '1px solid var(--white-18)',
            borderBottom: '1px solid var(--white-18)',
          }}
        >
          {STATS.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, delay: idx * 0.08 }}
              style={{
                padding: 'clamp(1.75rem, 3.5vw, 2.75rem) 1.5rem',
                borderRight: '1px solid var(--white-12)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 'clamp(2.4rem, 4.5vw, 3.8rem)',
                  lineHeight: 1,
                  color: idx % 2 === 0 ? 'var(--green)' : 'var(--white)',
                }}
              >
                {stat.value}
              </span>
              <span className="mono-dim">{stat.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
