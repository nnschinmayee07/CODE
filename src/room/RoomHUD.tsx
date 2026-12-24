import { motion } from 'framer-motion';
import { Monitor, Volume2, VolumeX } from 'lucide-react';
import { BRAND } from '../data/clubData';
import type { RoomPhase } from '../state/experienceMachine';
import type { MoveKey, MoveKeys } from './movement';

interface RoomHUDProps {
  phase: RoomPhase;
  locked: boolean;
  touch: boolean;
  distanceMeters: number;
  clockText: string;
  activeKeys: MoveKeys;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSkip: () => void;
  onInteract: () => void;
  onTouchKey: (key: MoveKey, pressed: boolean) => void;
}

// Screen-space overlay for the 3D lab: telemetry, reticle, prompts, control guide.
export function RoomHUD({
  phase,
  locked,
  touch,
  distanceMeters,
  clockText,
  activeKeys,
  soundEnabled,
  onToggleSound,
  onSkip,
  onInteract,
  onTouchKey,
}: RoomHUDProps) {
  const canInteract = phase === 'DESK_DETECTED';
  const focusing = phase === 'PC_INTERACTION';

  return (
    <>
      {/* Top HUD Telemetry */}
      <div
        style={{
          position: 'absolute',
          top: 'clamp(1rem, 2.5vw, 1.75rem)',
          left: 'clamp(1rem, 2.5vw, 2rem)',
          right: 'clamp(1rem, 2.5vw, 2rem)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.85rem',
            padding: '0.5rem 0.9rem',
            border: '1px solid var(--green-40)',
            background: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(6px)',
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
          <span className="mono-label">{BRAND.roomLabel}</span>
          <span
            className="mono-dim"
            style={{ borderLeft: '1px solid var(--white-18)', paddingLeft: '0.75rem' }}
          >
            PC: {distanceMeters}m
          </span>
          {clockText && (
            <span
              className="mono-dim"
              style={{ borderLeft: '1px solid var(--white-18)', paddingLeft: '0.75rem' }}
            >
              {clockText}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', pointerEvents: 'auto' }}>
          <button
            type="button"
            onClick={onToggleSound}
            className="mono-dim"
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.5rem 0.75rem',
              border: '1px solid var(--white-18)',
              background: 'rgba(0,0,0,0.72)',
              color: soundEnabled ? 'var(--green)' : 'var(--white-50)',
            }}
          >
            {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span>{soundEnabled ? 'SFX' : 'MUTE'}</span>
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="mono-dim"
            style={{
              padding: '0.5rem 0.85rem',
              border: '1px solid var(--white-18)',
              background: 'rgba(0,0,0,0.72)',
            }}
          >
            SKIP →
          </button>
        </div>
      </div>

      {/* Center Reticle */}
      {!focusing && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: canInteract ? 28 : 10,
            height: canInteract ? 28 : 10,
            border: `1.5px solid ${canInteract ? '#66FF00' : 'rgba(255,255,255,0.45)'}`,
            transition: 'all 0.2s ease',
            pointerEvents: 'none',
            boxShadow: canInteract ? '0 0 14px rgba(102,255,0,0.5)' : 'none',
          }}
        />
      )}

      {/* Contextual Objective / Interact Prompt */}
      {!focusing && (
        <div
          style={{
            position: 'absolute',
            bottom: touch ? '9.5rem' : 'clamp(2.2rem, 5vw, 3.25rem)',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.65rem',
            width: 'max-content',
            maxWidth: '90vw',
          }}
        >
          {canInteract ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.6rem',
              }}
            >
              <span
                role="status"
                style={{
                  padding: '0.5rem 1.1rem',
                  border: '1px solid var(--green-40)',
                  background: 'rgba(0, 0, 0, 0.78)',
                  backdropFilter: 'blur(6px)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  color: 'var(--green)',
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                }}
              >
                YOU FOUND YOUR TERMINAL
              </span>

              {touch ? (
                <button
                  type="button"
                  onClick={onInteract}
                  className="btn-primary"
                  style={{ boxShadow: '0 0 32px rgba(102, 255, 0, 0.5)' }}
                >
                  <Monitor size={15} />
                  <span>TAP TO POWER ON</span>
                </button>
              ) : (
                <div
                  className="btn-primary"
                  style={{
                    boxShadow: '0 0 32px rgba(102, 255, 0, 0.5)',
                    pointerEvents: 'none',
                  }}
                >
                  <Monitor size={15} />
                  <span>PRESS SPACE TO POWER ON</span>
                </div>
              )}
            </motion.div>
          ) : (
            <div
              style={{
                padding: '0.6rem 1.15rem',
                border: '1px solid var(--white-18)',
                background: 'rgba(0, 0, 0, 0.72)',
                backdropFilter: 'blur(6px)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.74rem',
                letterSpacing: '0.14em',
                color: 'var(--white-85)',
                textTransform: 'uppercase',
                pointerEvents: 'none',
              }}
            >
              OBJECTIVE: <span style={{ color: 'var(--green)' }}>WALK TO DESK</span> &amp; FIND YOUR
              TERMINAL
            </div>
          )}
        </div>
      )}

      {/* Desktop Control Guide: WASD + SPACE */}
      {!touch && !focusing && (
        <div
          style={{
            position: 'absolute',
            bottom: '1.75rem',
            left: '2rem',
            display: 'flex',
            alignItems: 'flex-end',
            gap: '1rem',
            pointerEvents: 'none',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <KeyCap label="W" active={activeKeys.w} />
            <div style={{ display: 'flex', gap: 4 }}>
              <KeyCap label="A" active={activeKeys.a} />
              <KeyCap label="S" active={activeKeys.s} />
              <KeyCap label="D" active={activeKeys.d} />
            </div>
          </div>
          <div
            style={{
              height: 32,
              paddingInline: '0.9rem',
              border: `1px solid ${canInteract ? 'var(--green)' : 'var(--white-30)'}`,
              background: canInteract ? 'var(--green-14)' : 'rgba(0,0,0,0.72)',
              color: canInteract ? 'var(--green)' : 'var(--white-50)',
              display: 'inline-flex',
              alignItems: 'center',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.68rem',
              letterSpacing: '0.14em',
            }}
          >
            SPACE // SELECT
          </div>
        </div>
      )}

      {/* Desktop Mouse Look Guide */}
      {!touch && !focusing && (
        <div
          className="mono-dim"
          style={{
            position: 'absolute',
            bottom: '1.75rem',
            right: '2rem',
            pointerEvents: 'none',
            textAlign: 'right',
          }}
        >
          {locked ? 'MOUSE CAPTURED · ESC TO RELEASE' : 'CLICK TO CAPTURE MOUSE · DRAG TO LOOK'}
        </div>
      )}

      {/* Touch Controls: move pad + drag-to-look */}
      {touch && !focusing && (
        <div
          style={{
            position: 'absolute',
            bottom: '1.5rem',
            left: '1.25rem',
            right: '1.25rem',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              pointerEvents: 'auto',
            }}
          >
            <TouchBtn label="W" active={activeKeys.w} onToggle={(p) => onTouchKey('w', p)} />
            <div style={{ display: 'flex', gap: 6 }}>
              <TouchBtn label="A" active={activeKeys.a} onToggle={(p) => onTouchKey('a', p)} />
              <TouchBtn label="S" active={activeKeys.s} onToggle={(p) => onTouchKey('s', p)} />
              <TouchBtn label="D" active={activeKeys.d} onToggle={(p) => onTouchKey('d', p)} />
            </div>
          </div>
          <span className="mono-dim">DRAG TO LOOK</span>
        </div>
      )}
    </>
  );
}

