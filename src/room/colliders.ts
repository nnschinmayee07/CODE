import { CHAIR_X, CHAIR_Z } from './constants';

// Furniture collision footprints for the lab in world space (X/Z plane).
// Footprints are measured from the meshes in buildRoom.ts.
// The player is a circle (PLAYER_RADIUS in constants.ts) that slides along these.

export type FurnitureCollider =
  | { kind: 'box'; minX: number; maxX: number; minZ: number; maxZ: number }
  | { kind: 'circle'; x: number; z: number; radius: number };

// Desk group at (0, 0, -4.45): top slab 3.5 x 1.45. The legs and everything on
// the desk sit inside the slab footprint.
const DESK: FurnitureCollider = {
  kind: 'box',
  minX: -1.75,
  maxX: 1.75,
  minZ: -5.175,
  maxZ: -3.725,
};

// Chair centred at the desk (CHAIR_X, CHAIR_Z), facing the CRT. Seat 0.68 x 0.65,
// backrest reaches z + 0.33. Radius 0.42 plus the player radius 0.34 stops the
// camera 0.42 m behind the chair back, just inside the desk zone.
const CHAIR: FurnitureCollider = {
  kind: 'circle',
  x: CHAIR_X,
  z: CHAIR_Z,
  radius: 0.42,
};

// Wireframe sculpture pedestal at (-3.5, 0.45, -4.3): 0.85 x 0.85 box.
const PEDESTAL: FurnitureCollider = {
  kind: 'box',
  minX: -3.925,
  maxX: -3.075,
  minZ: -4.725,
  maxZ: -3.875,
};

// Server rack at (5.35, 1.4, -1.6): 0.95 x 2.1 box.
const RACK: FurnitureCollider = {
  kind: 'box',
  minX: 4.875,
  maxX: 5.825,
  minZ: -2.65,
  maxZ: -0.55,
};

export const LAB_COLLIDERS: readonly FurnitureCollider[] = [DESK, CHAIR, PEDESTAL, RACK];
