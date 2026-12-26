import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { motion } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import { sound } from '../utils/sound';
import type { RoomPhase } from '../state/experienceMachine';
import {
  DESK_TARGET,
  EYE_HEIGHT,
  FOCUS_POSITION,
  FOV_DESKTOP,
  FOV_NARROW,
  PALETTE,
  SIT_LOOK,
  SIT_POSITION,
  SPAWN_POSITION,
} from '../room/constants';
import { buildRoom, LAB_PROPS, type LabPropId } from '../room/buildRoom';
import { LAB_COLLIDERS } from '../room/colliders';
import {
  DESK_TARGETS,
  deskDistance,
  isAtDesk,
  type DeskStep,
  type DeskTargetId,
} from '../room/deskZone';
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
  onSkipToSite: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

// View direction when the visitor sits in the desk chair, facing the CRT.
const SIT_DIR = SIT_LOOK.clone().sub(SIT_POSITION);
const SIT_YAW = Math.atan2(-SIT_DIR.x, -SIT_DIR.z);
const SIT_PITCH = Math.asin(SIT_DIR.y / SIT_DIR.length());

const CONTEXT_ATTEMPTS: WebGLContextAttributes[] = [
  { alpha: false, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false },
  { alpha: false, antialias: true, powerPreference: 'default', failIfMajorPerformanceCaveat: false },
  { alpha: false, antialias: false, powerPreference: 'default', failIfMajorPerformanceCaveat: false },
  { alpha: false, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: false },
];

