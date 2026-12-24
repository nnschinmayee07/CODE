import { TECH_ROW_ONE, TECH_ROW_TWO } from '../data/clubData';

function MarqueeTrack({
  items,
  direction,
  duration,
}: {
  items: string[];
  direction: 'left' | 'right';
  duration: number;
}) {
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <div style={{ overflow: 'hidden', width: '100%', paddingBlock: '0.85rem' }}>
      <div
        className="marquee-track"
        style={{
          display: 'flex',
          width: 'max-content',
          gap: '1.25rem',
          animation: `marquee-${direction} ${duration}s linear infinite`,
        }}
      >
        {repeated.map((tech, i) => (
          <div
            key={`${tech}-${i}`}
            data-cursor="interactive"
            style={{
              padding: '0.85rem 1.8rem',
              border: '1px solid var(--white-18)',
              background: 'var(--black)',
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(0.88rem, 1.8vw, 1.15rem)',
              fontWeight: 700,
              letterSpacing: '0.16em',
              color: i % 3 === 0 ? 'var(--green)' : 'var(--white)',
              whiteSpace: 'nowrap',
              transition: 'border-color 0.25s ease, background 0.25s ease, color 0.25s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--green)';
              e.currentTarget.style.background = 'var(--green)';
              e.currentTarget.style.color = 'var(--black)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--white-18)';
              e.currentTarget.style.background = 'var(--black)';
              e.currentTarget.style.color = i % 3 === 0 ? 'var(--green)' : 'var(--white)';
            }}
          >
            {tech}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResourcesSection() {
  return (
    <section
      id="resources"
      style={{
        paddingBlock: 'var(--section-y)',
        borderBottom: '1px solid var(--white-12)',
        overflow: 'hidden',
      }}
    >
      <div className="container" style={{ marginBottom: 'clamp(2.5rem, 5vw, 3.75rem)' }}>
        <span className="mono-label">[ 04 // STACK_&_RESOURCES ]</span>
        <div
          style={{
            marginTop: '1rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '1.5rem',
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 'clamp(2.3rem, 5.2vw, 4.4rem)',
              lineHeight: 0.96,
              textTransform: 'uppercase',
            }}
          >
            Explore our <span style={{ color: 'var(--green)' }}>Stack.</span>
          </h2>
          <p style={{ maxWidth: 420, color: 'var(--white-70)', lineHeight: 1.65 }}>
            From low-level C++ and Rust to WebGL, cloud infrastructure, and applied AI —
            curated tracks, starter repos, and peer-maintained lab notes.
          </p>
        </div>
      </div>

      {/* Dual-Row Continuous Opposite Marquee */}
      <div
        className="marquee-wrapper"
        style={{
          borderTop: '1px solid var(--white-12)',
          borderBottom: '1px solid var(--white-12)',
          paddingBlock: '1.5rem',
        }}
      >
        <MarqueeTrack items={TECH_ROW_ONE} direction="left" duration={36} />
        <MarqueeTrack items={TECH_ROW_TWO} direction="right" duration={42} />
      </div>

      <style>{`
        .marquee-wrapper:hover .marquee-track {
          animation-play-state: paused !important;
        }
      `}</style>
    </section>
  );
}
