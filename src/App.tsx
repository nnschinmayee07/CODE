import { useCallback, useReducer, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CustomCursor } from './components/CustomCursor';
import { StoryIntro } from './components/StoryIntro';
import { RoomExperience } from './components/RoomExperience';
import { PCBootSequence } from './components/PCBootSequence';
import { SiteView } from './components/SiteView';
import { sound } from './utils/sound';
import {
  experienceReducer,
  getInitialExperienceState,
  isBootPhase,
  isRoomPhase,
  viewForState,
  type ExperienceEvent,
} from './state/experienceMachine';

export default function App() {
  const [state, dispatch] = useReducer(experienceReducer, undefined, () =>
    getInitialExperienceState()
  );
  const [soundEnabled, setSoundEnabled] = useState(true);

  const send = useCallback((event: ExperienceEvent) => dispatch(event), []);

  const toggleSound = useCallback(() => {
    const next = sound.toggle();
    setSoundEnabled(next);
  }, []);

  const view = viewForState(state);

  return (
    <>
      <div className="film-grain" aria-hidden="true" />
      <CustomCursor />

      <AnimatePresence mode="wait">
        {view === 'STORY' && (
          <StoryIntro
            key="story"
            onEnterRoom={() => send({ type: 'ENTER_ROOM' })}
            onSkipToSite={() => send({ type: 'SKIP_TO_WEBSITE' })}
            soundEnabled={soundEnabled}
            onToggleSound={toggleSound}
          />
        )}

        {view === 'ROOM' && isRoomPhase(state) && (
          <RoomExperience
            key="room"
            phase={state}
            onReady={() => send({ type: 'ROOM_READY' })}
            onDeskEntered={() => send({ type: 'DESK_ENTERED' })}
            onDeskLeft={() => send({ type: 'DESK_LEFT' })}
            onInteract={() => send({ type: 'INTERACT' })}
            onFocusComplete={() => send({ type: 'FOCUS_COMPLETE' })}
            onFallbackBoot={() => send({ type: 'FALLBACK_BOOT' })}
            onSkipToSite={() => send({ type: 'SKIP_TO_WEBSITE' })}
            soundEnabled={soundEnabled}
            onToggleSound={toggleSound}
          />
        )}

        {view === 'BOOT' && isBootPhase(state) && (
          <PCBootSequence
            key="boot"
            onLogoReveal={() => send({ type: 'BOOT_COMPLETE' })}
            onExpandStart={() => send({ type: 'LOGO_REVEALED' })}
            onComplete={() => send({ type: 'TRANSITION_COMPLETE' })}
            onSkip={() => send({ type: 'SKIP_TO_WEBSITE' })}
          />
        )}

        {view === 'SITE' && (
          <SiteView
            key="site"
            onReturnToRoom={() => send({ type: 'RETURN_TO_ROOM' })}
            soundEnabled={soundEnabled}
            onToggleSound={toggleSound}
          />
        )}
      </AnimatePresence>
    </>
  );
}
