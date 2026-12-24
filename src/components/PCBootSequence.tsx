import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ClubLogo } from './ClubLogo';
import { sound } from '../utils/sound';

interface PCBootSequenceProps {
  // Fired when the boot log finishes and the logo appears (BOOT_SEQUENCE -> LOGO_REVEAL).
  onLogoReveal: () => void;
  // Fired when the logo phase ends and the screen starts expanding (LOGO_REVEAL -> WEBSITE_TRANSITION).
  onExpandStart: () => void;
  // Fired when the expansion ends (WEBSITE_TRANSITION -> WEBSITE).
  onComplete: () => void;
  // Skip button in the boot overlay.
  onSkip: () => void;
}

const BOOT_LOGS = [
  'BIOS POST CHECK ............................ [ OK ]',
  'DETECTING HARDWARE: MLRIT_LAB_CRT_01 ....... [ OK ]',
  'MEMORY TEST: 640K BASE / 32768K EXT ........ [ OK ]',
  'MOUNTING /DEV/CODECLUB/CORE ................ [ OK ]',
  'LOADING /VERTICALS /EVENTS /PROJECTS ....... [ OK ]',
  'ESTABLISHING HIGH-CONTRAST DISPLAY [#66FF00] [ OK ]',
  'INITIALIZING CODE CLUB MLRIT PORTAL ........ [ READY ]',
];

