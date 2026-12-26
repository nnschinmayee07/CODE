import { Fragment } from 'react';
import { motion } from 'framer-motion';
import { Armchair, Cpu, Monitor, Volume2, VolumeX } from 'lucide-react';
import { BRAND } from '../data/clubData';
import type { RoomPhase } from '../state/experienceMachine';
import type { DeskStep } from './deskZone';
import type { MoveKey, MoveKeys } from './movement';

interface RoomHUDProps {
  phase: RoomPhase;
  deskStep: DeskStep;
  cpuOn: boolean;
  locked: boolean;
  touch: boolean;
  // Prop or desk object currently under the reticle (click / E to use).
  target: { name: string; action: string } | null;
  distanceMeters: number;
  clockText: string;
  activeKeys: MoveKeys;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSkip: () => void;
  onInteract: () => void;
  onPropInteract: () => void;
  onTouchKey: (key: MoveKey, pressed: boolean) => void;
}

// Workstation sequence shown in the step tracker and the prompt.
const DESK_STEPS: { label: string }[] = [
  { label: 'SIT' },
  { label: 'POWER CPU' },
  { label: 'OPEN TERMINAL' },
];

const STEP_INDEX: Record<DeskStep, number> = {
  APPROACH: 0,
  SIT: 0,
  CPU: 1,
  TERMINAL: 2,
};

const PROMPT_COPY: Record<
  DeskStep,
  { label: string; desktop: string; touch: string }
> = {
  APPROACH: {
    label: 'YOU FOUND YOUR TERMINAL',
    desktop: 'PRESS SPACE TO SIT IN CHAIR',
    touch: 'TAP TO SIT IN CHAIR',
  },
  SIT: {
    label: 'TAKING YOUR SEAT',
    desktop: 'SCOOTING IN...',
    touch: 'SCOOTING IN...',
  },
  CPU: {
    label: 'SEATED AT THE TERMINAL // CPU IS OFF',
    desktop: 'PRESS SPACE TO POWER ON CPU',
    touch: 'TAP TO POWER ON CPU',
  },
  TERMINAL: {
    label: 'CPU ONLINE // TERMINAL IS READY',
    desktop: 'PRESS SPACE TO OPEN TERMINAL',
    touch: 'TAP TO OPEN TERMINAL',
  },
};

