import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { Monitor } from 'lucide-react';
import { BRAND } from '../data/clubData';
import { sound } from '../utils/sound';
import type { RoomPhase } from '../state/experienceMachine';
import {
  DESK_TARGET,
  EYE_HEIGHT,
  FOCUS_POSITION,
  FOV_DESKTOP,
  FOV_NARROW,
  PALETTE,
  SPAWN_POSITION,
} from '../room/constants';
import { buildRoom } from '../room/buildRoom';
import { LAB_COLLIDERS } from '../room/colliders';
import { deskDistance, isAtDesk } from '../room/deskZone';
import { createLookControls } from '../room/lookControls';
import {
  createMover,
  EMPTY_MOVE_KEYS,
  MOVE_KEY_BY_CODE,
  type MoveKey,
  type MoveKeys,
  type Mover,
} from '../room/movement';
import { RoomHUD } from '../room/RoomHUD';

interface RoomExperienceProps {
  phase: RoomPhase;
  onReady: () => void;
  onDeskEntered: () => void;
  onDeskLeft: () => void;
  onInteract: () => void;
  onFocusComplete: () => void;
  onFallbackBoot: () => void;
  onSkipToSite: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const RENDERER_ATTEMPTS: THREE.WebGLRendererParameters[] = [
  { antialias: true, powerPreference: 'high-performance' },
  { antialias: true, powerPreference: 'default' },
  { antialias: false, powerPreference: 'default' },
  { antialias: false, powerPreference: 'low-power' },
];

// Create the WebGL renderer with a few fallback settings. Some browsers and
// GPU drivers reject one set of attributes but accept another.
function createLabRenderer(): { renderer: THREE.WebGLRenderer | null; error: string } {
  let error = '';
  for (const params of RENDERER_ATTEMPTS) {
    try {
      return { renderer: new THREE.WebGLRenderer({ ...params, alpha: false }), error: '' };
    } catch (cause) {
      error = cause instanceof Error ? cause.message : String(cause);
    }
  }
  return { renderer: null, error: error || 'WebGL 2 is not available in this browser.' };
}

// React shell for the 3D lab: owns the renderer, the frame loop and the
// connection to the experience state machine. Scene content lives in src/room/*.
export function RoomExperience({
  phase,
  onReady,
  onDeskEntered,
  onDeskLeft,
  onInteract,
  onFocusComplete,
  onFallbackBoot,
  onSkipToSite,
  soundEnabled,
  onToggleSound,
}: RoomExperienceProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const moverRef = useRef<Mover | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [renderAttempt, setRenderAttempt] = useState(0);
  const autoRetriedRef = useRef(false);
  const [locked, setLocked] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [activeKeys, setActiveKeys] = useState<MoveKeys>({ ...EMPTY_MOVE_KEYS });
  const [distanceMeters, setDistanceMeters] = useState(9.1);
  const [clockText, setClockText] = useState('');

  // Refs read by the frame loop and event listeners.
  const phaseRef = useRef<RoomPhase>(phase);
  phaseRef.current = phase;
  const callbacksRef = useRef({ onReady, onDeskEntered, onDeskLeft, onInteract, onFocusComplete });
  callbacksRef.current = { onReady, onDeskEntered, onDeskLeft, onInteract, onFocusComplete };
  const startFocusRef = useRef<() => void>(() => {});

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

  // The state machine enters PC_INTERACTION -> start the camera focus move.
  useEffect(() => {
    if (phase === 'PC_INTERACTION') startFocusRef.current();
  }, [phase]);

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

  // Manual retry from the 2D fallback screen: remount the 3D scene.
  const retryRenderer = useCallback(() => {
    autoRetriedRef.current = false;
    setWebglError(null);
    setRenderAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const created = createLabRenderer();
    if (!created.renderer) {
      setWebglError(created.error);
      // The GPU process can be busy or restarting; try once more on its own.
      let retryTimer: number | undefined;
      if (!autoRetriedRef.current) {
        autoRetriedRef.current = true;
        retryTimer = window.setTimeout(() => {
          setWebglError(null);
          setRenderAttempt((n) => n + 1);
        }, 900);
      }
      return () => window.clearTimeout(retryTimer);
    }
    const renderer = created.renderer;
    setWebglError(null);
    autoRetriedRef.current = false;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(PALETTE.black, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const canvas = renderer.domElement;
    canvas.style.touchAction = 'none';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(PALETTE.black);
    scene.fog = new THREE.FogExp2(PALETTE.black, 0.055);

    const camera = new THREE.PerspectiveCamera(
      width < 700 ? FOV_NARROW : FOV_DESKTOP,
      width / height,
      0.1,
      60
    );
    camera.position.copy(SPAWN_POSITION);
    camera.rotation.order = 'YXZ';

    const room = buildRoom(scene);
    const look = createLookControls(canvas, setLocked);
    const mover = createMover(LAB_COLLIDERS);
    moverRef.current = mover;

    // Reduced motion preference (evaluated in JS, not only in CSS)
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    const onMotionPrefChange = () => {
      reducedMotion = motionQuery.matches;
    };
    motionQuery.addEventListener('change', onMotionPrefChange);

    // Camera focus move state
    let focusing = false;
    let focusProgress = 0;
    const focusStartPos = new THREE.Vector3();
    const focusStartLook = new THREE.Vector3();
    const focusLook = new THREE.Vector3();
    let bobPhase = 0;
    let inDeskZone = false;
    let readyFired = false;
    let lastStateUpdate = 0;

    const startFocus = () => {
      if (focusing) return;
      focusing = true;
      focusProgress = 0;
      look.enabled = false;
      mover.clear();
      setActiveKeys({ ...mover.keys });
      focusStartPos.copy(camera.position);
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      focusStartLook.copy(camera.position).add(forward.multiplyScalar(4));
      room.setDeskHighlight(true);
      sound.unlock();
      sound.playClick();
    };
    startFocusRef.current = startFocus;

    const onKeyDown = (e: KeyboardEvent) => {
      // SPACE must never scroll the page while in the lab.
      if (e.code === 'Space') e.preventDefault();
      if (focusing) return;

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
        // Interact only when the desk is detected and the visitor is not moving.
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

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.fov = w < 700 ? FOV_NARROW : FOV_DESKTOP;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseAllKeys);
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      room.updateAmbient(elapsed, dt, reducedMotion);

      const phaseNow = phaseRef.current;
      const highlighting = focusing || phaseNow === 'PC_INTERACTION' || inDeskZone;
      room.drawCrt(elapsed, highlighting);

      if (focusing) {
        // Smooth camera zoom into the CRT screen
        focusProgress = Math.min(1, focusProgress + dt * 1.15);
        const eased = 1 - Math.pow(1 - focusProgress, 4);
        camera.position.lerpVectors(focusStartPos, FOCUS_POSITION, eased);
        focusLook.lerpVectors(focusStartLook, DESK_TARGET, eased);
        camera.lookAt(focusLook);
        room.crtGlow.intensity = 7.8 + eased * 4.2;

        if (focusProgress >= 1) {
          focusing = false;
          callbacksRef.current.onFocusComplete();
        }
      } else if (phaseNow !== 'PC_INTERACTION') {
        // WASD movement + first-person look
        const moving = mover.update(dt, look.yaw, camera.position);

        if (moving) {
          bobPhase += dt * 9.5;
          camera.position.y = EYE_HEIGHT + Math.sin(bobPhase) * 0.032;
          sound.playFootstep();
        } else {
          camera.position.y = THREE.MathUtils.lerp(
            camera.position.y,
            EYE_HEIGHT,
            1 - Math.exp(-dt * 8)
          );
        }

        look.update(dt);
        camera.rotation.y = look.yaw;
        camera.rotation.x = look.pitch;

        // Desk zone detection (proximity only; must stand at the workstation)
        const dist = deskDistance(camera.position);
        const inZone = isAtDesk(camera.position);
        if (inZone !== inDeskZone) {
          inDeskZone = inZone;
          room.setDeskHighlight(inZone);
          if (inZone) callbacksRef.current.onDeskEntered();
          else callbacksRef.current.onDeskLeft();
        }

        if (elapsed - lastStateUpdate > 0.12) {
          lastStateUpdate = elapsed;
          setDistanceMeters(Number(dist.toFixed(1)));
        }
      }

      renderer.render(scene, camera);

      if (!readyFired) {
        readyFired = true;
        callbacksRef.current.onReady();
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', releaseAllKeys);
      window.removeEventListener('resize', onResize);
      motionQuery.removeEventListener('change', onMotionPrefChange);
      look.dispose();
      moverRef.current = null;
      room.dispose(scene);
      renderer.dispose();
      // Free the GPU context so repeat visits never run out of WebGL contexts.
      renderer.forceContextLoss();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [renderAttempt]);

  // Graceful 2D fallback if WebGL is unavailable
  if (webglError !== null) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'var(--black)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1.5rem',
          padding: '2rem',
          textAlign: 'center',
        }}
      >
        <span className="mono-label">[ 2D LAB MODE // WEBGL UNAVAILABLE ]</span>
        <Monitor size={64} color="#66FF00" />
        <p style={{ maxWidth: 460, color: 'var(--white-70)' }}>
          You have entered {BRAND.fullName}. Press the button below to boot the lab terminal.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.9rem' }}>
          <button type="button" className="btn-primary" onClick={onFallbackBoot}>
            [ BOOT TERMINAL ]
          </button>
          <button type="button" className="btn-ghost" onClick={retryRenderer}>
            [ RETRY 3D LAB ]
          </button>
        </div>
        <span className="mono-dim" style={{ maxWidth: 520 }}>
          {webglError}
        </span>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 55,
        background: 'var(--black)',
        overflow: 'hidden',
        touchAction: 'none',
      }}
    >
      {/* Three.js Canvas Mount */}
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

      {/* Subtle Vignette */}
      <div
        className="crt-vignette"
        style={{ position: 'absolute', inset: 0, opacity: 0.45, pointerEvents: 'none' }}
      />

      <RoomHUD
        phase={phase}
        locked={locked}
        touch={isTouchDevice}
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
