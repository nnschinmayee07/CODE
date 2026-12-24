import { ArrowUpRight, Box, Mail, MapPin } from 'lucide-react';
import { ClubLogo } from '../components/ClubLogo';
import { BRAND } from '../data/clubData';
import { sound } from '../utils/sound';

interface FooterSectionProps {
  onReturnToRoom: () => void;
}

export function FooterSection({ onReturnToRoom }: FooterSectionProps) {
  return (
    <footer id="contact" style={{ position: 'relative', background: 'var(--black)' }}>
      {/* Big CTA Band */}
      <div
        className="container"
        style={{
          paddingBlock: 'clamp(4.5rem, 9vw, 7.5rem)',
          borderBottom: '1px solid var(--white-12)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: '2rem',
        }}
      >
        <span className="mono-label">[ 08 // JOIN_THE_SIGNAL ]</span>
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: 'clamp(2.6rem, 7vw, 6.2rem)',
            lineHeight: 0.92,
            letterSpacing: '-0.03em',
            textTransform: 'uppercase',
            maxWidth: 960,
          }}
        >
          Ready to build something <span style={{ color: 'var(--green)' }}>unreal?</span>
        </h2>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
          <a href={`mailto:${BRAND.email}`} className="btn-primary">
            <Mail size={15} />
            <span>{BRAND.email}</span>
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
            <span>← RETURN TO 3D ROOM</span>
          </button>
        </div>
      </div>

      {/* Structured 4-Column Footer */}
      <div
        className="container"
        style={{
          paddingBlock: 'clamp(3rem, 6vw, 4.5rem)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '2.5rem',
        }}
      >
        {/* Column 1: Brand */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <ClubLogo size="md" />
          <p style={{ fontSize: '0.88rem', color: 'var(--white-50)', lineHeight: 1.65 }}>
            Student-driven coding, systems, AI, and creative engineering community at MLRIT.
          </p>
        </div>

        {/* Column 2: Explore */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <h3 className="mono-label">EXPLORE</h3>
          {[
            ['About', '#about'],
            ['Core Domains', '#domains'],
            ['Events', '#events'],
            ['Stack & Resources', '#resources'],
          ].map(([label, href]) => (
            <a
              key={label}
              href={href}
              style={{
                fontSize: '0.92rem',
                color: 'var(--white-70)',
                transition: 'color 0.2s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#66FF00')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
            >
              {label}
            </a>
          ))}
        </div>

        {/* Column 3: Socials */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <h3 className="mono-label">FOLLOW US</h3>
          {BRAND.socials.map((soc) => (
            <a
              key={soc.label}
              href={soc.href}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.92rem',
                color: 'var(--white-70)',
                transition: 'color 0.2s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#66FF00')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
            >
              <span>{soc.label}</span>
              <ArrowUpRight size={13} />
            </a>
          ))}
        </div>

        {/* Column 4: Location */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <h3 className="mono-label">MEET US</h3>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', color: 'var(--white-70)', fontSize: '0.88rem', lineHeight: 1.65 }}>
            <MapPin size={15} color="#66FF00" style={{ flexShrink: 0, marginTop: 3 }} />
            <span>{BRAND.location}</span>
          </div>
          <span className="mono-dim">{BRAND.roomLabel}</span>
        </div>
      </div>

      {/* Bottom Legal Row */}
      <div
        className="container"
        style={{
          paddingBlock: '1.25rem',
          borderTop: '1px solid var(--white-12)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <span className="mono-dim">© 2026 {BRAND.fullName}. ALL RIGHTS RESERVED.</span>
        <span className="mono-dim">PALETTE: #66FF00 · #000000 · #FFFFFF</span>
      </div>

      {/* Signature Full-Width Bright Green Bottom Accent Strip */}
      <div style={{ width: '100%', height: 6, background: 'var(--green)' }} />
    </footer>
  );
}
