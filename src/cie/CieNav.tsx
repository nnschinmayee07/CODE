import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CLUB, CIE_NAV, type CieLink } from '../data/cieData';
import { scrollToHash } from './scrollToHash';

// In-page sections that map to a nav item (used for the active pill dot).
const SPY: { id: string; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'verticals', label: 'Verticals' },
  { id: 'journey', label: 'Journey' },
  { id: 'programs', label: 'Programs' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'contact', label: 'Contact' },
];

export function CieNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('Home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (window.scrollY < 160) {
        setActive('Home');
        return;
      }
      let current = 'Home';
      for (const section of SPY) {
        const el = document.getElementById(section.id);
        if (el && el.getBoundingClientRect().top <= 140) current = section.label;
      }
      setActive(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Stop the page scrolling behind the mobile drawer.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>, link: CieLink) => {
    if (link.external) {
      setOpen(false);
      return;
    }
    event.preventDefault();
    setOpen(false);
    scrollToHash(link.href);
  };

  return (
    <>
      <div className="cie-nav-wrap">
        <div className={`cie-nav-pill${scrolled ? ' is-scrolled' : ''}`}>
          <a
            href="#top"
            className="cie-nav-logo"
            aria-label="CODE Club — home"
            onClick={(event) => {
              event.preventDefault();
              setOpen(false);
              scrollToHash('#top');
            }}
          >
            <span className="cie-wordmark cie-wordmark-nav">
              {CLUB.wordmark}
              <i>.</i>
            </span>
          </a>

          <nav aria-label="Main navigation" className="cie-nav-links">
            {CIE_NAV.map((link) =>
              link.external ? (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="cie-nav-link"
                >
                  {link.label}
                </a>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className={`cie-nav-link${active === link.label ? ' is-active' : ''}`}
                  onClick={(event) => handleClick(event, link)}
                >
                  {link.label}
                  <span className="cie-nav-dot" aria-hidden="true" />
                  <span className="cie-nav-underline" aria-hidden="true" />
                </a>
              )
            )}
          </nav>

          <button
            type="button"
            className={`cie-nav-burger${open ? ' is-open' : ''}`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="cie-drawer"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="cie-drawer-links">
              {CIE_NAV.map((link, index) => (
                <a
                  key={link.label}
                  href={link.href}
                  {...(link.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className={`cie-drawer-link${active === link.label ? ' is-active' : ''}`}
                  onClick={(event) => handleClick(event, link)}
                >
                  <span>{link.label}</span>
                  <span className="cie-drawer-index">0{index + 1}</span>
                </a>
              ))}
            </div>
            <div className="cie-drawer-foot">
              <p className="cie-drawer-title">CODE CLUB // MLRIT</p>
              <p className="cie-drawer-sub">{CLUB.address.replace('\n', ' ')}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
