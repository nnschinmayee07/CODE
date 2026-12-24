import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { BRAND, STORY_LINES } from '../data/clubData';
import { sound } from '../utils/sound';
import { DoorIntro } from './DoorIntro';

interface StoryIntroProps {
  onEnterRoom: () => void;
  onSkipToSite: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function StoryIntro({
  onEnterRoom,
  onSkipToSite,
  soundEnabled,
  onToggleSound,
}: StoryIntroProps) {
  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [ready, setReady] = useState(false);
  // The opening door scene plays once, before the story lines. Visitors who
  // prefer reduced motion skip it and go straight to the lines.
  const [doorDone, setDoorDone] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const finishDoor = useCallback(() => setDoorDone(true), []);

  // Typewriter progression across storyline sentences
  useEffect(() => {
    if (!doorDone) return;
    if (lineIndex >= STORY_LINES.length) {
      setReady(true);
      return;
    }

    const currentLine = STORY_LINES[lineIndex];
    if (charIndex < currentLine.length) {
      const delay = currentLine[charIndex] === '.' ? 55 : 22;
      const timer = window.setTimeout(() => {
        setCharIndex((c) => c + 1);
        if (charIndex % 3 === 0) {
          sound.playTypeTick();
        }
      }, delay);
      return () => window.clearTimeout(timer);
    }

    const pause = window.setTimeout(() => {
      setLineIndex((l) => l + 1);
      setCharIndex(0);
    }, 340);
    return () => window.clearTimeout(pause);
  }, [doorDone, lineIndex, charIndex]);

  // Allow Enter or Space to immediately enter room (or finish typing first)
  useEffect(() => {
    if (!doorDone) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        sound.unlock();
        if (!ready) {
          setLineIndex(STORY_LINES.length);
          setCharIndex(0);
          setReady(true);
          sound.playClick();
        } else {
          sound.playClick();
          onEnterRoom();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [doorDone, ready, onEnterRoom]);

  const handleEnter = () => {
    sound.unlock();
    sound.playClick();
    onEnterRoom();
  };

  if (!doorDone) {
    return <DoorIntro onFinish={finishDoor} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'var(--black)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'clamp(1.25rem, 3.5vw, 2.75rem)',
        overflow: 'hidden',
      }}
    >
      {/* Subtle Perspective Floor Grid Background */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(var(--green-08) 1px, transparent 1px), linear-gradient(90deg, var(--green-08) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(circle at 50% 55%, #000 0%, transparent 72%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 55%, #000 0%, transparent 72%)',
          pointerEvents: 'none',
        }}
      />

      {/* Ambient CRT Scanlines & Vignette */}
      <div className="crt-scanlines" style={{ position: 'absolute', inset: 0, opacity: 0.4 }} />
      <div className="crt-vignette" style={{ position: 'absolute', inset: 0 }} />

      {/* Top Bar Telemetry */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span
            style={{
              width: 8,
              height: 8,
              background: 'var(--green)',
              boxShadow: '0 0 12px var(--green)',
              display: 'inline-block',
            }}
          />
          <span className="mono-label">{BRAND.fullName}</span>
          <span className="mono-dim" style={{ display: 'inline-block' }}>
            // {BRAND.roomLabel}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <button
            type="button"
            onClick={onToggleSound}
            className="mono-dim"
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.42rem 0.7rem',
              border: '1px solid var(--white-18)',
              color: soundEnabled ? 'var(--green)' : 'var(--white-50)',
              transition: 'border-color 0.2s ease, color 0.2s ease',
            }}
          >
            {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span>{soundEnabled ? 'SFX ON' : 'SFX OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.unlock();
              sound.playClick();
              onSkipToSite();
            }}
            className="mono-dim"
            style={{
              padding: '0.42rem 0.7rem',
              border: '1px solid var(--white-18)',
              transition: 'border-color 0.2s ease, color 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--white)';
              e.currentTarget.style.color = 'var(--white)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--white-18)';
              e.currentTarget.style.color = 'var(--white-50)';
            }}
          >
            SKIP INTRO →
          </button>
        </div>
      </div>

      {/* Center Storyline Terminal */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: '820px',
          margin: '0 auto',
          paddingBlock: '2rem',
        }}
      >
        <div
          style={{
            border: '1px solid var(--green-24)',
            background: 'rgba(0, 0, 0, 0.78)',
            padding: 'clamp(1.5rem, 4vw, 3rem)',
            position: 'relative',
            boxShadow: '0 0 60px rgba(102, 255, 0, 0.08)',
          }}
        >
          {/* Corner Brackets */}
          {[
            { top: -1, left: -1, borderTop: '2px solid var(--green)', borderLeft: '2px solid var(--green)' },
            { top: -1, right: -1, borderTop: '2px solid var(--green)', borderRight: '2px solid var(--green)' },
            { bottom: -1, left: -1, borderBottom: '2px solid var(--green)', borderLeft: '2px solid var(--green)' },
            { bottom: -1, right: -1, borderBottom: '2px solid var(--green)', borderRight: '2px solid var(--green)' },
          ].map((pos, i) => (
            <span
              key={i}
              aria-hidden="true"
              style={{ position: 'absolute', width: 16, height: 16, ...pos }}
            />
          ))}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: '1rem',
              marginBottom: '1.5rem',
              borderBottom: '1px solid var(--white-12)',
            }}
          >
            <span className="mono-dim">[ LOG // ENTRY_SEQUENCE ]</span>
            <span className="mono-label">STATUS: {ready ? 'READY' : 'STREAMING'}</span>
          </div>

          <div
            style={{
              minHeight: '150px',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(0.88rem, 1.8vw, 1.08rem)',
              lineHeight: 1.65,
            }}
          >
            {STORY_LINES.map((line, idx) => {
              if (idx > lineIndex) return null;
              const isCurrent = idx === lineIndex;
              const visibleText = isCurrent ? line.slice(0, charIndex) : line;
              const isQuote = idx === 2;
              const isFinal = idx === 3;

              return (
                <p
                  key={idx}
                  style={{
                    color: isFinal
                      ? 'var(--green)'
                      : isQuote
                      ? 'var(--white)'
                      : 'var(--white-70)',
                    fontWeight: isFinal ? 700 : 400,
                    textShadow: isFinal ? '0 0 12px rgba(102, 255, 0, 0.35)' : 'none',
                  }}
                >
                  {visibleText}
                  {isCurrent && !ready && (
                    <span
                      className="cursor-blink"
                      style={{
                        display: 'inline-block',
                        width: 9,
                        height: '1.1em',
                        background: 'var(--green)',
                        marginLeft: 4,
                        verticalAlign: 'text-bottom',
                      }}
                    />
                  )}
                </p>
              );
            })}
          </div>

          <div
            style={{
              marginTop: '2.25rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1.25rem',
            }}
          >
            <motion.button
              type="button"
              onClick={handleEnter}
              className="btn-primary"
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 1 }}
              whileTap={{ scale: 0.97 }}
            >
              <span>[ ENTER EXPERIENCE ]</span>
              <ArrowRight size={15} />
            </motion.button>

            <span className="mono-dim">
              CONTROLS: <strong style={{ color: 'var(--white)' }}>WASD</strong> MOVE ·{' '}
              <strong style={{ color: 'var(--green)' }}>SPACE / CLICK</strong> SELECT PC
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Metadata Line */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <span className="mono-dim">MLR INSTITUTE OF TECHNOLOGY · HYDERABAD</span>
        <span className="mono-dim">
          PRESS <strong style={{ color: 'var(--green)' }}>[SPACE]</strong> OR{' '}
          <strong style={{ color: 'var(--green)' }}>[ENTER]</strong> TO PROCEED
        </span>
      </div>
    </motion.div>
  );
}
