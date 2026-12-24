import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Box } from 'lucide-react';
import { BRAND } from '../data/clubData';
import { sound } from '../utils/sound';

interface HeroSectionProps {
  onReturnToRoom: () => void;
}

export function HeroSection({ onReturnToRoom }: HeroSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Subtle interactive perspective grid + phosphor crosshair waves
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    let mouseX = 0.5;
    let mouseY = 0.5;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX / Math.max(1, window.innerWidth);
      mouseY = e.clientY / Math.max(1, window.innerHeight);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove);

    let t = 0;
    const render = () => {
      raf = requestAnimationFrame(render);
      t += 0.012;
      ctx.clearRect(0, 0, width, height);

      const horizonY = height * 0.56;
      const vanishX = width * (0.5 + (mouseX - 0.5) * 0.14);

      // Perspective horizon glow
      const glow = ctx.createRadialGradient(
        vanishX,
        horizonY + (mouseY - 0.5) * 30,
        10,
        vanishX,
        horizonY,
        width * 0.52
      );
      glow.addColorStop(0, 'rgba(102, 255, 0, 0.18)');
      glow.addColorStop(0.55, 'rgba(102, 255, 0, 0.05)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Vertical perspective rays below horizon
      ctx.strokeStyle = 'rgba(102, 255, 0, 0.18)';
      ctx.lineWidth = 1;
      const cols = 18;
      for (let i = -cols; i <= cols; i++) {
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 26, horizonY);
        ctx.lineTo(vanishX + i * 165, height + 20);
        ctx.stroke();
      }

      // Moving horizontal perspective scan lines
      const rows = 14;
      for (let r = 0; r < rows; r++) {
        const p = ((r / rows) + t * 0.16) % 1;
        const y = horizonY + Math.pow(p, 2.2) * (height - horizonY + 10);
        ctx.strokeStyle = `rgba(102, 255, 0, ${0.06 + p * 0.22})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Horizon baseline
      ctx.strokeStyle = 'rgba(102, 255, 0, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();
    };

    render();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return (
    <section
      id="top"
      style={{
        position: 'relative',
        minHeight: '100svh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        paddingTop: 'calc(var(--nav-height) + 2.5rem)',
        paddingBottom: '2.5rem',
        overflow: 'hidden',
        borderBottom: '1px solid var(--white-12)',
      }}
    >
      {/* Interactive Perspective Vector Grid Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />

      {/* Top Telemetry Row */}
      <div
        className="container"
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.6rem',
            padding: '0.4rem 0.85rem',
            border: '1px solid var(--green-40)',
            background: 'rgba(0, 0, 0, 0.7)',
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              background: 'var(--green)',
              boxShadow: '0 0 10px var(--green)',
            }}
          />
          <span className="mono-label">SYS // ONLINE — {BRAND.campus}</span>
        </div>

        <span className="mono-dim">[ 17.5947° N , 78.4426° E ]</span>
      </div>

      {/* Main Monumental Display Headline */}
      <div className="container" style={{ position: 'relative', zIndex: 2, marginBlock: 'auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 'clamp(3.3rem, 11.5vw, 10.6rem)',
              lineHeight: 0.88,
              letterSpacing: '-0.03em',
              textTransform: 'uppercase',
            }}
          >
            <span style={{ display: 'block', color: 'var(--white)' }}>CODE</span>
            <span
              className="outline-text-green"
              style={{ display: 'block', paddingLeft: 'clamp(0rem, 6vw, 7rem)' }}
            >
              CLUB
            </span>
            <span
              style={{
                display: 'block',
                color: 'var(--green)',
                textShadow: '0 0 40px rgba(102, 255, 0, 0.25)',
              }}
            >
              {BRAND.campus}.
            </span>
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          style={{
            marginTop: 'clamp(2rem, 4vw, 3.25rem)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '2rem',
          }}
        >
          <p
            style={{
              maxWidth: '520px',
              fontSize: 'clamp(1rem, 1.6vw, 1.2rem)',
              lineHeight: 1.55,
              color: 'var(--white-85)',
            }}
          >
            {BRAND.subTagline}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
            <a
              href="#events"
              onClick={(e) => {
                e.preventDefault();
                sound.playClick();
                document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="btn-primary"
            >
              <span>EXPLORE EVENTS</span>
              <ArrowRight size={15} />
            </a>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onReturnToRoom();
              }}
              className="btn-ghost"
            >
              <Box size={15} />
              <span>ENTER 3D ROOM</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Bottom Scroll Anchor */}
      <div
        className="container"
        style={{
          position: 'relative',
          zIndex: 2,
          marginTop: '2.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <a
          href="#about"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="mono-dim"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <ArrowDown size={14} color="#66FF00" />
          <span>SCROLL TO EXPLORE</span>
        </a>
        <span className="mono-dim">[ BUILD. BREAK. SHIP. ]</span>
      </div>
    </section>
  );
}
