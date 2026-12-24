// Explicit 9-state machine that drives the whole CODE Club experience:
// INTRO -> ROOM_ENTRY -> EXPLORATION -> DESK_DETECTED -> PC_INTERACTION
//       -> BOOT_SEQUENCE -> LOGO_REVEAL -> WEBSITE_TRANSITION -> WEBSITE

export const EXPERIENCE_STATES = [
  'INTRO',
  'ROOM_ENTRY',
  'EXPLORATION',
  'DESK_DETECTED',
  'PC_INTERACTION',
  'BOOT_SEQUENCE',
  'LOGO_REVEAL',
  'WEBSITE_TRANSITION',
  'WEBSITE',
] as const;

export type ExperienceState = (typeof EXPERIENCE_STATES)[number];

export type ExperienceEvent =
  | { type: 'ENTER_ROOM' } // INTRO -> ROOM_ENTRY
  | { type: 'ROOM_READY' } // ROOM_ENTRY -> EXPLORATION
  | { type: 'DESK_ENTERED' } // EXPLORATION -> DESK_DETECTED
  | { type: 'DESK_LEFT' } // DESK_DETECTED -> EXPLORATION
  | { type: 'INTERACT' } // DESK_DETECTED -> PC_INTERACTION
  | { type: 'FOCUS_COMPLETE' } // PC_INTERACTION -> BOOT_SEQUENCE
  | { type: 'FALLBACK_BOOT' } // ROOM_ENTRY | EXPLORATION | DESK_DETECTED -> BOOT_SEQUENCE (no WebGL)
  | { type: 'BOOT_COMPLETE' } // BOOT_SEQUENCE -> LOGO_REVEAL
  | { type: 'LOGO_REVEALED' } // LOGO_REVEAL -> WEBSITE_TRANSITION
  | { type: 'TRANSITION_COMPLETE' } // WEBSITE_TRANSITION -> WEBSITE
  | { type: 'SKIP_TO_WEBSITE' } // any state except WEBSITE -> WEBSITE
  | { type: 'RETURN_TO_ROOM' }; // WEBSITE -> ROOM_ENTRY

export type ExperienceEventType = ExperienceEvent['type'];

type TransitionTable = {
  [S in ExperienceState]?: Partial<Record<ExperienceEventType, ExperienceState>>;
};

const TRANSITIONS: TransitionTable = {
  INTRO: {
    ENTER_ROOM: 'ROOM_ENTRY',
    SKIP_TO_WEBSITE: 'WEBSITE',
  },
  ROOM_ENTRY: {
    ROOM_READY: 'EXPLORATION',
    FALLBACK_BOOT: 'BOOT_SEQUENCE',
    SKIP_TO_WEBSITE: 'WEBSITE',
  },
  EXPLORATION: {
    DESK_ENTERED: 'DESK_DETECTED',
    FALLBACK_BOOT: 'BOOT_SEQUENCE',
    SKIP_TO_WEBSITE: 'WEBSITE',
  },
  DESK_DETECTED: {
    DESK_LEFT: 'EXPLORATION',
    INTERACT: 'PC_INTERACTION',
    FALLBACK_BOOT: 'BOOT_SEQUENCE',
    SKIP_TO_WEBSITE: 'WEBSITE',
  },
  PC_INTERACTION: {
    FOCUS_COMPLETE: 'BOOT_SEQUENCE',
    SKIP_TO_WEBSITE: 'WEBSITE',
  },
  BOOT_SEQUENCE: {
    BOOT_COMPLETE: 'LOGO_REVEAL',
    SKIP_TO_WEBSITE: 'WEBSITE',
  },
  LOGO_REVEAL: {
    LOGO_REVEALED: 'WEBSITE_TRANSITION',
    SKIP_TO_WEBSITE: 'WEBSITE',
  },
  WEBSITE_TRANSITION: {
    TRANSITION_COMPLETE: 'WEBSITE',
    SKIP_TO_WEBSITE: 'WEBSITE',
  },
  WEBSITE: {
    RETURN_TO_ROOM: 'ROOM_ENTRY',
  },
};

// Pure reducer. Events that are not valid for the current state are ignored.
export function experienceReducer(
  state: ExperienceState,
  event: ExperienceEvent
): ExperienceState {
  return TRANSITIONS[state]?.[event.type] ?? state;
}

export type ExperienceView = 'STORY' | 'ROOM' | 'BOOT' | 'SITE';

export type RoomPhase = Extract<
  ExperienceState,
  'ROOM_ENTRY' | 'EXPLORATION' | 'DESK_DETECTED' | 'PC_INTERACTION'
>;

export type BootPhase = Extract<
  ExperienceState,
  'BOOT_SEQUENCE' | 'LOGO_REVEAL' | 'WEBSITE_TRANSITION'
>;

export function isRoomPhase(state: ExperienceState): state is RoomPhase {
  return (
    state === 'ROOM_ENTRY' ||
    state === 'EXPLORATION' ||
    state === 'DESK_DETECTED' ||
    state === 'PC_INTERACTION'
  );
}

export function isBootPhase(state: ExperienceState): state is BootPhase {
  return (
    state === 'BOOT_SEQUENCE' ||
    state === 'LOGO_REVEAL' ||
    state === 'WEBSITE_TRANSITION'
  );
}

export function viewForState(state: ExperienceState): ExperienceView {
  if (state === 'INTRO') return 'STORY';
  if (isRoomPhase(state)) return 'ROOM';
  if (isBootPhase(state)) return 'BOOT';
  return 'SITE';
}

// Direct access helpers:
//   /?site  -> opens the website immediately
//   /?room  -> skips the story intro and starts in the lab
export function getInitialExperienceState(
  search: string = typeof window !== 'undefined' ? window.location.search : ''
): ExperienceState {
  const params = new URLSearchParams(search);
  if (params.has('site')) return 'WEBSITE';
  if (params.has('room')) return 'ROOM_ENTRY';
  return 'INTRO';
}