// Ask the browser for a WebGL 2 context ourselves. This lets us try several
// attribute sets and read the real reason from webglcontextcreationerror when
// all of them fail. The context is then handed to Three.js.
function createLabRenderer(): { renderer: THREE.WebGLRenderer | null; error: string } {
  let error = '';
  for (const attributes of CONTEXT_ATTEMPTS) {
    const canvas = document.createElement('canvas');
    let status = '';
    const onCreationError = (event: Event) => {
      const message = (event as WebGLContextEvent).statusMessage;
      if (message) status = message;
    };
    canvas.addEventListener('webglcontextcreationerror', onCreationError, false);
    let context: WebGL2RenderingContext | null = null;
    try {
      context = canvas.getContext('webgl2', attributes) as WebGL2RenderingContext | null;
    } catch (cause) {
      status = cause instanceof Error ? cause.message : String(cause);
    }
    canvas.removeEventListener('webglcontextcreationerror', onCreationError, false);
    if (!context) {
      error = status || error || 'WebGL 2 is not available in this browser.';
      continue;
    }
    try {
      const renderer = new THREE.WebGLRenderer({
        canvas,
        context: context as unknown as WebGLRenderingContext,
        alpha: false,
        antialias: attributes.antialias,
      });
      return { renderer, error: '' };
    } catch (cause) {
      context.getExtension('WEBGL_lose_context')?.loseContext();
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
  const [aimedProp, setAimedProp] = useState<LabPropId | null>(null);
  const aimedRef = useRef<LabPropId | null>(null);
  const triggerAimedRef = useRef<() => void>(() => {});
  const [aimedDesk, setAimedDesk] = useState<DeskTargetId | null>(null);
  const aimedDeskRef = useRef<DeskTargetId | null>(null);
  const [deskStep, setDeskStep] = useState<DeskStep>('APPROACH');
  const deskStepRef = useRef<DeskStep>('APPROACH');
  const [cpuOn, setCpuOn] = useState(false);
  const cpuOnRef = useRef(false);
  const triggerDeskRef = useRef<() => void>(() => {});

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

  // Looping background track while the visitor is inside the 3D lab.
  useEffect(() => {
    sound.startAmbient();
    return () => sound.stopAmbient();
  }, []);

  // The state machine enters PC_INTERACTION -> start the camera focus move.
  useEffect(() => {
    if (phase === 'PC_INTERACTION') startFocusRef.current();
  }, [phase]);

  const handleTouchKey = useCallback((key: MoveKey, pressed: boolean) => {
    const mover = moverRef.current;
    if (!mover) return;
    // No walking once the visitor is seated at the terminal.
    if (pressed && deskStepRef.current !== 'APPROACH') return;
    mover.setKey(key, pressed);
    setActiveKeys({ ...mover.keys });
    if (pressed) sound.unlock();
  }, []);

  const handlePropInteract = useCallback(() => {
    triggerAimedRef.current();
  }, []);

  // SPACE key or the touch CTA: run the next step of the desk sequence.
  const handlePrimaryAction = useCallback(() => {
    triggerDeskRef.current();
  }, []);

  const handleSkip = useCallback(() => {
    sound.unlock();
    sound.playClick();
    onSkipToSite();
  }, [onSkipToSite]);

  // Manual retry from the WebGL error screen: remount the 3D scene.
  const retryRenderer = useCallback(() => {
    autoRetriedRef.current = false;
    setWebglError(null);
    setRenderAttempt((n) => n + 1);
  }, []);

  // While the WebGL error card is visible, rebuild the lab as soon as the tab
  // gets focus again (the GPU process may have recovered).
  useEffect(() => {
    if (webglError === null) return;
    const retry = () => {
      if (document.visibilityState === 'hidden') return;
      autoRetriedRef.current = false;
      setWebglError(null);
      setRenderAttempt((n) => n + 1);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') retry();
    };
    window.addEventListener('focus', retry);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', retry);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [webglError]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const created = createLabRenderer();
    if (!created.renderer) {
      console.warn('3D lab unavailable:', created.error);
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(PALETTE.black, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const canvas = renderer.domElement;
    canvas.style.touchAction = 'none';
    container.appendChild(canvas);

    // Rebuild the lab if the GPU resets or drops the WebGL context.
    let contextLostTimer: number | undefined;
    const onContextLost = (event: Event) => {
      event.preventDefault();
      console.warn('3D lab WebGL context lost; rebuilding the scene.');
      setWebglError('WebGL context lost. The GPU reset or ran out of memory.');
      contextLostTimer = window.setTimeout(() => {
        setWebglError(null);
        setRenderAttempt((n) => n + 1);
      }, 1200);
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);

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
    aimedRef.current = null;
    setAimedProp(null);
    aimedDeskRef.current = null;
    setAimedDesk(null);
    deskStepRef.current = 'APPROACH';
    setDeskStep('APPROACH');
    cpuOnRef.current = false;
    setCpuOn(false);

    // Cinematic bloom pipeline. Falls back to direct render if unsupported.
    let composer: EffectComposer | null = null;
    try {
      const target = new THREE.WebGLRenderTarget(width, height, {
        type: THREE.HalfFloatType,
        samples: 4,
      });
      composer = new EffectComposer(renderer, target);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), 0.42, 0.5, 0.6));
      composer.addPass(new OutputPass());
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(width, height);
    } catch (cause) {
      console.warn('Bloom post-processing unavailable; using direct render:', cause);
      composer = null;
    }
    scene.updateMatrixWorld();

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
    let sitting = false;
    let sitProgress = 0;
    const sitStartPos = new THREE.Vector3();
    const sitStartLook = new THREE.Vector3();
    const sitLook = new THREE.Vector3();

    // Aim raycast for the interactive room props (click / E to use).
    const raycaster = new THREE.Raycaster();
    raycaster.far = 7.5;
    const screenCenter = new THREE.Vector2(0, 0);
    let aimedNow: LabPropId | null = null;
    let aimedDeskNow: DeskTargetId | null = null;
    let lastAimCheck = 0;

    const setAimed = (next: LabPropId | null) => {
      if (next === aimedNow) return;
      aimedNow = next;
      aimedRef.current = next;
      setAimedProp(next);
      room.setAimedProp(next);
    };

    const setAimedDeskNow = (next: DeskTargetId | null) => {
      if (next === aimedDeskNow) return;
      aimedDeskNow = next;
      aimedDeskRef.current = next;
      setAimedDesk(next);
      room.setAimedDesk(next);
    };

    const triggerAimed = () => {
      if (focusing || sitting || phaseRef.current === 'PC_INTERACTION') return;

      if (inDeskZone) {
        // Desk sequence: click the chair, then the CPU tower, then the terminal.
        const deskAim = aimedDeskRef.current;
        if (deskAim === 'chair' && deskStepRef.current === 'APPROACH') startSit();
        else if (deskAim === 'cpu' && deskStepRef.current === 'CPU' && !cpuOnRef.current)
          powerCpu();
        else if (deskAim === 'terminal' && deskStepRef.current === 'TERMINAL' && cpuOnRef.current)
          openTerminal();
        return;
      }

      const id = aimedRef.current;
      if (!id) return;
      sound.unlock();
      room.triggerProp(id);
      if (id === 'rack') sound.playPing();
      else if (id === 'sculpture') sound.playSpin();
      else if (id === 'lamp') sound.playSwitch();
      else sound.playTypeTick();
    };
    triggerAimedRef.current = triggerAimed;

    const startFocus = () => {
      if (focusing) return;
      focusing = true;
      focusProgress = 0;
      look.enabled = false;
      mover.clear();
      setActiveKeys({ ...mover.keys });
      setAimed(null);
      setAimedDeskNow(null);
      focusStartPos.copy(camera.position);
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      focusStartLook.copy(camera.position).add(forward.multiplyScalar(4));
      room.setDeskHighlight(true);
      sound.unlock();
      sound.playClick();
    };
    startFocusRef.current = startFocus;

    // Desk sequence: sit in the chair -> power on the CPU -> open the terminal.
    const startSit = () => {
      if (phaseRef.current !== 'DESK_DETECTED' || sitting || focusing) return;
      if (deskStepRef.current !== 'APPROACH') return;
      sitting = true;
      sitProgress = 0;
      deskStepRef.current = 'SIT';
      setDeskStep('SIT');
      look.enabled = false;
      mover.clear();
      setActiveKeys({ ...mover.keys });
      setAimed(null);
      setAimedDeskNow(null);
      sitStartPos.copy(camera.position);
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      sitStartLook.copy(camera.position).add(forward.multiplyScalar(4));
      room.setDeskHighlight(true);
      sound.unlock();
      sound.playSwitch();
    };

    const powerCpu = () => {
      if (cpuOnRef.current || focusing || phaseRef.current !== 'DESK_DETECTED') return;
      if (deskStepRef.current !== 'CPU') return;
      cpuOnRef.current = true;
      setCpuOn(true);
      room.setCpuPower(true);
      deskStepRef.current = 'TERMINAL';
      setDeskStep('TERMINAL');
      setAimedDeskNow(null);
      sound.unlock();
      sound.playPowerOn();
    };

    const openTerminal = () => {
      if (focusing || phaseRef.current !== 'DESK_DETECTED') return;
      if (deskStepRef.current !== 'TERMINAL' || !cpuOnRef.current) return;
      room.setTerminalOpen(true);
      callbacksRef.current.onInteract();
    };

    // SPACE (desktop) and the HUD button (touch) run the next step of the sequence.
    const triggerPrimary = () => {
      if (focusing || sitting || phaseRef.current !== 'DESK_DETECTED') return;
      const step = deskStepRef.current;
      if (step === 'APPROACH') {
        if (!mover.isPressed() && !mover.isGliding()) startSit();
      } else if (step === 'CPU') {
        powerCpu();
      } else if (step === 'TERMINAL') {
        openTerminal();
      }
    };
    triggerDeskRef.current = triggerPrimary;

    const onKeyDown = (e: KeyboardEvent) => {
      // SPACE must never scroll the page while in the lab.
      if (e.code === 'Space') e.preventDefault();
      if (focusing) return;

      if (e.code === 'KeyE' && !e.repeat) {
        triggerAimed();
        return;
      }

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
          triggerPrimary();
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
      composer?.setSize(w, h);
    };

    // While the mouse is captured, a left click uses the aimed prop.
    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0 || !look.locked) return;
      triggerAimed();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseAllKeys);
    window.addEventListener('resize', onResize);
    document.addEventListener('mousedown', onMouseDown);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      room.updateAmbient(elapsed, dt, reducedMotion);

      const phaseNow = phaseRef.current;
      const engaged = focusing || phaseNow === 'PC_INTERACTION';
      room.drawCrt(elapsed, engaged);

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
        const seated = deskStepRef.current !== 'APPROACH';

        if (sitting) {
          // Slide the camera down into the chair seat.
          sitProgress = Math.min(1, sitProgress + dt * 1.7);
          const eased =
            sitProgress < 0.5
              ? 4 * sitProgress * sitProgress * sitProgress
              : 1 - Math.pow(-2 * sitProgress + 2, 3) / 2;
          camera.position.lerpVectors(sitStartPos, SIT_POSITION, eased);
          sitLook.lerpVectors(sitStartLook, SIT_LOOK, eased);
          camera.lookAt(sitLook);
          camera.position.y += Math.sin(elapsed * 9) * 0.004 * (1 - eased);

          if (sitProgress >= 1) {
            sitting = false;
            look.setAngles(SIT_YAW, SIT_PITCH);
            look.enabled = true;
            deskStepRef.current = 'CPU';
            setDeskStep('CPU');
          }
        } else if (seated) {
          // Seated at the terminal: look around, no walking.
          look.update(dt);
          camera.rotation.y = look.yaw;
          camera.rotation.x = look.pitch;
          camera.position.copy(SIT_POSITION);
          if (!reducedMotion) {
            camera.position.y += Math.sin(elapsed * 1.6) * 0.004;
          }
        } else {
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
          const inZone = isAtDesk(camera.position);
          if (inZone !== inDeskZone) {
            inDeskZone = inZone;
            room.setDeskHighlight(inZone);
            if (inZone) callbacksRef.current.onDeskEntered();
            else callbacksRef.current.onDeskLeft();
          }
        }

        // Aim pick: room props outside the desk zone; chair, CPU and terminal at the desk.
        if (elapsed - lastAimCheck > 0.05) {
          lastAimCheck = elapsed;
          if (sitting) {
            setAimed(null);
            setAimedDeskNow(null);
          } else if (inDeskZone) {
            setAimed(null);
            camera.updateMatrixWorld();
            raycaster.setFromCamera(screenCenter, camera);
            const hits = raycaster.intersectObjects(room.deskInteractables, false);
            let next: DeskTargetId | null = null;
            for (const hit of hits) {
              const id = hit.object.userData.deskId as DeskTargetId | undefined;
              if (!id) continue;
              if (seated) {
                if (id === 'chair') continue;
                if (id === 'cpu' && cpuOnRef.current) continue;
                if (id === 'terminal' && !cpuOnRef.current) continue;
              } else if (id !== 'chair') {
                continue;
              }
              next = id;
              break;
            }
            setAimedDeskNow(next);
          } else {
            setAimedDeskNow(null);
            camera.updateMatrixWorld();
            raycaster.setFromCamera(screenCenter, camera);
            const hit = raycaster.intersectObjects(room.interactables, false)[0];
            const id = (hit?.object.userData.propId as LabPropId | undefined) ?? null;
            setAimed(id);
          }
        }

        if (elapsed - lastStateUpdate > 0.12) {
          lastStateUpdate = elapsed;
          setDistanceMeters(Number(deskDistance(camera.position).toFixed(1)));
        }
      }

      if (composer) composer.render();
      else renderer.render(scene, camera);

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
      document.removeEventListener('mousedown', onMouseDown);
      motionQuery.removeEventListener('change', onMotionPrefChange);
      triggerAimedRef.current = () => {};
      triggerDeskRef.current = () => {};
      aimedDeskRef.current = null;
      look.dispose();
      moverRef.current = null;
      composer?.dispose();
      room.dispose(scene);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      window.clearTimeout(contextLostTimer);
      renderer.dispose();
      // Free the GPU context so repeat visits never run out of WebGL contexts.
      renderer.forceContextLoss();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [renderAttempt]);

  // No WebGL: the lab is 3D only, so show a recovery card with a retry.
  if (webglError !== null) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 55,
          background: 'var(--black)',
          overflow: 'hidden',
          display: 'grid',
          placeItems: 'center',
          padding: 'clamp(1.1rem, 4vw, 3rem)',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 50% 42%, rgba(102, 255, 0, 0.10), transparent 56%)',
            pointerEvents: 'none',
          }}
        />
        <div
          className="crt-vignette"
          style={{ position: 'absolute', inset: 0, opacity: 0.5, pointerEvents: 'none' }}
        />

        <motion.section
          role="alert"
          className="gl-error"
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="gl-error-scan" aria-hidden="true" />
          <div className="gl-error-head">
            <span className="story-live-dot" />
            <span className="mono-label">3D LAB // DISPLAY OFFLINE</span>
            <span className="gl-error-code mono-dim">CC-LAB-01</span>
          </div>
          <h2>WEBGL COULD NOT START</h2>
          <p>
            The lab is 3D and needs WebGL to render. This browser has turned off its
            graphics process for now. Fully quit the browser (close every window), open it
            again, then load this page. Also keep{' '}
            <strong>“Use graphics acceleration when available”</strong> on in browser
            settings.
          </p>
          <div className="gl-error-detail">
            <span style={{ color: 'var(--white-50)' }}>ERR //</span> {webglError}
          </div>
          <div className="gl-error-actions">
            <motion.button
              type="button"
              onClick={retryRenderer}
              className="hud-cta gl-error-cta"
              whileTap={{ scale: 0.97 }}
            >
              <RotateCw size={14} />
              <span>RETRY 3D LAB</span>
            </motion.button>
            <button type="button" onClick={handleSkip} className="hud-btn">
              SKIP TO WEBSITE →
            </button>
          </div>
          <div className="gl-error-foot">
            TIP // IN CHROME OPEN chrome://restart · OR USE EDGE / FIREFOX
          </div>
        </motion.section>
      </motion.div>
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
        deskStep={deskStep}
        cpuOn={cpuOn}
        locked={locked}
        touch={isTouchDevice}
        target={aimedProp ? LAB_PROPS[aimedProp] : aimedDesk ? DESK_TARGETS[aimedDesk] : null}
        distanceMeters={distanceMeters}
        clockText={clockText}
        activeKeys={activeKeys}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onSkip={handleSkip}
        onInteract={handlePrimaryAction}
        onPropInteract={handlePropInteract}
        onTouchKey={handleTouchKey}
      />
    </motion.div>
  );
}