function KeyCap({ label, active }: { label: string; active: boolean }) {
  return (
    <div
      style={{
        width: 32,
        height: 32,
        border: `1px solid ${active ? 'var(--green)' : 'var(--white-30)'}`,
        background: active ? 'var(--green)' : 'rgba(0,0,0,0.72)',
        color: active ? 'var(--black)' : 'var(--white-85)',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.72rem',
        fontWeight: 700,
        display: 'grid',
        placeItems: 'center',
        transition: 'all 0.12s ease',
      }}
    >
      {label}
    </div>
  );
}

function TouchBtn({
  label,
  active,
  onToggle,
}: {
  label: string;
  active: boolean;
  onToggle: (pressed: boolean) => void;
}) {
  return (
    <button
      type="button"
      onPointerDown={() => onToggle(true)}
      onPointerUp={() => onToggle(false)}
      onPointerLeave={() => onToggle(false)}
      onPointerCancel={() => onToggle(false)}
      style={{
        width: 48,
        height: 48,
        border: `1.5px solid ${active ? 'var(--green)' : 'var(--white-50)'}`,
        background: active ? 'var(--green)' : 'rgba(0,0,0,0.72)',
        color: active ? 'var(--black)' : 'var(--white)',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.9rem',
        fontWeight: 700,
        display: 'grid',
        placeItems: 'center',
        userSelect: 'none',
      }}
    >
      {label}
    </button>
  );
}
