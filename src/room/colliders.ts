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

// Chair group at (0.75, 0, -2.95), rotated -0.62 rad. Its rotated corners reach
// 0.47 m from the centre. Radius 0.38 plus the player radius 0.34 stops the
// camera 0.25 m before the nearest corner and keeps the x=0 guide line and the
// beacon clear (0.75 > 0.72).
const CHAIR: FurnitureCollider = {
  kind: 'circle',
  x: 0.75,
  z: -2.95,
  radius: 0.38,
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
