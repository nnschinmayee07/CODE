import * as THREE from 'three';

// Strict palette: bright green, black, white only.
export const PALETTE = {
  green: 0x66ff00,
  white: 0xffffff,
  black: 0x000000,
} as const;

// Walkable camera bounds inside the lab (room walls are at +/-5.94 on X and +/-6.92 on Z).
// The front limit sits just in front of the front wall; the desk, chair,
// pedestal and rack colliders (colliders.ts) stop the camera before them.
export const ROOM_BOUNDS = {
  minX: -5.1,
  maxX: 5.1,
  minZ: -6.2,
  maxZ: 5.85,
};

export const EYE_HEIGHT = 1.66;
export const SPAWN_POSITION = new THREE.Vector3(0, EYE_HEIGHT, 4.6);

// Hero workstation target and the radius in which the desk counts as "found".
// 2.2 m from the CRT: the visitor must stand at the beacon ring or the desk
// front. On the centre line the zone starts at z = -2.32; the beacon centre is
// at z = -2.6, the desk front stops the camera at z = -3.385.
export const DESK_TARGET = new THREE.Vector3(0, 1.24, -4.48);
export const DESK_ZONE_RADIUS = 2.2;

// Camera position at the end of the focus move (in front of the CRT screen).
export const FOCUS_POSITION = new THREE.Vector3(0, 1.37, -3.48);

// Movement feel: top speed (m/s), acceleration while input is held (1/s),
// braking after release (1/s), and the player circle radius for furniture collision (m).
export const MOVE_SPEED = 3.2;
export const MOVE_ACCEL = 14;
export const MOVE_DECEL = 16;
export const PLAYER_RADIUS = 0.34;

export const FOV_DESKTOP = 56;
export const FOV_NARROW = 68;

// Look controls
export const POINTER_SENSITIVITY = 0.0022;
export const DRAG_SENSITIVITY = 0.0045;
export const START_PITCH = -0.05;
export const PITCH_MIN = -0.7;
export const PITCH_MAX = 0.5;
