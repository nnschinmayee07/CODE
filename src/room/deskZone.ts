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

// Workstation sequence: walk up -> sit in the chair -> power on the CPU ->
// open the terminal.
export type DeskStep = 'APPROACH' | 'SIT' | 'CPU' | 'TERMINAL';

export type DeskTargetId = 'chair' | 'cpu' | 'terminal';

// Aim prompt text for the three interactive desk objects.
export const DESK_TARGETS: Record<DeskTargetId, { name: string; action: string }> = {
  chair: { name: 'CHAIR', action: 'SIT' },
  cpu: { name: 'CPU TOWER', action: 'POWER ON' },
  terminal: { name: 'TERMINAL', action: 'OPEN' },
};
