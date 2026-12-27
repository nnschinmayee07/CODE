import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { Reveal } from './Reveal';
import { scrollToHash } from './scrollToHash';
import {
  CIE_ECOSYSTEM,
  CIE_FACILITIES,
  CIE_PROGRAMS,
  CIE_SITE,
  CIE_STATS,
  CIE_STEPS,
  type CieStat,
} from '../data/cieData';

// Dotted rule between sections; `from` / `to` match the two section backgrounds.
export function CieDivider({ from, to }: { from: string; to: string }) {
  return (
    <div
      className="cie-divider"
      style={{ background: `linear-gradient(to bottom, ${from} 50%, ${to} 50%)` }}
      aria-hidden="true"
    >
      <div className="cie-divider-line" />
      <div className="cie-divider-mid">
        <span className="cie-divider-dot" />
        <span className="cie-divider-diamond" />
        <span className="cie-divider-dot" />
      </div>
      <div className="cie-divider-line" />
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function StatCard({ stat, index }: { stat: CieStat; index: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const duration = 1800 + index * 150;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(stat.value * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, stat.value, index]);

  const Icon = stat.icon;
  return (
    <Reveal delay={index * 0.08}>
      <div ref={ref} className="cie-card cie-stat">
        <div className="cie-stat-tile">
          <Icon size={22} strokeWidth={2} />
        </div>
        <div className="cie-stat-num" aria-live="polite" aria-atomic="true">
          {value}+
        </div>
        <p className="cie-stat-label">{stat.label}</p>
      </div>
    </Reveal>
  );
}

export function CieStats() {
  return (
    <section className="cie-section cie-stats" aria-label="CIE in numbers">
      <div className="cie-container">
        <div className="cie-stats-grid">
          {CIE_STATS.map((stat, index) => (
            <StatCard key={stat.label} stat={stat} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

export function CiePurpose() {
  return (
    <section id="about" className="cie-section cie-purpose">
      <div className="cie-container">
        <Reveal>
          <div className="cie-purpose-head">
            <span className="cie-tag">Our Purpose</span>
            <h2 className="cie-h2">Built on Vision, Driven by Mission</h2>
            <p className="cie-lead">
              Every idea starts somewhere — a problem you notice, a conversation with friends,
              or simply the thought: <em>“What if we tried this?”</em> CIE is a student-driven
              community of builders, designers, writers, and first-time founders who learn by
              doing. You don't have to be an expert to be part of it — you just have to be
              willing to start.
            </p>
          </div>
        </Reveal>

        <div className="cie-two-col">
          <Reveal>
            <div className="cie-card cie-vision-card">
              <div className="cie-vision-bar" />
              <h3>Our Vision</h3>
              <p>
                We want to build a culture where students are comfortable asking questions,
                exploring ideas, and taking the first step towards building something of their
                own. We want students to leave CIE with more than certificates or event memories
                — with experiences, skills, friendships, confidence, and the belief that they
                can build something meaningful.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="cie-card cie-vision-card">
              <div className="cie-vision-bar" />
              <h3>Our Mission</h3>
              <p>
                Our mission is to create opportunities for students to learn through experience
                — working on projects, workshops, products, events, and real responsibility
                across different teams. CIE is a place to try things. Some ideas will work, some
                will not, but every attempt should teach us something. That is the kind of
                learning environment we want to build.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

export function CieEcosystem() {
  return (
    <section id="verticals" className="cie-section cie-eco">
      <div className="cie-container">
        <Reveal>
          <div className="cie-center-head">
            <span className="cie-tag">What We Do</span>
            <h2 className="cie-h2">The Innovation Ecosystem</h2>
            <p className="cie-lead cie-muted">
              Good ideas rarely grow alone — they grow through conversations, feedback, teamwork,
              and people willing to help. At CIE, most of the learning happens through doing:
              microprojects, product development, workshops, hackathons, entrepreneurship, and
              media, across five active verticals that bring different skills together.
            </p>
          </div>
        </Reveal>

        <div className="cie-two-col">
          {CIE_ECOSYSTEM.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={index * 0.08}>
                <div className="cie-card cie-eco-card">
                  <div className="cie-tile">
                    <Icon size={30} strokeWidth={1.8} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

export function CieJourney() {
  const trackRef = useRef<HTMLDivElement | null>(null);

  const next = () => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: Math.min(track.clientWidth * 0.7, 260), behavior: 'smooth' });
  };

  return (
    <section className="cie-section cie-journey">
      <div className="cie-journey-blob left" aria-hidden="true" />
      <div className="cie-journey-blob right" aria-hidden="true" />
      <div className="cie-journey-dots left" aria-hidden="true" />
      <div className="cie-journey-dots right" aria-hidden="true" />

      <div className="cie-container cie-journey-inner">
        <Reveal>
          <div className="cie-center-head cie-journey-head">
            <span className="cie-tag">Your Journey</span>
            <h2 className="cie-h2">Startup Journey Timeline</h2>
            <p className="cie-lead cie-muted">
              There's no fixed journey at CIE. Most start with curiosity — you explore, find
              people to work with, try building something, make mistakes, and improve. Over
              time, that curiosity turns into bigger responsibilities and real ventures.
            </p>
          </div>
        </Reveal>

        <div className="cie-timeline">
          <div className="cie-timeline-line" aria-hidden="true" />
          {['20%', '40%', '60%', '80%'].map((left) => (
            <span key={left} className="cie-timeline-dot" style={{ left }} aria-hidden="true" />
          ))}

          <div className="cie-timeline-track" ref={trackRef}>
            <div className="cie-timeline-pad" aria-hidden="true" />
            {CIE_STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.number} className="cie-step" delay={index * 0.07}>
                  <div className="cie-step-inner">
                    <div className="cie-step-num">{step.number}</div>
                    <div className="cie-step-info">
                      <div className="cie-tile">
                        <Icon size={30} strokeWidth={1.8} />
                      </div>
                      <h3>{step.title}</h3>
                      <p>{step.description}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
            <div className="cie-timeline-pad" aria-hidden="true" />
          </div>

          <button
            type="button"
            className="cie-journey-next"
            aria-label="Next step"
            onClick={next}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

export function CiePrograms() {
  return (
    <section id="programs" className="cie-section cie-programs">
      <div className="cie-container">
        <Reveal>
          <div className="cie-split-head center">
            <div>
              <span className="cie-tag">Programs</span>
              <h2 className="cie-h2">Featured Programs</h2>
              <p className="cie-split-p">
                Ideas matter, but what we do with them matters more. A simple idea can become a
                microproject, a project can grow into a product, and not everything works on the
                first attempt — that's part of the process.
              </p>
            </div>
            <a
              className="cie-btn-outline"
              href={`${CIE_SITE}/verticals`}
              target="_blank"
              rel="noreferrer"
            >
              All Programs <ArrowRight size={16} />
            </a>
          </div>
        </Reveal>

        <div className="cie-two-col">
          {CIE_PROGRAMS.map((program, index) => {
            const Icon = program.icon;
            return (
              <Reveal key={program.title} delay={index * 0.08}>
                <div className="cie-card cie-prog-card">
                  <div className="cie-prog-row">
                    <div className="cie-prog-tile">
                      <Icon size={30} strokeWidth={1.8} />
                    </div>
                    <div className="cie-prog-body">
                      <div className="cie-prog-top">
                        <h3>{program.title}</h3>
                        <span className="cie-chip">{program.tag}</span>
                      </div>
                      <p>{program.description}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

export function CieFacilities() {
  return (
    <section id="facilities" className="cie-section cie-facilities">
      <div className="cie-container">
        <Reveal>
          <div className="cie-split-head end">
            <div>
              <span className="cie-tag">Infrastructure</span>
              <h2 className="cie-h2">What We Have for You</h2>
              <p className="cie-split-p cie-split-p-small">
                World-class spaces, tools, and networks — all free for MLRIT students.
              </p>
            </div>
            <a
              className="cie-btn-outline"
              href={`${CIE_SITE}/about#facilities`}
              target="_blank"
              rel="noreferrer"
            >
              All Facilities <ArrowRight size={16} />
            </a>
          </div>
        </Reveal>

        <div className="cie-fac-grid">
          {CIE_FACILITIES.map((facility, index) => {
            const Icon = facility.icon;
            return (
              <Reveal key={facility.title} delay={index * 0.06}>
                <div className="cie-fac-card">
                  <div className="cie-fac-icon">
                    <Icon size={30} strokeWidth={1.6} />
                  </div>
                  <h3>{facility.title}</h3>
                  <p>{facility.description}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

const CTA_DOTS = [
  { width: 6, height: 6, top: '22%', left: '8%', opacity: 0.6 },
  { width: 4, height: 4, top: '65%', left: '12%', opacity: 0.45 },
  { width: 6, height: 6, top: '22%', right: '8%', opacity: 0.6 },
  { width: 4, height: 4, top: '65%', right: '12%', opacity: 0.45 },
  { width: 5, height: 5, top: '45%', left: '5%', opacity: 0.35 },
  { width: 5, height: 5, top: '45%', right: '5%', opacity: 0.35 },
] as const;

export function CieCta() {
  return (
    <section id="contact" className="cie-section cie-cta">
      <div className="cie-cta-deco" aria-hidden="true">
        <svg
          className="cie-cta-rings tr"
          width="480"
          height="480"
          viewBox="0 0 480 480"
          fill="none"
        >
          <circle cx="240" cy="240" r="220" stroke="rgba(102,255,0,0.42)" strokeWidth="1.2" />
          <circle cx="240" cy="240" r="160" stroke="rgba(102,255,0,0.34)" strokeWidth="0.8" />
          <circle cx="240" cy="240" r="100" stroke="rgba(102,255,0,0.3)" strokeWidth="0.7" />
          <circle cx="240" cy="240" r="50" stroke="rgba(102,255,0,0.26)" strokeWidth="0.6" />
        </svg>
        <svg
          className="cie-cta-rings bl"
          width="480"
          height="480"
          viewBox="0 0 480 480"
          fill="none"
        >
          <circle cx="240" cy="240" r="220" stroke="rgba(102,255,0,0.42)" strokeWidth="1.2" />
          <circle cx="240" cy="240" r="160" stroke="rgba(102,255,0,0.34)" strokeWidth="0.8" />
          <circle cx="240" cy="240" r="100" stroke="rgba(102,255,0,0.3)" strokeWidth="0.7" />
          <circle cx="240" cy="240" r="50" stroke="rgba(102,255,0,0.26)" strokeWidth="0.6" />
        </svg>
        <svg
          className="cie-cta-hex"
          width="600"
          height="600"
          viewBox="0 0 600 600"
          fill="none"
        >
          <polygon
            points="300,20 565,165 565,435 300,580 35,435 35,165"
            stroke="rgba(102,255,0,0.32)"
            strokeWidth="1.2"
          />
          <polygon
            points="300,110 490,220 490,380 300,490 110,380 110,220"
            stroke="rgba(102,255,0,0.22)"
            strokeWidth="0.8"
          />
        </svg>
        {CTA_DOTS.map((dot, index) => (
          <span key={index} className="cie-cta-dot" style={dot} />
        ))}
      </div>

      <div className="cie-container">
        <Reveal>
          <div className="cie-cta-inner">
            <span className="cie-tag cie-tag-cta">
              <span className="cie-pulse-dot" />
              CIE · MLRIT
            </span>
            <h2 className="cie-cta-h2">
              Ready to Build <span className="cie-highlight">the Future?</span>
            </h2>
            <p className="cie-cta-sub">
              <span>Think Bold. Build Fearlessly. Lead with Purpose.</span>
            </p>
            <p className="cie-cta-p">
              Every project you see today once started as an unfinished idea, and every skilled
              founder was once a beginner. Whether you want to build your first project, learn
              how events are organised, or you simply haven't found your thing yet — CIE gives
              you a space to start, learn, and build alongside 500+ students figuring it out
              together.
            </p>
            <div className="cie-cta-btns">
              <a
                className="cie-cta-btn"
                href="#verticals"
                onClick={(event) => {
                  event.preventDefault();
                  scrollToHash('#verticals');
                }}
              >
                Explore Verticals <ChevronRight size={18} />
              </a>
              <a
                className="cie-cta-btn"
                href={`${CIE_SITE}/contact`}
                target="_blank"
                rel="noreferrer"
              >
                Get in Touch <ChevronRight size={18} />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
