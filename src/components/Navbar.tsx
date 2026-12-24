import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Box, Menu, Volume2, VolumeX, X } from 'lucide-react';
import { ClubLogo } from './ClubLogo';
import { sound } from '../utils/sound';

interface NavbarProps {
  onReturnToRoom: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Domains', href: '#domains' },
  { label: 'Events', href: '#events' },
  { label: 'Resources', href: '#resources' },
  { label: 'Team', href: '#team' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ onReturnToRoom, soundEnabled, onToggleSound }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('about');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const scrollPos = window.scrollY + window.innerHeight * 0.35;
      for (const link of [...NAV_LINKS].reverse()) {
        const id = link.href.slice(1);
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveId(id);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    sound.playClick();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 45,
          padding: '0.9rem clamp(1rem, 3vw, 2.5rem)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          background: scrolled ? 'rgba(0, 0, 0, 0.86)' : 'transparent',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          borderBottom: scrolled ? '1px solid var(--white-12)' : '1px solid transparent',
          transition: 'all 0.3s ease',
        }}
      >
        {/* Left: Official Logo */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            sound.playClick();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}
        >
          <ClubLogo size="sm" />
        </a>

        {/* Center: Floating Pill Nav (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="nav-desktop-pill"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            padding: '0.35rem 0.5rem',
            border: '1px solid var(--white-18)',
            background: 'rgba(0, 0, 0, 0.78)',
            backdropFilter: 'blur(10px)',
          }}
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.href.slice(1);
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                style={{
                  position: 'relative',
                  padding: '0.45rem 0.85rem',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.7rem',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: isActive ? 'var(--green)' : 'var(--white-70)',
                  transition: 'color 0.2s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-bar"
                    style={{
                      position: 'absolute',
                      left: '0.85rem',
                      right: '0.85rem',
                      bottom: 2,
                      height: 1.5,
                      background: 'var(--green)',
                    }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Audio, Room Toggle & Join CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexShrink: 0 }}>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="nav-hide-mobile"
            style={{
              width: 36,
              height: 36,
              border: '1px solid var(--white-18)',
              background: 'rgba(0,0,0,0.65)',
              color: soundEnabled ? 'var(--green)' : 'var(--white-50)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onReturnToRoom();
            }}
            className="nav-hide-mobile"
            style={{
              height: 36,
              paddingInline: '0.85rem',
              border: '1px solid var(--green-40)',
              background: 'var(--green-08)',
              color: 'var(--green)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.68rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <Box size={13} />
            <span>3D ROOM</span>
          </button>

          <a
            href="#contact"
            onClick={(e) => handleLinkClick(e, '#contact')}
            className="btn-primary nav-hide-mobile"
            style={{ padding: '0.58rem 1rem', fontSize: '0.7rem', height: 36 }}
          >
            <span>JOIN</span>
            <ArrowUpRight size={13} />
          </a>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setMobileOpen((v) => !v);
            }}
            aria-label="Toggle menu"
            className="nav-mobile-toggle"
            style={{
              width: 40,
              height: 40,
              border: '1px solid var(--green-40)',
              background: 'rgba(0,0,0,0.85)',
              color: 'var(--green)',
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile Full-Screen Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 44,
              background: 'var(--black)',
              padding: '5.5rem 1.75rem 2.5rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {NAV_LINKS.map((link, i) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    padding: '0.9rem 0',
                    borderBottom: '1px solid var(--white-12)',
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.85rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                  }}
                >
                  <span>{link.label}</span>
                  <span className="mono-label">0{i + 1}</span>
                </a>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onReturnToRoom();
                }}
                className="btn-ghost"
                style={{ width: '100%' }}
              >
                <Box size={15} />
                <span>ENTER 3D ROOM</span>
              </button>
              <a
                href="#contact"
                onClick={(e) => handleLinkClick(e, '#contact')}
                className="btn-primary"
                style={{ width: '100%' }}
              >
                <span>JOIN CODE CLUB</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Responsive Navbar Rules */}
      <style>{`
        @media (max-width: 1080px) {
          .nav-desktop-pill { display: none !important; }
          .nav-hide-mobile { display: none !important; }
          .nav-mobile-toggle { display: inline-flex !important; }
        }
      `}</style>
    </>
  );
}
