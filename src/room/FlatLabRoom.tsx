import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { sound } from '../utils/sound';
import type { RoomPhase } from '../state/experienceMachine';
import { DESK_TARGET, DESK_ZONE_RADIUS, EYE_HEIGHT, SPAWN_POSITION } from './constants';
import { LAB_COLLIDERS } from './colliders';
import { deskDistance, isAtDesk } from './deskZone';
import {
  createMover,
  EMPTY_MOVE_KEYS,
  MOVE_KEY_BY_CODE,
  type MoveKey,
  type MoveKeys,
  type Mover,
} from './movement';
import { RoomHUD } from './RoomHUD';

interface FlatLabRoomProps {
  phase: RoomPhase;
  onReady: () => void;
  onDeskEntered: () => void;
  onDeskLeft: () => void;
  onInteract: () => void;
  onFocusComplete: () => void;
  onFallbackBoot: () => void;
  onSkipToSite: () => void;
  onRetry3D: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

// World metres -> SVG units (viewBox 120 x 140, 10 units per metre).
const toX = (x: number) => 60 + x * 10;
const toY = (z: number) => 70 + z * 10;

const ZONE_X = toX(DESK_TARGET.x);
const ZONE_Y = toY(DESK_TARGET.z);
const ZONE_R = DESK_ZONE_RADIUS * 10;
const BEACON_Y = toY(-2.6);

// Playable 2D top-down version of the lab. Used when the browser cannot
// create a WebGL context. It reuses the same movement, colliders, desk zone
// and HUD as the 3D room, so the whole experience still works.
export function FlatLabRoom({
  phase,
  onReady,
  onDeskEntered,
  onDeskLeft,
  onInteract,
  onFocusComplete,
  onFallbackBoot,
  onSkipToSite,
  onRetry3D,
  soundEnabled,
  onToggleSound,
}: FlatLabRoomProps) {
  const playerRef = useRef<SVGGElement | null>(null);
  const moverRef = useRef<Mover | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [activeKeys, setActiveKeys] = useState<MoveKeys>({ ...EMPTY_MOVE_KEYS });
  const [distanceMeters, setDistanceMeters] = useState(9.1);
  const [clockText, setClockText] = useState('');
  const [inDeskZone, setInDeskZone] = useState(false);

  const phaseRef = useRef<RoomPhase>(phase);
  phaseRef.current = phase;
  const callbacksRef = useRef({ onReady, onDeskEntered, onDeskLeft, onInteract, onFocusComplete });
  callbacksRef.current = { onReady, onDeskEntered, onDeskLeft, onInteract, onFocusComplete };

  // Live lab clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      );
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setIsTouchDevice(
      window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window
    );
  }, []);

  const handleTouchKey = useCallback((key: MoveKey, pressed: boolean) => {
    const mover = moverRef.current;
    if (!mover) return;
    mover.setKey(key, pressed);
    setActiveKeys({ ...mover.keys });
    if (pressed) sound.unlock();
  }, []);

  const handleSkip = useCallback(() => {
    sound.unlock();
    sound.playClick();
    onSkipToSite();
  }, [onSkipToSite]);

  // SPACE at the desk starts the focus move: hold briefly, then boot.
  useEffect(() => {
    if (phase !== 'PC_INTERACTION') return;
    const mover = moverRef.current;
    if (mover) {
      mover.clear();
      setActiveKeys({ ...mover.keys });
    }
    sound.unlock();
    sound.playClick();
    const timer = window.setTimeout(() => callbacksRef.current.onFocusComplete(), 750);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    const position = new THREE.Vector3(SPAWN_POSITION.x, EYE_HEIGHT, SPAWN_POSITION.z);
    const mover = createMover(LAB_COLLIDERS);
    moverRef.current = mover;

    let inZone = false;
    let readyFired = false;
    let lastStateUpdate = 0;
    let rafId = 0;
    let last = performance.now();

    const drawMarker = () => {
      const el = playerRef.current;
      if (!el) return;
      el.setAttribute(
        'transform',
        `translate(${toX(position.x).toFixed(2)} ${toY(position.z).toFixed(2)})`
      );
    };
    drawMarker();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (phaseRef.current !== 'PC_INTERACTION') {
        const moving = mover.update(dt, 0, position);
        if (moving) sound.playFootstep();

        const zoneNow = isAtDesk(position);
        if (zoneNow !== inZone) {
          inZone = zoneNow;
          setInDeskZone(zoneNow);
          if (zoneNow) callbacksRef.current.onDeskEntered();
          else callbacksRef.current.onDeskLeft();
        }

        drawMarker();
        if (now - lastStateUpdate > 120) {
          lastStateUpdate = now;
          setDistanceMeters(Number(deskDistance(position).toFixed(1)));
        }
      }

      if (!readyFired) {
        readyFired = true;
        callbacksRef.current.onReady();
      }
    };
    rafId = requestAnimationFrame(animate);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') e.preventDefault();
      if (phaseRef.current === 'PC_INTERACTION') return;

      const moveKey = MOVE_KEY_BY_CODE[e.code];
      if (moveKey) {
        if (!mover.keys[moveKey]) {
          mover.setKey(moveKey, true);
          setActiveKeys({ ...mover.keys });
        }
        sound.unlock();
        return;
      }

      if (e.code === 'Space' && !e.repeat) {
        if (
          phaseRef.current === 'DESK_DETECTED' &&
          !mover.isPressed() &&
          !mover.isGliding()
        ) {
          sound.unlock();
          callbacksRef.current.onInteract();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const moveKey = MOVE_KEY_BY_CODE[e.code];
      if (moveKey) {
        mover.setKey(moveKey, false);
        setActiveKeys({ ...mover.keys });
      }
    };

    const releaseAllKeys = () => {
      mover.clear();
      setActiveKeys({ ...mover.keys });
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseAllKeys);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', releaseAllKeys);
      moverRef.current = null;
    };
  }, []);

  const zooming = phase === 'PC_INTERACTION';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 55,
        background: 'var(--black)',
        overflow: 'hidden',
        touchAction: 'none',
      }}
    >
      {/* Faint backdrop grid */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(var(--green-04) 1px, transparent 1px), linear-gradient(90deg, var(--green-04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(circle at 50% 50%, #000 0%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 50%, #000 0%, transparent 78%)',
          pointerEvents: 'none',
        }}
      />
      <div className="crt-vignette" style={{ position: 'absolute', inset: 0, opacity: 0.55 }} />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '4.75rem 1rem 5.5rem',
        }}
      >
        <div className="flat-stage" data-zoom={zooming}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
            }}
          >
            <span className="mono-dim">[ 2D LAB MODE // WEBGL UNAVAILABLE ]</span>
            <button type="button" className="hud-btn" onClick={onFallbackBoot}>
              [ BOOT TERMINAL ]
            </button>
            <button type="button" className="hud-btn" onClick={onRetry3D}>
              [ RETRY 3D LAB ]
            </button>
          </div>

          <svg
            className="flat-map"
            viewBox="0 0 120 140"
            role="img"
            aria-label="Top-down map of the CODE Club lab with the workstation at the far end"
          >
            <defs>
              <pattern id="flat-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path
                  d="M 10 0 L 0 0 0 10"
                  fill="none"
                  stroke="rgba(102,255,0,0.09)"
                  strokeWidth="0.3"
                />
              </pattern>
              <radialGradient id="flat-crt-glow">
                <stop offset="0%" stopColor="#66FF00" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#66FF00" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Floor */}
            <rect x="0.6" y="0.8" width="118.8" height="138.4" fill="#000000" />
            <rect x="0.6" y="0.8" width="118.8" height="138.4" fill="url(#flat-grid)" />

            {/* Guide line from entry to desk */}
            <line
              x1="60"
              y1="132"
              x2="60"
              y2="52"
              stroke="rgba(102,255,0,0.4)"
              strokeWidth="0.45"
              strokeDasharray="2 2"
            />

            {/* Desk interaction zone */}
            <circle
              cx={ZONE_X}
              cy={ZONE_Y}
              r={ZONE_R}
              fill={inDeskZone ? 'rgba(102,255,0,0.09)' : 'rgba(102,255,0,0.035)'}
              stroke={inDeskZone ? 'rgba(102,255,0,0.75)' : 'rgba(102,255,0,0.22)'}
              strokeWidth="0.4"
              strokeDasharray="1.4 1.8"
            />

            {/* Pulsing standing beacon */}
            <g className="flat-beacon" data-active={inDeskZone}>
              <circle
                cx="60"
                cy={BEACON_Y}
                r="9.4"
                fill="none"
                stroke="#66FF00"
                strokeWidth="0.55"
              />
              <circle
                cx="60"
                cy={BEACON_Y}
                r="4.6"
                fill="none"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="0.35"
              />
            </g>

            {/* Room walls */}
            <rect
              x="0.6"
              y="0.8"
              width="118.8"
              height="138.4"
              fill="none"
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="0.6"
            />

            {/* Front wall poster behind the desk */}
            <rect
              x="42"
              y="1.8"
              width="36"
              height="5.4"
              fill="#000000"
              stroke="rgba(102,255,0,0.45)"
              strokeWidth="0.35"
            />
            <text
              x="60"
              y="5.55"
              textAnchor="middle"
              fontSize="2.7"
              letterSpacing="0.16"
              fill="#66FF00"
            >
              CODE CLUB // MLRIT
            </text>

            {/* Side wall labels */}
            <text
              transform="translate(4.1 70) rotate(-90)"
              textAnchor="middle"
              fontSize="2.1"
              letterSpacing="0.14"
              fill="rgba(255,255,255,0.3)"
            >
              MANIFESTO // 01
            </text>
            <text
              transform="translate(116 52) rotate(90)"
              textAnchor="middle"
              fontSize="2.1"
              letterSpacing="0.14"
              fill="rgba(255,255,255,0.3)"
            >
              NODE RACK
            </text>

            {/* Entry door */}
            <rect x="53" y="138.1" width="14" height="1.5" fill="#66FF00" opacity="0.85" />
            <text
              x="60"
              y="135.4"
              textAnchor="middle"
              fontSize="2.1"
              letterSpacing="0.16"
              fill="rgba(255,255,255,0.35)"
            >
              ENTRY // SPAWN
            </text>

            {/* Pedestal with wireframe sculpture */}
            <rect
              x="20.75"
              y="22.75"
              width="8.5"
              height="8.5"
              fill="#000000"
              stroke="rgba(255,255,255,0.32)"
              strokeWidth="0.4"
            />
            <polygon
              points="25,24.4 27.5,27 25,29.6 22.5,27"
              fill="none"
              stroke="#66FF00"
              strokeWidth="0.5"
            />

            {/* Workstation: desk, CRT monitor, keyboard */}
            <ellipse
              className="flat-glow"
              cx="60"
              cy="25.6"
              rx="21"
              ry="8.5"
              fill="url(#flat-crt-glow)"
            />
            <text
              x="60"
              y="15.3"
              textAnchor="middle"
              fontSize="2.3"
              letterSpacing="0.14"
              fill="rgba(255,255,255,0.45)"
            >
              WORKSTATION // CRT-01
            </text>
            <rect
              x="42.5"
              y="18.25"
              width="35"
              height="14.5"
              rx="0.4"
              fill="#000000"
              stroke={inDeskZone ? '#66FF00' : 'rgba(102,255,0,0.55)'}
              strokeWidth="0.5"
            />
            <rect
              x="52.5"
              y="20.2"
              width="15"
              height="10.2"
              rx="0.5"
              fill="#000000"
              stroke="#FFFFFF"
              strokeWidth="0.45"
            />
            <rect
              x="54"
              y="21.5"
              width="12"
              height="6.6"
              fill="#000000"
              stroke="#66FF00"
              strokeWidth="0.35"
            />
            <polygon
              points="60,22.3 62.7,24.8 60,27.3 57.3,24.8"
              fill="none"
              stroke="#66FF00"
              strokeWidth="0.35"
            />
            <rect x="55" y="28.55" width="10" height="0.4" fill="rgba(102,255,0,0.55)" />
            <rect
              x="53.5"
              y="31.6"
              width="13"
              height="1.5"
              rx="0.2"
              fill="#000000"
              stroke="rgba(102,255,0,0.4)"
              strokeWidth="0.3"
            />

            {/* Chair */}
            <circle
              cx={toX(0.75)}
              cy={toY(-2.95)}
              r="3.8"
              fill="#000000"
              stroke="rgba(255,255,255,0.32)"
              strokeWidth="0.4"
            />

            {/* Server rack */}
            <rect
              x="108.8"
              y="43.5"
              width="8.5"
              height="21"
              fill="#000000"
              stroke="rgba(255,255,255,0.32)"
              strokeWidth="0.4"
            />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect
                key={i}
                x="110.2"
                y={46 + i * 3.7}
                width="5.6"
                height="0.8"
                fill={i % 2 === 0 ? '#66FF00' : 'rgba(255,255,255,0.6)'}
              />
            ))}

            {/* Player marker (moved every frame) */}
            <g ref={playerRef} transform={`translate(${toX(SPAWN_POSITION.x)} ${toY(SPAWN_POSITION.z)})`}>
              <path
                d="M 0 0 L -8.5 -13.5 A 16 16 0 0 1 8.5 -13.5 Z"
                fill="rgba(102,255,0,0.10)"
              />
              <circle
                cx="0"
                cy="0"
                r="3.6"
                fill="#000000"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="0.4"
              />
              <polygon points="0,-4.6 3.1,3.1 0,1.7 -3.1,3.1" fill="#66FF00" />
              <circle cx="0" cy="0" r="0.9" fill="#FFFFFF" />
            </g>
          </svg>
        </div>
      </div>

      <RoomHUD
        phase={phase}
        locked={false}
        touch={isTouchDevice}
        flat
        distanceMeters={distanceMeters}
        clockText={clockText}
        activeKeys={activeKeys}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onSkip={handleSkip}
        onInteract={onInteract}
        onTouchKey={handleTouchKey}
      />
    </motion.div>
  );
}
