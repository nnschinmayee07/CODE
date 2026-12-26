import {
  DRAG_SENSITIVITY,
  PITCH_MAX,
  PITCH_MIN,
  POINTER_SENSITIVITY,
  START_PITCH,
} from './constants';

export interface LookController {
  enabled: boolean;
  readonly locked: boolean;
  readonly yaw: number;
  readonly pitch: number;
  // Jump the view to a fixed direction (used when the visitor sits down).
  setAngles(yaw: number, pitch: number): void;
  update(dt: number): void;
  dispose(): void;
}

// First-person look control.
// Main control: click the canvas to capture the mouse (Pointer Lock); ESC releases it.
// Fallback: drag to look (touch, pen, or when Pointer Lock is not available).
export function createLookControls(
  canvas: HTMLCanvasElement,
  onLockChange: (locked: boolean) => void
): LookController {
  let enabled = true;
  let yaw = 0;
  let pitch = START_PITCH;
  let targetYaw = 0;
  let targetPitch = START_PITCH;
  let locked = false;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let useDragFallback = typeof canvas.requestPointerLock !== 'function';

  const clampPitch = (value: number) => Math.min(PITCH_MAX, Math.max(PITCH_MIN, value));

  const applyLook = (dx: number, dy: number, sensitivity: number) => {
    if (!enabled) return;
    targetYaw -= dx * sensitivity;
    targetPitch = clampPitch(targetPitch - dy * sensitivity);
  };

  const requestLock = () => {
    if (locked || useDragFallback) return;
    try {
      const result = canvas.requestPointerLock() as unknown;
      if (result && typeof (result as Promise<void>).catch === 'function') {
        (result as Promise<void>).catch(() => {
          useDragFallback = true;
        });
      }
    } catch {
      useDragFallback = true;
    }
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!locked) return;
    applyLook(e.movementX || 0, e.movementY || 0, POINTER_SENSITIVITY);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (!enabled) return;
    if (e.pointerType === 'mouse') {
      if (locked) return;
      if (!useDragFallback) {
        requestLock();
        return;
      }
    }
    // Touch, pen, or drag fallback.
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Pointer capture is optional.
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!dragging || locked) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    applyLook(dx, dy, DRAG_SENSITIVITY);
  };

  const endDrag = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      // Pointer capture may already be released.
    }
  };

  const onPointerLockChange = () => {
    const next = document.pointerLockElement === canvas;
    if (next === locked) return;
    locked = next;
    dragging = false;
    if (locked) {
      // Start from the current view so capture never jumps the camera.
      targetYaw = yaw;
      targetPitch = pitch;
    }
    onLockChange(locked);
  };

  const onPointerLockError = () => {
    useDragFallback = true;
    onLockChange(false);
  };

  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('pointerlockchange', onPointerLockChange);
  document.addEventListener('pointerlockerror', onPointerLockError);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  const setAngles = (nextYaw: number, nextPitch: number) => {
    yaw = nextYaw;
    targetYaw = nextYaw;
    pitch = clampPitch(nextPitch);
    targetPitch = pitch;
  };

  const update = (dt: number) => {
    if (!enabled) return;
    const k = 1 - Math.exp(-dt * 20);
    yaw += (targetYaw - yaw) * k;
    pitch += (targetPitch - pitch) * k;
  };

  const dispose = () => {
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('pointerlockchange', onPointerLockChange);
    document.removeEventListener('pointerlockerror', onPointerLockError);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', endDrag);
    canvas.removeEventListener('pointercancel', endDrag);
    if (document.pointerLockElement === canvas) {
      document.exitPointerLock();
    }
  };

  return {
    get enabled() {
      return enabled;
    },
    set enabled(value: boolean) {
      enabled = value;
    },
    get locked() {
      return locked;
    },
    get yaw() {
      return yaw;
    },
    get pitch() {
      return pitch;
    },
    setAngles,
    update,
    dispose,
  };
}
