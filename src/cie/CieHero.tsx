import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { scrollToHash } from './scrollToHash';

const EASE = [0.16, 1, 0.3, 1] as const;

const STARS: { style: CSSProperties; delay: number }[] = [
  { style: { top: 6, left: '52%', fontSize: 26 }, delay: 0.8 },
  { style: { top: '44%', left: '-3%', fontSize: 16 }, delay: 0.9 },
  { style: { bottom: '34%', right: '40%', fontSize: 22 }, delay: 1.0 },
  { style: { top: '28%', right: '47%', fontSize: 12 }, delay: 1.1 },
];

const DOTS = Array.from({ length: 9 });

export function CieHero() {
  return (
    <section id="top" className="cie-hero">
      {/* Decorative rings, triangles, noise and "CODE" watermark */}
      <div className="cie-hero-noise" aria-hidden="true" />
      <svg
        aria-hidden="true"
        className="cie-hero-arc"
        style={{ top: '-18%', right: '-10%', width: '52vw', height: '52vw', maxWidth: 620, maxHeight: 620 }}
        viewBox="0 0 620 620"
        fill="none"
      >
        <circle cx="310" cy="310" r="290" stroke="rgba(255,255,255,0.22)" strokeWidth="80" />
      </svg>
      <svg
        aria-hidden="true"
        className="cie-hero-arc"
        style={{ bottom: '-14%', right: '-6%', width: '28vw', height: '28vw', maxWidth: 340, maxHeight: 340 }}
        viewBox="0 0 340 340"
        fill="none"
      >
        <circle cx="170" cy="170" r="150" stroke="rgba(255,255,255,0.18)" strokeWidth="50" />
      </svg>
      <svg
        aria-hidden="true"
        className="cie-hero-arc"
        style={{ bottom: 0, left: 0, width: '36vw', height: '36vw', maxWidth: 420, maxHeight: 420 }}
        viewBox="0 0 420 420"
        fill="none"
      >
        <path d="M0,420 L280,420 L0,140 Z" fill="rgba(0,0,0,0.07)" />
        <path d="M0,420 L180,420 L0,260 Z" fill="rgba(0,0,0,0.05)" />
      </svg>
      <svg
        aria-hidden="true"
        className="cie-hero-arc"
        style={{ top: '-8%', left: '-8%', width: '20vw', height: '20vw', maxWidth: 220, maxHeight: 220 }}
        viewBox="0 0 220 220"
        fill="none"
      >
        <circle cx="110" cy="110" r="95" stroke="rgba(255,255,255,0.18)" strokeWidth="38" />
      </svg>
      <div className="cie-hero-dots" aria-hidden="true" />
      <div className="cie-hero-watermark" aria-hidden="true">
        CODE
      </div>

      <div className="cie-hero-main">
        <div className="cie-container cie-hero-inner">
          <div className="cie-hero-grid">
            <div className="cie-hero-copy">
              <motion.h1
                initial={{ opacity: 0, y: 64 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE }}
              >
                <span>LEARN</span>
                <span className="cie-hero-outline">BUILD</span>
                <span className="cie-hero-innovate">SHIP</span>
              </motion.h1>

              <motion.p
                className="cie-hero-script"
                initial={{ opacity: 0, x: -18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.18, ease: EASE }}
              >
                — where curiosity compiles into reality
              </motion.p>

              <motion.p
                className="cie-hero-p"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.28, ease: EASE }}
              >
                CODE Club is the student-driven coding community at MLRIT — a place where
                students come together to explore ideas, build projects, learn new skills, and
                turn their curiosity into working software.
              </motion.p>

              <motion.p
                className="cie-hero-p last"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.36, ease: EASE }}
              >
                At CODE Club, you don't need to have everything figured out before you begin. You
                just need an idea, an interest, or the willingness to learn.
              </motion.p>

              <motion.div
                className="cie-hero-cta-row"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.46, ease: EASE }}
              >
                <a
                  href="#verticals"
                  className="cie-hero-cta"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToHash('#verticals');
                  }}
                >
                  Our Verticals <ChevronRight size={15} />
                </a>
                <a
                  href="#about"
                  className="cie-hero-cta ghost"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToHash('#about');
                  }}
                >
                  Our Story <ChevronRight size={15} />
                </a>
              </motion.div>
            </div>

            {/* Polaroid photo collage (desktop only) */}
            <div className="cie-collage">
              <motion.div
                className="cie-polaroid cie-p1"
                initial={{ opacity: 0, scale: 0.8, y: 30, rotate: 0 }}
                animate={{ opacity: 1, scale: 1, y: 0, rotate: -8 }}
                transition={{ duration: 0.8, delay: 0.35, ease: EASE }}
              >
                <div className="cie-polaroid-frame">
                  <img src="/club/hackathon-floor.jpg" alt="Students building at a CODE Club hackathon" loading="lazy" />
                  <div className="cie-polaroid-shade" />
                  <span className="cie-polaroid-label">HACKATHON FLOOR</span>
                </div>
                <p className="cie-polaroid-caption">build &amp; create ✦</p>
              </motion.div>

              <motion.div
                className="cie-polaroid cie-p2"
                initial={{ opacity: 0, scale: 0.8, y: 30, rotate: 0 }}
                animate={{ opacity: 1, scale: 1, y: 0, rotate: 7 }}
                transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
              >
                <div className="cie-polaroid-frame">
                  <img src="/club/workstation.jpg" alt="A CODE Club workstation at night" loading="lazy" />
                  <div className="cie-polaroid-shade" />
                  <span className="cie-polaroid-label">CC-LAB-01</span>
                </div>
                <p className="cie-polaroid-caption">hackathon ★</p>
              </motion.div>

              <motion.div
                className="cie-polaroid cie-p3"
                initial={{ opacity: 0, scale: 0.8, y: 30, rotate: 0 }}
                animate={{ opacity: 1, scale: 1, y: 0, rotate: 4 }}
                transition={{ duration: 0.8, delay: 0.65, ease: EASE }}
              >
                <div className="cie-polaroid-frame plain">
                  <img src="/club/demo-day.jpg" alt="CODE Club members at demo day" loading="lazy" />
                </div>
              </motion.div>

              {STARS.map((star, index) => (
                <motion.span
                  key={index}
                  className="cie-star"
                  style={star.style}
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0, rotate: -30 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ duration: 0.5, delay: star.delay, ease: EASE }}
                >
                  ✦
                </motion.span>
              ))}

              <motion.div
                className="cie-cluster"
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.9 }}
              >
                {DOTS.map((_, index) => (
                  <span key={index} />
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