export function PCBootSequence({
  onLogoReveal,
  onExpandStart,
  onComplete,
  onSkip,
}: PCBootSequenceProps) {
  const [phase, setPhase] = useState<'power' | 'bios' | 'logo' | 'expand'>('power');
  const [visibleLogs, setVisibleLogs] = useState(0);
  const [progress, setProgress] = useState(0);

  const callbacksRef = useRef({ onLogoReveal, onExpandStart, onComplete, onSkip });
  callbacksRef.current = { onLogoReveal, onExpandStart, onComplete, onSkip };

  // Trigger CRT power-on SFX
  useEffect(() => {
    sound.playPowerOn();
    const powerTimer = window.setTimeout(() => setPhase('bios'), 420);
    return () => window.clearTimeout(powerTimer);
  }, []);

  // Rapid BIOS log streaming + progress bar
  useEffect(() => {
    if (phase !== 'bios') return;

    const logTimer = window.setInterval(() => {
      setVisibleLogs((prev) => {
        if (prev < BOOT_LOGS.length) {
          sound.playTypeTick();
          return prev + 1;
        }
        return prev;
      });
    }, 185);

    const progTimer = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) return 100;
        return Math.min(100, p + 6);
      });
    }, 85);

    const toLogoTimer = window.setTimeout(() => {
      setProgress(100);
      setVisibleLogs(BOOT_LOGS.length);
      setPhase('logo');
      sound.playLogoChime();
      callbacksRef.current.onLogoReveal();
    }, 1850);

    return () => {
      window.clearInterval(logTimer);
      window.clearInterval(progTimer);
      window.clearTimeout(toLogoTimer);
    };
  }, [phase]);

  // Hold logo, then expand into full website
  useEffect(() => {
    if (phase !== 'logo') return;
    const expandTimer = window.setTimeout(() => {
      setPhase('expand');
      callbacksRef.current.onExpandStart();
    }, 1750);
    return () => window.clearTimeout(expandTimer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'expand') return;
    const doneTimer = window.setTimeout(() => callbacksRef.current.onComplete(), 560);
    return () => window.clearTimeout(doneTimer);
  }, [phase]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'var(--black)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* CRT Screen Container */}
      <motion.div
        initial={{ scaleY: 0.008, scaleX: 0.85, opacity: 1 }}
        animate={
          phase === 'power'
            ? { scaleY: 0.012, scaleX: 0.96, opacity: 1 }
            : phase === 'expand'
            ? { scaleY: 1.08, scaleX: 1.08, opacity: 0 }
            : { scaleY: 1, scaleX: 1, opacity: 1 }
        }
        transition={{
          duration: phase === 'power' ? 0.32 : phase === 'expand' ? 0.55 : 0.42,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{
          position: 'relative',
          width: 'min(92vw, 960px)',
          height: 'min(80vh, 620px)',
          border: '2px solid var(--green-60)',
          background: 'var(--black)',
          boxShadow:
            '0 0 80px rgba(102, 255, 0, 0.22), inset 0 0 70px rgba(102, 255, 0, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 'clamp(1.5rem, 4vw, 3.25rem)',
          overflow: 'hidden',
        }}
      >
        {/* Horizontal power-on phosphor flash */}
        {phase === 'power' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'var(--green)',
              boxShadow: '0 0 60px var(--green)',
            }}
          />
        )}

        {/* CRT Scanlines + Vignette */}
        <div
          className="crt-scanlines"
          style={{ position: 'absolute', inset: 0, opacity: 0.45, zIndex: 4 }}
        />
        <div
          className="crt-vignette"
          style={{ position: 'absolute', inset: 0, opacity: 0.72, zIndex: 4 }}
        />

        {/* Animated Scan Bar */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            height: 60,
            background:
              'linear-gradient(to bottom, transparent, rgba(102, 255, 0, 0.09), transparent)',
            animation: 'scan-sweep 2.8s linear infinite',
            pointerEvents: 'none',
            zIndex: 3,
          }}
        />

        <AnimatePresence mode="wait">
          {phase === 'bios' && (
            <motion.div
              key="bios"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28 }}
              style={{
                position: 'relative',
                zIndex: 5,
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                justifyContent: 'space-between',
                fontFamily: 'var(--font-mono)',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid var(--green-40)',
                    paddingBottom: '0.75rem',
                    marginBottom: '1.5rem',
                    color: 'var(--green)',
                    fontSize: 'clamp(0.7rem, 1.3vw, 0.84rem)',
                    letterSpacing: '0.16em',
                  }}
                >
                  <span>CODECLUB-OS v2.6 // MLRIT</span>
                  <span>CRT_TERM_01</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.68rem' }}>
                  {BOOT_LOGS.slice(0, visibleLogs).map((log, i) => (
                    <motion.div
                      key={log}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.14 }}
                      style={{
                        fontSize: 'clamp(0.72rem, 1.45vw, 0.92rem)',
                        color: i === BOOT_LOGS.length - 1 ? 'var(--green)' : 'var(--white-85)',
                        textShadow:
                          i === BOOT_LOGS.length - 1 ? '0 0 12px rgba(102,255,0,0.55)' : 'none',
                        letterSpacing: '0.05em',
                      }}
                    >
                      &gt; {log}
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Boot Progress Bar */}
              <div style={{ marginTop: '2rem' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '0.5rem',
                    fontSize: '0.74rem',
                    color: 'var(--green)',
                    letterSpacing: '0.16em',
                  }}
                >
                  <span>BOOTING INTERFACE...</span>
                  <span>{progress}%</span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: 14,
                    border: '1px solid var(--green)',
                    padding: 2,
                    background: 'var(--black)',
                  }}
                >
                  <div
                    style={{
                      width: `${progress}%`,
                      height: '100%',
                      background: 'var(--green)',
                      boxShadow: '0 0 16px rgba(102, 255, 0, 0.7)',
                      transition: 'width 0.08s linear',
                    }}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {(phase === 'logo' || phase === 'expand') && (
            <motion.div
              key="logo"
              initial={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 1.06 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: 'relative',
                zIndex: 5,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1.5rem',
                textAlign: 'center',
              }}
            >
              <ClubLogo size="xl" />

              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.55, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  width: 180,
                  height: 2,
                  background: 'var(--green)',
                  boxShadow: '0 0 18px var(--green)',
                }}
              />

              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mono-label"
              >
                [ ACCESS GRANTED — LAUNCHING WEBSITE ]
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Subtle Skip Button */}
      <button
        type="button"
        onClick={() => callbacksRef.current.onSkip()}
        className="mono-dim"
        style={{
          position: 'fixed',
          bottom: '1.5rem',
          right: '1.75rem',
          zIndex: 90,
          padding: '0.4rem 0.7rem',
          border: '1px solid var(--white-18)',
        }}
      >
        SKIP →
      </button>
    </motion.div>
  );
}
