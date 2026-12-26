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

const TOTAL_CHARS = STORY_LINES.reduce((sum, line) => sum + line.length, 0);

// Natural typing rhythm: fast fingers with small variations, a short beat
// between words, longer beats after punctuation, and an occasional hesitation.
function typingDelay(line: string, index: number, instant: boolean): number {
  if (instant) return 8;
  const char = line[index];
  let delay = 38 + Math.random() * 46; // 38-84 ms per key
  if (char === ' ') delay = 52 + Math.random() * 70; // beat between words
  if (char === ',' || char === ';' || char === ':') delay += 110 + Math.random() * 90;
  if (char === '.' || char === '!' || char === '?') delay += 220 + Math.random() * 160;
  if (char !== char.toLowerCase() && char === char.toUpperCase()) {
    delay += 28 + Math.random() * 34; // shift key for capitals
  }
  if (index > 4 && Math.random() < 0.06) {
    delay += 130 + Math.random() * 240; // brief human hesitation
  }
  return delay;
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
  const instantType =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
      const char = currentLine[charIndex];
      const delay = typingDelay(currentLine, charIndex, instantType);
      const timer = window.setTimeout(() => {
        if (char !== ' ' && Math.random() < 0.62) {
          sound.playTypeTick();
        }
        setCharIndex((c) => c + 1);
      }, delay);
      return () => window.clearTimeout(timer);
    }

    // Short breath between lines, slightly varied so it never feels robotic.
    const pauseTimer = window.setTimeout(
      () => {
        setLineIndex((l) => l + 1);
        setCharIndex(0);
      },
      instantType ? 0 : 420 + Math.random() * 260
    );
    return () => window.clearTimeout(pauseTimer);
  }, [doorDone, lineIndex, charIndex, instantType]);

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

  const typedChars =
    STORY_LINES.slice(0, lineIndex).reduce((sum, line) => sum + line.length, 0) +
    (lineIndex < STORY_LINES.length ? Math.min(charIndex, STORY_LINES[lineIndex].length) : 0);
  const progress = ready ? 100 : Math.round((typedChars / TOTAL_CHARS) * 100);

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
      <div className="crt-scanlines" style={{ position: 'absolute', inset: 0, opacity: 0.35 }} />
      <div className="crt-vignette" style={{ position: 'absolute', inset: 0, opacity: 0.85 }} />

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
          <span className="story-live-dot" />
          <span className="mono-label">{BRAND.fullName}</span>
          <span className="mono-dim" style={{ display: 'inline-block' }}>
            // {BRAND.roomLabel}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <button
            type="button"
            onClick={onToggleSound}
            className="hud-btn"
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            style={{ color: soundEnabled ? 'var(--green)' : 'var(--white-50)' }}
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
            className="hud-btn"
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
        <div className="story-shell">
          {/* Corner Brackets */}
          <span aria-hidden="true" className="story-corner story-corner-tl" />
          <span aria-hidden="true" className="story-corner story-corner-tr" />
          <span aria-hidden="true" className="story-corner story-corner-bl" />
          <span aria-hidden="true" className="story-corner story-corner-br" />

          <div className="story-head">
            <span className="story-head-label">
              [ LOG // ENTRY_SEQUENCE ]
            </span>
            <span className="story-status" data-ready={ready}>
              STATUS: {ready ? 'READY' : 'STREAMING'}
            </span>
          </div>

          <div className="story-body">
            {STORY_LINES.map((line, idx) => {
              if (idx > lineIndex) return null;
              const isTyping = idx === lineIndex;
              const visibleText = isTyping ? line.slice(0, charIndex) : line;
              const hiddenText = isTyping ? line.slice(charIndex) : '';
              const tone = idx === 3 ? ' final' : idx === 2 ? ' quote' : '';

              return (
                <p key={idx} className={`story-line${tone}`} aria-label={line}>
                  <span className="story-line-index" aria-hidden="true">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="story-line-text" aria-hidden="true">
                    {visibleText}
                    {hiddenText && <span className="story-ghost">{hiddenText}</span>}
                    {isTyping && !ready && <span className="type-caret" />}
                  </span>
                </p>
              );
            })}
          </div>

          <div
            style={{
              marginTop: '2.1rem',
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

          <div className="story-progress" aria-hidden="true">
            <span style={{ width: `${progress}%` }} />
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
