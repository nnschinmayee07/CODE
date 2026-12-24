import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, MapPin, Minus, Plus } from 'lucide-react';
import { EVENTS, EventCategory } from '../data/clubData';
import { sound } from '../utils/sound';

const FILTERS: EventCategory[] = ['ALL', 'UPCOMING', 'FLAGSHIP', 'WORKSHOP'];

export function EventsSection() {
  const [filter, setFilter] = useState<EventCategory>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(EVENTS[0].id);

  const visibleEvents =
    filter === 'ALL' ? EVENTS : EVENTS.filter((ev) => ev.category === filter);

  return (
    <section
      id="events"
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
            gap: '2rem',
            marginBottom: 'clamp(2.5rem, 5vw, 4rem)',
          }}
        >
          <div>
            <span className="mono-label">[ 03 // EVENTS_LOG ]</span>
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
              Our <span style={{ color: 'var(--green)' }}>Events</span> define our brand.
            </h2>
          </div>

          {/* Filter Tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {FILTERS.map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setFilter(tab);
                  }}
                  style={{
                    padding: '0.5rem 0.9rem',
                    border: `1px solid ${active ? 'var(--green)' : 'var(--white-18)'}`,
                    background: active ? 'var(--green)' : 'transparent',
                    color: active ? 'var(--black)' : 'var(--white-70)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.7rem',
                    fontWeight: active ? 700 : 500,
                    letterSpacing: '0.12em',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Brutalist Expandable Rows (Zero Generic Rounded Cards) */}
        <div style={{ borderTop: '1px solid var(--white-18)' }}>
          {visibleEvents.map((ev) => {
            const isOpen = expandedId === ev.id;
            return (
              <div
                key={ev.id}
                style={{
                  borderBottom: `1px solid ${isOpen ? 'var(--green-60)' : 'var(--white-18)'}`,
                  background: isOpen ? 'var(--green-04)' : 'transparent',
                  transition: 'background 0.25s ease, border-color 0.25s ease',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setExpandedId(isOpen ? null : ev.id);
                  }}
                  style={{
                    width: '100%',
                    display: 'grid',
                    gridTemplateColumns: '64px 1fr auto auto',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: 'clamp(1.3rem, 2.5vw, 1.9rem) 0.5rem',
                    textAlign: 'left',
                  }}
                >
                  <span className="mono-label">{ev.index}</span>

                  <div>
                    <div
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 700,
                        fontSize: 'clamp(1.15rem, 2.4vw, 1.75rem)',
                        letterSpacing: '0.01em',
                        color: isOpen ? 'var(--green)' : 'var(--white)',
                        textTransform: 'uppercase',
                      }}
                    >
                      {ev.title}
                    </div>
                  </div>

                  <span
                    className="mono-dim"
                    style={{
                      display: 'inline-block',
                      padding: '0.28rem 0.65rem',
                      border: `1px solid ${ev.category === 'UPCOMING' ? 'var(--green-40)' : 'var(--white-18)'}`,
                      color: ev.category === 'UPCOMING' ? 'var(--green)' : 'var(--white-70)',
                    }}
                  >
                    {ev.date}
                  </span>

                  <span style={{ color: 'var(--green)', display: 'grid', placeItems: 'center' }}>
                    {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div
                        style={{
                          padding: '0 0.5rem 2rem clamp(0.5rem, 6vw, 5rem)',
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                          gap: '1.5rem',
                          alignItems: 'end',
                        }}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          <p style={{ color: 'var(--white-85)', lineHeight: 1.7 }}>
                            {ev.summary}
                          </p>
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.45rem',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.74rem',
                              color: 'var(--white-50)',
                            }}
                          >
                            <MapPin size={13} color="#66FF00" />
                            <span>{ev.venue}</span>
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            gap: '1rem',
                          }}
                        >
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                            {ev.tracks.map((tr) => (
                              <span
                                key={tr}
                                style={{
                                  padding: '0.28rem 0.6rem',
                                  border: '1px solid var(--green-40)',
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: '0.66rem',
                                  color: 'var(--green)',
                                  letterSpacing: '0.1em',
                                }}
                              >
                                {tr}
                              </span>
                            ))}
                          </div>

                          <a href="#contact" className="btn-ghost" style={{ padding: '0.65rem 1.2rem' }}>
                            <span>{ev.status}</span>
                            <ArrowUpRight size={14} />
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
