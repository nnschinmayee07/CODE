import { useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { BRAND } from '../data/clubData';
import { sound } from '../utils/sound';

interface DoorIntroProps {
  // Called when the door scene ends, or immediately when the visitor skips.
  onFinish: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

// Scene timeline in seconds.
const T_WALK = 0.45; // figure starts walking in
const WALK_DUR = 1.05; // figure reaches the door
const T_REACH = 1.5; // arm rises to the handle (hand on lever at ~2.0 s)
const REACH_DUR = 1.0; // reach, hold, then pull back
const T_DOOR = 2.05; // door swings open
const DOOR_DUR = 0.9;
const T_LIGHT = 2.1; // doorway light, cone, floor spill, rim light
const T_STEP = 2.5; // figure steps toward the open door
const T_FADE = 3.2; // scene fades to black
const T_DONE = 3.6; // scene ends, story lines start

// Keyframe times (fractions of the animation duration).
const WALK_T = [0, 0.25, 0.5, 0.75, 1];
const REACH_T = [0, 0.35, 0.5, 0.68, 1];

// Dust motes that drift in the doorway light.
const MOTES = [
  { x: 500, y: 300, r: 1.6, d: 0.0, dur: 1.4 },
  { x: 540, y: 210, r: 1.2, d: 0.15, dur: 1.5 },
  { x: 582, y: 340, r: 2.0, d: 0.05, dur: 1.3 },
  { x: 612, y: 180, r: 1.3, d: 0.3, dur: 1.5 },
  { x: 470, y: 400, r: 1.5, d: 0.2, dur: 1.4 },
  { x: 560, y: 404, r: 1.1, d: 0.35, dur: 1.3 },
  { x: 640, y: 280, r: 1.4, d: 0.1, dur: 1.6 },
];

// An outlined silhouette limb: a light outline stroke over a black core stroke.
// `outline` sets the outline strength (lower for the far-side limbs).
function Limb({ d, w = 9, outline = 0.85 }: { d: string; w?: number; outline?: number }) {
  return (
    <>
      <path
        d={d}
        fill="none"
        stroke={`rgba(255,255,255,${outline})`}
        strokeWidth={w + 5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={d}
        fill="none"
        stroke="#000000"
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

// Opening scene: a man walks to a closed door, opens it, and green light
// pours out. Strict palette only (#66FF00, #000000, #FFFFFF). Click, tap,
// Space/Enter or the SKIP button ends the scene at once.
export function DoorIntro({ onFinish }: DoorIntroProps) {
  const doneRef = useRef(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onFinish();
  }, [onFinish]);

  useEffect(() => {
    const timer = window.setTimeout(finish, T_DONE * 1000);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        sound.unlock();
        finish();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [finish]);

  // Door sound effect plays at the moment the door swings open.
  useEffect(() => {
    const doorTimer = window.setTimeout(() => sound.playDoorOpen(), T_DOOR * 1000);
    return () => window.clearTimeout(doorTimer);
  }, []);

  const handleSkip = () => {
    sound.unlock();
    sound.playClick();
    finish();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.65, ease: EASE_OUT }}
      onClick={finish}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'var(--black)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'clamp(1.25rem, 3.5vw, 2.75rem)',
        overflow: 'hidden',
      }}
    >
      {/* Subtle grid backdrop (same motif as the story screen) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(var(--green-08) 1px, transparent 1px), linear-gradient(90deg, var(--green-08) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(circle at 50% 55%, #000 0%, transparent 72%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 55%, #000 0%, transparent 72%)',
          pointerEvents: 'none',
        }}
      />
      <div className="crt-scanlines" style={{ position: 'absolute', inset: 0, opacity: 0.4 }} />
      <div className="crt-vignette" style={{ position: 'absolute', inset: 0 }} />

      {/* Top Bar */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span
            style={{
              width: 8,
              height: 8,
              background: 'var(--green)',
              boxShadow: '0 0 12px var(--green)',
              display: 'inline-block',
            }}
          />
          <span className="mono-label">{BRAND.fullName}</span>
          <span className="mono-dim" style={{ display: 'inline-block' }}>
            // {BRAND.roomLabel}
          </span>
        </div>
      </div>

      {/* Scene Stage (8:5, same box as the SVG viewBox) */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          minHeight: 0,
        }}
      >
        {/* Slow camera push-in */}
        <motion.div
          style={{
            position: 'relative',
            width: 'min(92vw, 118vh, 760px)',
            aspectRatio: '8 / 5',
          }}
          initial={{ scale: 1 }}
          animate={{ scale: 1.035 }}
          transition={{ duration: T_DONE, ease: 'linear' }}
        >
          {/* Room: wall, floor, door casing, light, and the door panel */}
          <svg
            viewBox="0 0 800 500"
            width="100%"
            height="100%"
            role="img"
            aria-label="A man walks to a closed door, opens it, and green light fills the doorway"
            style={{ position: 'absolute', inset: 0, overflow: 'visible', display: 'block' }}
          >
            <defs>
              <linearGradient id="di-wall" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.10" />
                <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.04" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.015" />
              </linearGradient>
              <linearGradient id="di-floor" x1="0" y1="430" x2="0" y2="500" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.07" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.01" />
              </linearGradient>
              <linearGradient id="di-door-panel-fill" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.07" />
                <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.02" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="di-bloom" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#66FF00" stopOpacity="0.32" />
                <stop offset="55%" stopColor="#66FF00" stopOpacity="0.10" />
                <stop offset="100%" stopColor="#66FF00" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="di-door-light" cx="58%" cy="46%" r="72%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
                <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.82" />
                <stop offset="55%" stopColor="#66FF00" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#66FF00" stopOpacity="0.35" />
              </radialGradient>
              <linearGradient id="di-cone" x1="0" y1="110" x2="0" y2="500" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#66FF00" stopOpacity="0.24" />
                <stop offset="45%" stopColor="#66FF00" stopOpacity="0.10" />
                <stop offset="100%" stopColor="#66FF00" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="di-spill" x1="0" y1="430" x2="0" y2="500" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#66FF00" stopOpacity="0.55" />
                <stop offset="60%" stopColor="#66FF00" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#66FF00" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="di-edge" x1="621" y1="0" x2="638" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#66FF00" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="di-beam" x1="0" y1="110" x2="0" y2="500" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
              <filter id="di-glow" x="-30%" y="-20%" width="160%" height="140%">
                <feGaussianBlur stdDeviation="8" />
              </filter>
            </defs>

            {/* Wall and floor */}
            <rect x="0" y="0" width="800" height="430" fill="url(#di-wall)" />
            <rect x="0" y="430" width="800" height="70" fill="url(#di-floor)" />
            {/* Baseboard */}
            <rect x="0" y="414" width="800" height="16" fill="#FFFFFF" fillOpacity="0.035" />
            <line x1="0" y1="430" x2="800" y2="430" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1.2" />
            <line x1="0" y1="414" x2="800" y2="414" stroke="#FFFFFF" strokeOpacity="0.12" strokeWidth="1" />

            {/* Soft green bloom around the doorway (shows once the door opens) */}
            <motion.ellipse
              cx="554"
              cy="290"
              rx="230"
              ry="250"
              fill="url(#di-bloom)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.9 }}
              transition={{ delay: T_LIGHT, duration: 0.7, ease: EASE_OUT }}
            />

            {/* Volumetric light cone from the doorway across the floor */}
            <motion.polygon
              points="472,112 636,112 790,500 318,500"
              fill="url(#di-cone)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ delay: T_LIGHT + 0.05, duration: 0.75, ease: EASE_OUT }}
            />
            {/* Two faint light shafts */}
            <motion.polygon
              points="490,116 520,116 392,500 300,500"
              fill="url(#di-beam)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              transition={{ delay: T_LIGHT + 0.15, duration: 0.8, ease: EASE_OUT }}
            />
            <motion.polygon
              points="594,116 622,116 720,500 640,500"
              fill="url(#di-beam)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ delay: T_LIGHT + 0.2, duration: 0.8, ease: EASE_OUT }}
            />

            {/* Green light spilling across the floor */}
            <motion.polygon
              points="468,430 640,430 800,500 300,500"
              fill="url(#di-spill)"
              initial={{ opacity: 0, scaleX: 0.35 }}
              animate={{ opacity: 1, scaleX: 1 }}
              style={{ transformOrigin: '554px 430px', transformBox: 'view-box' }}
              transition={{ delay: T_LIGHT + 0.05, duration: 0.8, ease: EASE_OUT }}
            />

            {/* Bright doorway behind the door panel */}
            <motion.rect
              x="468"
              y="110"
              width="172"
              height="320"
              fill="url(#di-door-light)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: T_LIGHT + 0.03, duration: 0.5, ease: EASE_OUT }}
            />

            {/* Door casing: outer glow, outer frame, inner frame */}
            <motion.rect
              x="446"
              y="88"
              width="216"
              height="342"
              fill="none"
              stroke="#66FF00"
              strokeWidth="16"
              filter="url(#di-glow)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              transition={{ delay: T_LIGHT + 0.05, duration: 0.6, ease: EASE_OUT }}
            />
            <motion.rect
              x="454"
              y="96"
              width="200"
              height="334"
              fill="none"
              stroke="#66FF00"
              strokeWidth="2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.75 }}
              transition={{ delay: 0.15, duration: 0.6, ease: EASE_OUT }}
            />
            <motion.rect
              x="468"
              y="110"
              width="172"
              height="320"
              fill="none"
              stroke="#66FF00"
              strokeWidth="3"
              initial={{ opacity: 0.35 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.6, ease: EASE_OUT }}
            />

            {/* Cast shadow on the floor under the man */}
            <motion.ellipse
              cx="430"
              cy="446"
              rx="64"
              ry="13"
              fill="#000000"
              initial={{ x: 0, opacity: 0 }}
              animate={{ x: 18, opacity: 0.62 }}
              transition={{
                x: { delay: T_STEP, duration: 0.7, ease: EASE_OUT },
                opacity: { delay: T_WALK + 0.3, duration: 0.3 },
              }}
            />

            {/* Glow of the opening gap along the leading edge of the door */}
            <motion.rect
              x="621"
              y="114"
              width="16"
              height="318"
              fill="url(#di-edge)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.92 }}
              transition={{ delay: T_DOOR, duration: 0.45, ease: EASE_OUT }}
            />

            {/* Door panel, hinged at its right edge (x = 640) */}
            <motion.g
              className="di-pivot di-pivot-door"
              initial={{ scaleX: 1, skewY: 0 }}
              animate={{ scaleX: 0.1, skewY: 2.5 }}
              transition={{ delay: T_DOOR, duration: DOOR_DUR, ease: EASE_IN_OUT }}
            >
              {/* Panel body */}
              <rect
                id="di-door-panel"
                x="470"
                y="118"
                width="170"
                height="312"
                fill="#000000"
                stroke="rgba(255,255,255,0.78)"
                strokeWidth="2"
              />
              {/* Soft sheen across the panel */}
              <rect x="472" y="120" width="166" height="308" fill="url(#di-door-panel-fill)" />
              {/* Recessed panels: upper and lower */}
              <rect
                x="488"
                y="138"
                width="134"
                height="116"
                fill="none"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1.5"
              />
              <rect
                x="491"
                y="141"
                width="128"
                height="110"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="1"
              />
              <rect
                x="488"
                y="276"
                width="134"
                height="136"
                fill="none"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1.5"
              />
              <rect
                x="491"
                y="279"
                width="128"
                height="130"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="1"
              />
              {/* Hinges on the right edge */}
              <rect x="629" y="152" width="11" height="16" fill="#FFFFFF" fillOpacity="0.28" />
              <rect x="629" y="270" width="11" height="16" fill="#FFFFFF" fillOpacity="0.28" />
              <rect x="629" y="396" width="11" height="16" fill="#FFFFFF" fillOpacity="0.28" />
              {/* Lever backplate and green lever (the hand stops here) */}
              <rect
                x="478"
                y="278"
                width="22"
                height="20"
                rx="2"
                fill="none"
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="1.4"
              />
              <rect id="di-lever" x="480" y="284" width="44" height="8" rx="4" fill="#66FF00" />
              <rect x="484" y="285.5" width="34" height="2" rx="1" fill="#FFFFFF" fillOpacity="0.45" />
            </motion.g>

            {/* Dust motes in the doorway light */}
            {MOTES.map((m, i) => (
              <motion.circle
                key={i}
                cx={m.x}
                cy={m.y}
                r={m.r}
                fill="#FFFFFF"
                initial={{ y: 0, opacity: 0 }}
                animate={{ y: [0, -12, -34], opacity: [0, 0.75, 0] }}
                transition={{
                  delay: T_LIGHT + 0.1 + m.d,
                  duration: m.dur,
                  ease: 'easeOut',
                  times: [0, 0.3, 1],
                }}
              />
            ))}
          </svg>

          {/* Outlined silhouette of the man: walks in, reaches, steps toward the light */}
          <motion.div
            id="di-figure"
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '34.375%',
              top: '27.36%',
              width: '40.125%',
              height: '64.2%',
            }}
            initial={{ x: '-70%', opacity: 0 }}
            animate={{ x: '0%', opacity: 1 }}
            transition={{
              x: { delay: T_WALK, duration: WALK_DUR, ease: 'linear' },
              opacity: { delay: T_WALK, duration: 0.2 },
            }}
          >
            <motion.div
              style={{ width: '100%', height: '100%' }}
              initial={{ x: '0%', filter: 'drop-shadow(0px 0px 0px rgba(102,255,0,0))' }}
              animate={{
                x: '8%',
                filter: 'drop-shadow(10px 0px 14px rgba(102,255,0,0.6))',
              }}
              transition={{
                x: { delay: T_STEP, duration: 0.7, ease: EASE_OUT },
                filter: { delay: T_LIGHT + 0.1, duration: 0.6, ease: EASE_OUT },
              }}
            >
              <svg
                viewBox="0 0 300 300"
                width="100%"
                height="100%"
                style={{ overflow: 'visible', display: 'block' }}
              >
                {/* Far arm (behind the body) */}
                <motion.g
                  className="di-pivot di-pivot-arm-far"
                  initial={{ rotate: 14 }}
                  animate={{ rotate: [16, -12, 16, -8, 0] }}
                  transition={{
                    delay: T_WALK,
                    duration: WALK_DUR,
                    ease: 'easeInOut',
                    times: WALK_T,
                  }}
                >
                  <Limb d="M 126 92 L 123 122 L 118 148" w={12} outline={0.5} />
                  <circle
                    cx="117"
                    cy="154"
                    r="7"
                    fill="#000000"
                    stroke="rgba(255,255,255,0.5)"
                    strokeWidth="2.2"
                  />
                </motion.g>

                {/* Far leg and sneaker (dimmer, behind the near leg) */}
                <motion.g
                  className="di-pivot di-pivot-leg-far"
                  initial={{ rotate: 12 }}
                  animate={{ rotate: [12, -12, 12, -8, 0] }}
                  transition={{
                    delay: T_WALK,
                    duration: WALK_DUR,
                    ease: 'easeInOut',
                    times: WALK_T,
                  }}
                >
                  <Limb d="M 128 184 L 121 223 L 123 260" w={15} outline={0.5} />
                  <path
                    d="M 114 259 L 132 259 C 136 259, 139 262, 142 266 L 142 272 L 112 272 L 112 264 Z"
                    fill="#000000"
                    stroke="rgba(255,255,255,0.55)"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 114 269.5 L 140 269.5"
                    fill="none"
                    stroke="rgba(102,255,0,0.55)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </motion.g>

                {/* Near leg and sneaker */}
                <motion.g
                  className="di-pivot di-pivot-leg-near"
                  initial={{ rotate: -12 }}
                  animate={{ rotate: [-12, 12, -12, 8, 0] }}
                  transition={{
                    delay: T_WALK,
                    duration: WALK_DUR,
                    ease: 'easeInOut',
                    times: WALK_T,
                  }}
                >
                  <Limb d="M 137 184 L 140 222 L 137 260" w={15} />
                  {/* Trouser crease */}
                  <path
                    d="M 131 190 L 133 217"
                    fill="none"
                    stroke="rgba(255,255,255,0.3)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 127 259 L 144 259 C 149 259, 152 263, 155 268 L 155 273 L 124 273 L 124 265 C 124 261, 125 259, 127 259 Z"
                    fill="#000000"
                    stroke="rgba(255,255,255,0.88)"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  {/* Green sole and lace detail */}
                  <path
                    d="M 128 270 L 153 270"
                    fill="none"
                    stroke="#66FF00"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 141 261 L 147 265"
                    fill="none"
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </motion.g>

                {/* Neck */}
                <path
                  d="M 135 65 L 150 66 L 152 86 L 130 88 Z"
                  fill="#000000"
                  stroke="rgba(255,255,255,0.8)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {/* Hoodie torso */}
                <path
                  d="M 129 82 C 139 79, 151 80, 158 87 L 162 102 C 160 124, 158 152, 156 178 L 118 181 C 116 152, 116 112, 121 95 C 123 89, 126 85, 129 82 Z"
                  fill="#000000"
                  stroke="rgba(255,255,255,0.88)"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                {/* Bunched hood behind the neck */}
                <path
                  d="M 126 84 C 118 86, 113 93, 115 102 C 120 100, 125 95, 130 88 Z"
                  fill="#000000"
                  stroke="rgba(255,255,255,0.72)"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                {/* Collar trim in club green, chest light, zipper, pocket and hem */}
                <path
                  d="M 135 85 C 141 89, 149 89, 154 85"
                  fill="none"
                  stroke="#66FF00"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 158 90 L 161 102 C 159 126, 157 152, 155 176"
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M 153 88 C 152 118, 151 150, 150 176"
                  fill="none"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="1.4"
                />
                <circle cx="153" cy="93" r="2" fill="#66FF00" />
                <path
                  d="M 145 146 L 157 147 L 156 173 L 144 173"
                  fill="none"
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M 120 175.5 L 155 173"
                  fill="none"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                {/* Chest badge */}
                <rect
                  x="124"
                  y="110"
                  width="9"
                  height="9"
                  rx="1.5"
                  fill="none"
                  stroke="#66FF00"
                  strokeWidth="1.8"
                />
                <rect x="127" y="113" width="3" height="3" fill="#66FF00" />

                {/* Head: profile facing the door, hair, ear, brow and eye */}
                <path
                  d="M 130 36 C 131 24, 140 16, 150 16 C 159 16, 164 23, 164 32 L 164 37 L 169 46 L 163 49 L 164 53 C 163 60, 158 66, 150 68 C 143 69, 135 67, 131 61 C 127 54, 127 44, 130 36 Z"
                  fill="#000000"
                  stroke="rgba(255,255,255,0.88)"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                {/* Short tousled hair with a front quiff */}
                <path
                  d="M 131 47 C 126 36, 129 23, 141 16 C 147 12, 155 11, 161 14 C 163 12, 166 12, 166 15 C 167 18, 166 21, 163 22 C 163 24, 163 26, 162 28 C 158 23, 152 21, 146 22 C 140 23, 136 28, 135 34 C 134 39, 134 43, 135 47 Z"
                  fill="#000000"
                  stroke="rgba(255,255,255,0.88)"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M 136 24 C 141 18, 149 15, 156 16"
                  fill="none"
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                {/* Ear */}
                <path
                  d="M 139 39 C 135 38, 134 44, 136 48 C 137 50, 140 49, 140 46"
                  fill="#000000"
                  stroke="rgba(255,255,255,0.72)"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                {/* Brow, round glasses and eye */}
                <path
                  d="M 150 33 L 160 34"
                  fill="none"
                  stroke="rgba(255,255,255,0.82)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M 150 41 L 141 40"
                  fill="none"
                  stroke="rgba(255,255,255,0.7)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <circle
                  cx="155"
                  cy="41"
                  r="5.5"
                  fill="none"
                  stroke="rgba(255,255,255,0.86)"
                  strokeWidth="1.8"
                />
                <circle cx="156" cy="41" r="1.6" fill="#FFFFFF" fillOpacity="0.9" />

                {/* Near arm: walk swing, then reach for the lever and pull back */}
                <motion.g
                  className="di-pivot di-pivot-arm-swing"
                  initial={{ rotate: -10 }}
                  animate={{ rotate: [-10, 10, -10, 6, 0] }}
                  transition={{
                    delay: T_WALK,
                    duration: WALK_DUR,
                    ease: 'easeInOut',
                    times: WALK_T,
                  }}
                >
                  <motion.g
                    className="di-pivot di-pivot-arm-reach"
                    initial={{ rotate: 0 }}
                    animate={{ rotate: [0, -8, -14.8, -14.8, 2] }}
                    transition={{
                      delay: T_REACH,
                      duration: REACH_DUR,
                      ease: 'easeInOut',
                      times: REACH_T,
                    }}
                  >
                    <Limb d="M 143 98 L 143 140" w={12.5} />
                    <motion.g
                      className="di-pivot di-pivot-arm-fore"
                      initial={{ rotate: 0 }}
                      animate={{ rotate: [0, -76, -72.2, -72.2, 0] }}
                      transition={{
                        delay: T_REACH,
                        duration: REACH_DUR,
                        ease: 'easeInOut',
                        times: REACH_T,
                      }}
                    >
                      <Limb d="M 143 140 L 143 186" w={11} />
                      {/* Green sleeve stripe and cuff */}
                      <path
                        d="M 137.5 169 L 148.5 169"
                        fill="none"
                        stroke="#66FF00"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                      <rect
                        x="136.5"
                        y="174"
                        width="13"
                        height="6.5"
                        rx="2"
                        fill="#000000"
                        stroke="rgba(255,255,255,0.85)"
                        strokeWidth="1.8"
                      />
                      <circle
                        id="di-hand"
                        cx="143"
                        cy="191"
                        r="8.5"
                        fill="#000000"
                        stroke="rgba(255,255,255,0.88)"
                        strokeWidth="2.2"
                      />
                      {/* Thumb knuckle on the leading edge of the hand */}
                      <path
                        d="M 146 185 C 152 185, 153 190, 148 193"
                        fill="none"
                        stroke="rgba(255,255,255,0.88)"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </motion.g>
                  </motion.g>
                </motion.g>
              </svg>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom Bar: hint + skip */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <span className="mono-dim">CLICK OR PRESS [SPACE] TO SKIP</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="mono-dim"
          style={{
            padding: '0.42rem 0.7rem',
            border: '1px solid var(--white-18)',
          }}
        >
          SKIP →
        </button>
      </div>

      {/* Final fade to black before the story lines start */}
      <motion.div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 5,
          background: 'var(--black)',
          pointerEvents: 'none',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: T_FADE, duration: T_DONE - T_FADE, ease: 'easeIn' }}
      />
    </motion.div>
  );
}
