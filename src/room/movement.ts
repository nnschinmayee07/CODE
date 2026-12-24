import * as THREE from 'three';
import {
  MOVE_ACCEL,
  MOVE_DECEL,
  MOVE_SPEED,
  PLAYER_RADIUS,
  ROOM_BOUNDS,
} from './constants';
import type { FurnitureCollider } from './colliders';

export type MoveKey = 'w' | 'a' | 's' | 'd';
export type MoveKeys = Record<MoveKey, boolean>;

export const EMPTY_MOVE_KEYS: MoveKeys = { w: false, a: false, s: false, d: false };

export const MOVE_KEY_BY_CODE: Record<string, MoveKey> = {
  KeyW: 'w',
  ArrowUp: 'w',
  KeyS: 's',
  ArrowDown: 's',
  KeyA: 'a',
  ArrowLeft: 'a',
  KeyD: 'd',
  ArrowRight: 'd',
};

export interface Mover {
  readonly keys: MoveKeys;
  setKey(key: MoveKey, pressed: boolean): void;
  clear(): void;
  // True while any movement key is held.
  isPressed(): boolean;
  // True while the camera still slides after keys are released.
  isGliding(): boolean;
  // Advance one frame. Returns true when a movement key is held.
  update(dt: number, yaw: number, position: THREE.Vector3): boolean;
}

// Speed below which the released camera is treated as stopped (m/s).
const GLIDE_EPSILON = 0.05;
// Passes per frame so a camera touching two colliders (desk and chair) settles fully.
const COLLIDER_PASSES = 5;

// Push that clears the player circle from one collider, or null when not touching.
// The camera moves at most 3.2 m/s * 0.05 s = 0.16 m per frame, less than
// PLAYER_RADIUS, so its centre cannot jump into a box between frames. The
// zero-length fallbacks only guard against a bad starting position.
function colliderPush(
  px: number,
  pz: number,
  collider: FurnitureCollider,
  radius: number
): { x: number; z: number } | null {
  if (collider.kind === 'box') {
    const nearestX = Math.max(collider.minX, Math.min(collider.maxX, px));
    const nearestZ = Math.max(collider.minZ, Math.min(collider.maxZ, pz));
    const dx = px - nearestX;
    const dz = pz - nearestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq >= radius * radius) return null;
    if (distSq < 1e-10) return { x: 0, z: radius };
    const dist = Math.sqrt(distSq);
    const push = radius - dist;
    return { x: (dx / dist) * push, z: (dz / dist) * push };
  }

  const dx = px - collider.x;
  const dz = pz - collider.z;
  const minDist = radius + collider.radius;
  const distSq = dx * dx + dz * dz;
  if (distSq >= minDist * minDist) return null;
  const dist = Math.sqrt(distSq);
  if (dist < 1e-6) return { x: 0, z: minDist };
  const push = minDist - dist;
  return { x: (dx / dist) * push, z: (dz / dist) * push };
}

// WASD movement relative to the look yaw: normalized input, fast start, short
// glide on release, clamped to the room bounds and slid around furniture.
export function createMover(colliders: readonly FurnitureCollider[] = []): Mover {
  const keys: MoveKeys = { ...EMPTY_MOVE_KEYS };
  // World-plane velocity: x = world X, y = world Z.
  const velocity = new THREE.Vector2(0, 0);

  return {
    keys,
    setKey(key, pressed) {
      keys[key] = pressed;
    },
    clear() {
      keys.w = false;
      keys.a = false;
      keys.s = false;
      keys.d = false;
    },
    isPressed() {
      return keys.w || keys.a || keys.s || keys.d;
    },
    isGliding() {
      return velocity.lengthSq() > GLIDE_EPSILON * GLIDE_EPSILON;
    },
    update(dt, yaw, position) {
      const inputX = (keys.d ? 1 : 0) - (keys.a ? 1 : 0);
      const inputZ = (keys.w ? 1 : 0) - (keys.s ? 1 : 0);
      const moving = inputX !== 0 || inputZ !== 0;

      // Normalize so diagonal movement is not faster than straight movement.
      let dirX = 0;
      let dirZ = 0;
      if (moving) {
        const invLen = 1 / Math.hypot(inputX, inputZ);
        dirX = inputX * invLen;
        dirZ = inputZ * invLen;
      }

      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      const desiredVx = (dirX * cosY - dirZ * sinY) * MOVE_SPEED;
      const desiredVz = (-dirX * sinY - dirZ * cosY) * MOVE_SPEED;

      // Fast acceleration while moving, slightly quicker braking on release
      // so SPACE becomes available soon after the camera stops.
      const rate = moving ? MOVE_ACCEL : MOVE_DECEL;
      const blend = 1 - Math.exp(-dt * rate);
      velocity.x += (desiredVx - velocity.x) * blend;
      velocity.y += (desiredVz - velocity.y) * blend;

      if (!moving && velocity.lengthSq() <= GLIDE_EPSILON * GLIDE_EPSILON) {
        velocity.set(0, 0);
      }

      let nextX = THREE.MathUtils.clamp(
        position.x + velocity.x * dt,
        ROOM_BOUNDS.minX,
        ROOM_BOUNDS.maxX
      );
      let nextZ = THREE.MathUtils.clamp(
        position.z + velocity.y * dt,
        ROOM_BOUNDS.minZ,
        ROOM_BOUNDS.maxZ
      );

      if (colliders.length > 0) {
        let hitX = 0;
        let hitZ = 0;
        for (let pass = 0; pass < COLLIDER_PASSES; pass++) {
          for (const collider of colliders) {
            const push = colliderPush(nextX, nextZ, collider, PLAYER_RADIUS);
            if (!push) continue;
            nextX += push.x;
            nextZ += push.z;
            hitX += push.x;
            hitZ += push.z;
          }
        }
        nextX = THREE.MathUtils.clamp(nextX, ROOM_BOUNDS.minX, ROOM_BOUNDS.maxX);
        nextZ = THREE.MathUtils.clamp(nextZ, ROOM_BOUNDS.minZ, ROOM_BOUNDS.maxZ);

        // Drop the velocity part that points into the furniture, keep the rest,
        // so the camera slides along a surface instead of sticking to it.
        const hitLength = Math.hypot(hitX, hitZ);
        if (hitLength > 1e-6) {
          const nx = hitX / hitLength;
          const nz = hitZ / hitLength;
          const into = velocity.x * nx + velocity.y * nz;
          if (into < 0) {
            velocity.x -= nx * into;
            velocity.y -= nz * into;
          }
        }
      }

      position.x = nextX;
      position.z = nextZ;
      return moving;
    },
  };
}
