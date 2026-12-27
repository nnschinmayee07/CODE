import { useEffect } from 'react';
import { motion } from 'framer-motion';
import Lenis from 'lenis';
import { Navbar } from './Navbar';
import { HeroSection } from '../sections/HeroSection';
import { AboutSection } from '../sections/AboutSection';
import { VerticalsSection } from '../sections/VerticalsSection';
import { EventsSection } from '../sections/EventsSection';
import { ResourcesSection } from '../sections/ResourcesSection';
import { SpotlightSection } from '../sections/SpotlightSection';
import { TeamSection } from '../sections/TeamSection';
import { GallerySection } from '../sections/GallerySection';
import { FooterSection } from '../sections/FooterSection';

interface SiteViewProps {
  onReturnToRoom: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function SiteView({ onReturnToRoom, soundEnabled, onToggleSound }: SiteViewProps) {
  // Smooth Lenis inertia scroll (inspired by unseen.co)
  useEffect(() => {
    window.scrollTo(0, 0);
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
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      style={{ minHeight: '100vh', background: 'var(--black)', color: 'var(--white)' }}
    >
      <Navbar
        onReturnToRoom={onReturnToRoom}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
      />

      <main>
        <HeroSection onReturnToRoom={onReturnToRoom} />
        <AboutSection />
        <VerticalsSection />
        <EventsSection />
        <ResourcesSection />
        <SpotlightSection onReturnToRoom={onReturnToRoom} />
        <TeamSection />
        <GallerySection />
      </main>

      <FooterSection onReturnToRoom={onReturnToRoom} />
    </motion.div>
  );
}
