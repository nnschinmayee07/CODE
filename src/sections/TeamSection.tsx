import { motion } from 'framer-motion';
import { TEAM_MEMBERS } from '../data/clubData';

export function TeamSection() {
  return (
    <section
      id="team"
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
            <span className="mono-label">[ 06 // CORE_COUNCIL ]</span>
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
              The <span style={{ color: 'var(--green)' }}>Crew.</span>
            </h2>
          </div>
          <span className="mono-dim">[ EDITABLE ROSTER SLOTS — src/data/clubData.ts ]</span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            borderTop: '1px solid var(--white-18)',
            borderLeft: '1px solid var(--white-18)',
          }}
        >
          {TEAM_MEMBERS.map((member, idx) => (
            <motion.div
              key={member.index}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.06 }}
              data-cursor="interactive"
              className="team-cell"
              style={{
                padding: 'clamp(1.75rem, 3vw, 2.4rem)',
                borderRight: '1px solid var(--white-18)',
                borderBottom: '1px solid var(--white-18)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '2.2rem',
                minHeight: 220,
                background: 'var(--black)',
                transition: 'background 0.25s ease, color 0.25s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="mono-label team-accent">{member.index}</span>
                <span className="mono-dim team-sub">{member.tag}</span>
              </div>

              <div>
                <div
                  className="team-name"
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '1.45rem',
                    textTransform: 'uppercase',
                    lineHeight: 1.1,
                  }}
                >
                  {member.name}
                </div>
                <div
                  className="team-sub"
                  style={{
                    marginTop: '0.45rem',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.74rem',
                    letterSpacing: '0.12em',
                    color: 'var(--white-50)',
                  }}
                >
                  {member.role} · {member.domain}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <style>{`
        .team-cell:hover {
          background: #66FF00 !important;
        }
        .team-cell:hover .team-name,
        .team-cell:hover .team-accent,
        .team-cell:hover .team-sub {
          color: #000000 !important;
        }
      `}</style>
    </section>
  );
}