// Screen-space overlay for the 3D lab: telemetry, reticle, prompts, control guide.
export function RoomHUD({
  phase,
  deskStep,
  cpuOn,
  locked,
  touch,
  target,
  distanceMeters,
  clockText,
  activeKeys,
  soundEnabled,
  onToggleSound,
  onSkip,
  onInteract,
  onPropInteract,
  onTouchKey,
}: RoomHUDProps) {
  const canInteract = phase === 'DESK_DETECTED';
  const focusing = phase === 'PC_INTERACTION';
  const propTarget = target !== null;
  const reticleActive = canInteract || propTarget;
  const activeStep = STEP_INDEX[deskStep];
  const prompt = PROMPT_COPY[deskStep];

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
        <div className="hud-chip">
          <span className="story-live-dot" />
          <span className="mono-label">{BRAND.roomLabel}</span>
          <span className="hud-divider" />
          <span className="mono-dim" style={{ fontVariantNumeric: 'tabular-nums' }}>
            PC: {distanceMeters}m
          </span>
          <span className="hud-divider" />
          <span
            className="mono-dim"
            style={cpuOn ? { color: 'var(--green)' } : undefined}
          >
            CPU: {cpuOn ? 'ON' : 'OFF'}
          </span>
          {clockText && (
            <>
              <span className="hud-divider" />
              <span className="mono-dim" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {clockText}
              </span>
            </>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', pointerEvents: 'auto' }}>
          <button
            type="button"
            onClick={onToggleSound}
            className="hud-btn"
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            style={{ color: soundEnabled ? 'var(--green)' : 'var(--white-50)' }}
          >
            {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span>{soundEnabled ? 'SFX' : 'MUTE'}</span>
          </button>

          <button type="button" onClick={onSkip} className="hud-btn">
            SKIP →
          </button>
        </div>
      </div>

      {/* Center Reticle */}
      {!focusing && (
        <div
          className="hud-reticle"
          data-active={reticleActive}
          data-target={propTarget}
          aria-hidden="true"
        >
          <motion.span
            className="hud-reticle-pulse"
            animate={
              reticleActive
                ? { scale: [1, 1.45], opacity: [0.6, 0] }
                : { scale: 1, opacity: 0 }
            }
            transition={
              reticleActive
                ? { duration: canInteract ? 1.5 : 2.2, repeat: Infinity, ease: 'easeOut' }
                : { duration: 0.2 }
            }
          />
          <span className="hud-reticle-frame" />
          <span className="hud-reticle-core" />
        </div>
      )}

      {/* Aimed prop prompt: click / E to use */}
      {!focusing && propTarget && target && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(50% + 42px)',
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: touch ? 'auto' : 'none',
          }}
        >
          <motion.div
            key={target.name}
            className="hud-target"
            data-touch={touch}
            role={touch ? undefined : 'status'}
            initial={{ opacity: 0, y: 6, filter: 'blur(3px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onPointerDown={touch ? onPropInteract : undefined}
          >
            <span className="hud-target-key">{touch ? 'TAP' : 'E'}</span>
            <span className="hud-target-action">{target.action}</span>
            <span className="hud-target-sep" />
            <span className="hud-target-name">{target.name}</span>
            {!touch && <span className="hud-target-alt">CLICK</span>}
          </motion.div>
        </div>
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
              initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.7rem',
              }}
            >
              <div className="hud-steps" aria-hidden="true">
                {DESK_STEPS.map((item, idx) => (
                  <Fragment key={item.label}>
                    {idx > 0 && <span className="hud-step-sep" />}
                    <span
                      className="hud-step"
                      data-state={
                        idx < activeStep ? 'done' : idx === activeStep ? 'active' : 'todo'
                      }
                    >
                      <span className="hud-step-index">{`0${idx + 1}`}</span>
                      {item.label}
                    </span>
                  </Fragment>
                ))}
              </div>

              <span
                key={deskStep}
                role="status"
                className="mono-label"
                style={{ letterSpacing: '0.22em' }}
              >
                {prompt.label}
              </span>

              {deskStep === 'SIT' ? (
                <div className="hud-cta" style={{ pointerEvents: 'none', opacity: 0.72 }}>
                  <Armchair size={15} />
                  <span>{prompt.desktop}</span>
                </div>
              ) : touch ? (
                <motion.button
                  type="button"
                  onClick={onInteract}
                  className="hud-cta"
                  whileTap={{ scale: 0.97 }}
                >
                  <StepIcon step={deskStep} />
                  <span>{prompt.touch}</span>
                </motion.button>
              ) : (
                <div className="hud-cta" style={{ pointerEvents: 'none' }}>
                  <StepIcon step={deskStep} />
                  <span>{prompt.desktop}</span>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="hud-pill"
              style={{ pointerEvents: 'none' }}
            >
              <span>
                OBJECTIVE: <span style={{ color: 'var(--green)' }}>WALK TO DESK</span> &amp; FIND
                YOUR TERMINAL
              </span>
            </motion.div>
          )}
        </div>
      )}

      {/* Desktop Control Guide: WASD + SPACE */}
      {!touch && !focusing && (
        <div
          style={{
            position: 'absolute',
            bottom: '1.5rem',
            left: '1.75rem',
            display: 'flex',
            alignItems: 'flex-end',
            gap: '0.9rem',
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
            className="hud-btn"
            style={{
              height: 30,
              paddingBlock: 0,
              pointerEvents: 'none',
              borderColor: canInteract ? 'var(--green-40)' : 'var(--white-12)',
              background: canInteract ? 'var(--green-08)' : undefined,
              color: canInteract ? 'var(--green)' : 'var(--white-50)',
            }}
          >
            SPACE // SELECT
          </div>
          <div
            className="hud-btn"
            style={{
              height: 30,
              paddingBlock: 0,
              pointerEvents: 'none',
              borderColor: propTarget ? 'var(--green-40)' : 'var(--white-12)',
              background: propTarget ? 'var(--green-08)' : undefined,
              color: propTarget ? 'var(--green)' : 'var(--white-50)',
            }}
          >
            E // USE
          </div>
        </div>
      )}

      {/* Desktop Mouse Look Guide */}
      {!touch && !focusing && (
        <div
          className="mono-dim"
          style={{
            position: 'absolute',
            bottom: '1.6rem',
            right: '1.75rem',
            pointerEvents: 'none',
            textAlign: 'right',
          }}
        >
          {locked
            ? 'MOUSE CAPTURED · ESC TO RELEASE'
            : 'CLICK TO CAPTURE MOUSE · DRAG TO LOOK'}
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
          <span className="mono-dim" style={{ paddingBottom: '0.6rem' }}>
            DRAG TO LOOK
          </span>
        </div>
      )}
    </>
  );
}

function StepIcon({ step }: { step: DeskStep }) {
  if (step === 'CPU') return <Cpu size={15} />;
  if (step === 'TERMINAL') return <Monitor size={15} />;
  return <Armchair size={15} />;
}

function KeyCap({ label, active }: { label: string; active: boolean }) {
  return (
    <div className="hud-key" data-active={active}>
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
      className="hud-touch-btn"
      data-active={active}
      onPointerDown={() => onToggle(true)}
      onPointerUp={() => onToggle(false)}
      onPointerLeave={() => onToggle(false)}
      onPointerCancel={() => onToggle(false)}
    >
      {label}
    </button>
  );
}
