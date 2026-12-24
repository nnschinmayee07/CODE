import type { Vector3 } from 'three';
import { DESK_TARGET, DESK_ZONE_RADIUS } from './constants';

// Distance from the camera to the CRT workstation target (m).
export function deskDistance(position: Vector3): number {
  return position.distanceTo(DESK_TARGET);
}

// True when the visitor stands inside the interaction zone at the workstation.
export function isAtDesk(position: Vector3): boolean {
  return deskDistance(position) <= DESK_ZONE_RADIUS;
}
