import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Lenis from 'lenis';
import { ArrowUp } from 'lucide-react';
import { CieNav } from '../cie/CieNav';
import { CieHero } from '../cie/CieHero';
import {
  CieCta,
  CieDivider,
  CieEcosystem,
  CieFacilities,
  CieJourney,
  CiePrograms,
  CiePurpose,
  CieStats,
} from '../cie/CieSections';
import { CieFooter } from '../cie/CieFooter';

interface SiteViewProps {
  onReturnToRoom: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

// Final website view: the CODE Club site, built with the layout, copy flow and
// design rules of https://mlritcie.in/ in the CODE Club palette.
export function SiteView({ onReturnToRoom }: SiteViewProps) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const previousTitle = document.title;
    document.title = 'CODE CLUB // MLRIT — Where curiosity compiles into reality';

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      window.removeEventListener('scroll', onScroll);
      document.title = previousTitle;
    };
  }, []);

  return (
    <motion.div
      className="cie-site"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
    >
      <CieNav />

      <main id="main-content">
        <CieHero />
        <CieStats />
        <CieDivider from="#ffffff" to="#ffffff" />
        <CiePurpose />
        <CieDivider from="#ffffff" to="#ffffff" />
        <CieEcosystem />
        <CieDivider from="#ffffff" to="rgba(102,255,0,0.07)" />
        <CieJourney />
        <CieDivider from="rgba(102,255,0,0.07)" to="#ffffff" />
        <CiePrograms />
        <CieDivider from="#ffffff" to="rgba(0,0,0,0.035)" />
        <CieFacilities />
        <CieDivider from="rgba(0,0,0,0.035)" to="#ffffff" />
        <CieCta />
      </main>

      <CieFooter onReturnToRoom={onReturnToRoom} />

      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            className="cie-scroll-top"
            aria-label="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.22 }}
          >
            <ArrowUp size={18} />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
