# CODE CLUB // MLRIT — Build Progress

Master record of completed work, architecture, pending tasks and known gaps.
Update this file after every milestone.

## Milestones

| # | Milestone | Status |
|---|-----------|--------|
| 1 | Project reconnaissance | DONE |
| 2 | Architecture (state machine + module split) | DONE |
| 3 | Room prototype (modular Three.js lab + pointer-lock look) | DONE — render and logic checked; live walk + mouse capture not seen in the paused preview tab |
| 4 | WASD + collision (furniture colliders, tuning) | DONE — build and logic checks pass; walk feel not seen live |
| 5 | Desk interaction (exact prompt, zone tuning) | DONE — build and logic checks pass; HUD not seen live |
| 6 | Boot + logo reveal (in-monitor boot, exact copy) | PENDING |
| 7 | Website transition (monitor expands into website) | PENDING |
| 8 | Actual website from Figma export | BLOCKED (waiting for Figma export + logo + content) |
| 9 | Animation system + motion polish — blueprint: `ANIMATION_BLUEPRINT.md` | PENDING — starts after M4–M8 are stable |
| 10 | Responsive + QA | PENDING |

## Architecture (Milestone 2)

- `src/state/experienceMachine.ts` — explicit 9-state machine, pure reducer.
  States: `INTRO → ROOM_ENTRY → EXPLORATION → DESK_DETECTED → PC_INTERACTION → BOOT_SEQUENCE → LOGO_REVEAL → WEBSITE_TRANSITION → WEBSITE`.
  `SKIP_TO_WEBSITE` works from every state except `WEBSITE`; `RETURN_TO_ROOM` goes back to `ROOM_ENTRY`.
  Invalid events are ignored (transition table lookup).
  Direct access: `/?site` opens the website, `/?room` skips the story intro.
- `src/App.tsx` — `useReducer(experienceReducer)`; views are `STORY`, `ROOM`, `BOOT`, `SITE`.
  `RoomExperience` stays mounted across all room phases; `PCBootSequence` stays mounted across boot phases.
- Room modules (`src/room/`):
  - `constants.ts` — palette, bounds, desk target, zone radius, focus position, speeds, look limits.
  - `geometry.ts` — `addEdges`, deep `disposeObject3D`.
  - `textures.ts` — procedural floor and poster canvas textures.
  - `crtScreen.ts` — CRT screen canvas + live redraw (diamond, prompt, scanlines).
  - `buildRoom.ts` — whole lab scene under one root group; `updateAmbient`, `drawCrt`, `setDeskHighlight`, `dispose`.
  - `lookControls.ts` — pointer-lock mouse look (click canvas to capture, ESC releases), drag fallback for touch/pen, pitch clamp, smooth yaw/pitch.
  - `movement.ts` — WASD/arrow input, velocity damping, room bounds clamp; ready for colliders in Milestone 4.
  - `RoomHUD.tsx` — telemetry, reticle, prompts, control guide, touch D-pad.
- `src/components/RoomExperience.tsx` — renderer + frame loop + state-machine wiring only.

## Milestone 3 changes

- Pointer lock is the main look control. Click the canvas to capture, ESC to release.
  If Pointer Lock is rejected, the room falls back to drag-to-look automatically.
- Interaction is proximity-based only (`DESK_ZONE_RADIUS`). Removed the raycast hover
  that could boot the PC from any distance. Click no longer boots the PC.
- SPACE boots only in `DESK_DETECTED`, with no movement key held and no residual glide.
- SPACE always calls `preventDefault()` in the lab, so the page never scrolls.
- Head-bob, footsteps, server LEDs, steam, particles, beacon pulse and wireframe spin
  freeze when `prefers-reduced-motion: reduce` is set (checked in JS).
- Keys release on window blur (no stuck keys).
- Cleanup on unmount: RAF cancel, all listeners removed, pointer lock exit, scene
  geometries/materials/textures disposed, renderer disposed, canvas removed.
- CRT on-desk text now reads `PRESS SPACE TO POWER ON` (no more click hint).

## Milestone 4 changes (reviewed)

- `src/room/colliders.ts` — `FurnitureCollider` type and `LAB_COLLIDERS` in world X/Z,
  measured from the meshes in `buildRoom.ts`:
  - desk box: slab 3.5 x 1.45 at (0, -4.45) -> x -1.75..1.75, z -5.175..-3.725.
    Legs and desktop items sit inside the slab footprint.
  - chair circle: centre (0.75, -2.95), r 0.38. Rotated corners reach 0.47 m from the
    centre; r 0.38 + player 0.34 stops the camera 0.25 m before the nearest corner and
    keeps the x=0 guide line clear (0.75 > 0.72).
  - pedestal box: 0.85 x 0.85 at (-3.5, -4.3) -> x -3.925..-3.075, z -4.725..-3.875.
  - rack box: 0.95 x 2.1 at (5.35, -1.6) -> x 4.875..5.825, z -2.65..-0.55.
- `src/room/constants.ts` — `MOVE_SPEED` 3.8 -> 3.2 m/s; new `MOVE_ACCEL` 14, `MOVE_DECEL` 16,
  `PLAYER_RADIUS` 0.34. `ROOM_BOUNDS.minZ` -2.05 -> -6.2: the old front limit stopped the
  camera 1.7 m before the desk, so the furniture colliders now stop it instead.
- `src/room/movement.ts` — `createMover(colliders)`; diagonal input is normalized (was up
  to 1.41x faster); separate accel/brake rates (short 0.13 m glide, stops in 0.27 s so
  SPACE unlocks quickly); one `colliderPush` helper for box and circle push-out, 5 passes
  per frame; velocity into a collider is removed so the camera slides and rounds corners;
  `isGliding()` tests velocity magnitude. `RoomExperience` passes `LAB_COLLIDERS` directly;
  `buildRoom` is unchanged by collision work.
- Logic check (temporary esbuild + node script, 44 checks, 60 fps steps): all pass.
  Key numbers: zone reached at 1.58 s straight from spawn; glide 0.267 s / 0.13 m;
  straight = diagonal distance 2.997 m; desk front stops at z -3.385; desk side x -2.090;
  chair stop z -2.230; pedestal z -3.535; rack x 4.535; bounds clamp at z -6.2 / 5.85,
  x +/-5.1; worst penetration 0.11 mm in the desk-chair wedge (visible limit 2 mm).
- `npm run build` passes (tsc + vite). Not verified live in a browser: walking feel,
  mouse look while sliding, and SPACE unlock after stopping.

## Milestone 5 changes

- `src/room/constants.ts` — `DESK_ZONE_RADIUS` 4.25 -> 2.2 m from `DESK_TARGET`. On the
  centre line the zone now starts at z = -2.32 (was z = -0.25), so the visitor must walk
  onto the beacon ring / desk front. The beacon centre (z = -2.6) and the desk front
  (z = -3.385) are inside; the room centre, the old z = -1.0 trigger line and the right
  aisle are outside. Desk side centre is inside, desk side front corner is outside.
- `src/room/deskZone.ts` — new small module: `deskDistance(position)` and
  `isAtDesk(position)`. `RoomExperience` uses both for the HUD distance and the
  DESK_ENTERED / DESK_LEFT detection (same logic as before, now shared and testable).
- `src/room/RoomHUD.tsx` — DESK_DETECTED prompt copy is now exactly:
  `YOU FOUND YOUR TERMINAL` (heading line, role=status) and `PRESS SPACE TO POWER ON`
  (desktop action bar). Old `BOOT TERMINAL` prompt removed. On touch devices the same
  heading shows above a tappable `TAP TO POWER ON` button, because there is no SPACE key.
- `src/room/crtScreen.ts` — when the visitor is at the desk the on-desk CRT shows
  `YOU FOUND YOUR TERMINAL` and a blinking `PRESS SPACE TO POWER ON` (old
  `[ BOOTING TERMINAL... ]` text removed). Far view still shows `> PRESS SPACE TO POWER ON`.
- Logic check (temporary esbuild + node script, 33 checks): all pass. Zone enters at
  2.233 s of straight walking from spawn (z = -2.344, expected -2.320; frame step), still
  inside at desk front; state machine transitions around the desk unchanged; copy
  strings verified in `RoomHUD.tsx` and `crtScreen.ts`.
- `npm run build` passes (tsc + vite). Not verified live in a browser: prompt layout and
  highlight timing at the desk. The M4 zone-entry time of 1.58 s now reads 2.23 s with
  the 2.2 m radius.

## Intro door scene (added after Milestone 5)

- `src/components/DoorIntro.tsx` — new opening scene shown first in `StoryIntro`.
  A wireframe figure (white outline, green visor) walks in from the left to a closed
  door, raises its arm to the handle, pulls the door open, and green light fills the
  doorway and spills across the floor while the figure steps toward the light.
  Timeline 3.6 s; click/tap, Space/Enter or `SKIP →` skips straight to the story lines.
  The scene was redrawn in a realistic outlined style: wall and floor gradients,
  recessed door panels with hinges, a green lever, soft casing glow, light cone,
  floor spill, cast shadow, dust motes and a slow camera push-in.
- Rotation pivots: Framer Motion writes `transform-box: fill-box` and
  `transform-origin: 50% 50%` inline on SVG groups, so limbs and the door panel
  turned around the wrong point. The `.di-pivot-*` rules in `src/styles/tokens.css`
  pin the box and each pivot (view-box units) with `!important`. Headless Chrome
  check: hand centre at (208.0, 143.6) vs lever centre at (212.1, 141.3) in the
  figure's 300x300 units; the hand overlaps the full lever height. The door panel
  folds toward its right hinge (closed x 778..941 px, open 929..946 px).
  Scene runs 3.64 s; SKIP button, Space and click all reach the story in under
  120 ms; reduced motion skips the door scene. No runtime errors.
- `StoryIntro.tsx` now waits for the door scene (`doorDone`) before typing the story
  lines and enabling its own Space/Enter handler. With `prefers-reduced-motion: reduce`
  the door scene is skipped and the lines start at once.
- Figure redrawn (look pass): hoodie with bunched hood, green collar trim, chest badge,\n  zipper and pocket; green sleeve stripe and cuff; hand with thumb; short hair with a\n  quiff, ear, brow and round glasses; trousers with a crease and sneakers with green\n  soles; far-side limbs dimmed. Far leg moved back so both legs read separately. All\n  animation pivots and the hand centre (143, 191) are unchanged, so the hand still\n  lands on the lever (measured hand centre 722,362 vs lever 730,362 at 2.06 s).\n- After the door scene the flow is unchanged: story lines -> `[ ENTER EXPERIENCE ]` -> lab.
- `npm run build` passes. Door scene, timing, skips and reduced motion were checked
  in headless Chrome (desktop 1422x804 and phone 390x844).

## UI polish, natural typing and 2D lab mode

- `StoryIntro.tsx` — story lines now type with a human rhythm: 38–84 ms per key with
  random variation, a short beat on spaces, longer pauses after punctuation, an extra
  delay on capital letters and an occasional hesitation. Hidden rest-of-line text
  reserves the layout, so lines never jump while typing. The card is restyled
  (hairline frame, corner brackets, line numbers, breathing caret, typing progress bar).
  Headless Chrome key-interval sample: 89, 72, 68, 68, 68, 335, 79, 105, 226, 78, 72,
  117, 71, 397 ms. Copy unchanged.
- `RoomHUD.tsx` + `tokens.css` — sleeker HUD: glass chips, hairline buttons, smaller
  keycaps with press state, dot reticle with an expanding ring at the desk, blur-in
  prompt. Copy unchanged (`YOU FOUND YOUR TERMINAL`, `PRESS SPACE TO POWER ON`,
  `TAP TO POWER ON`, objective line, control hints).
- `crtScreen.ts` — redrawn CRT screen: hairline frame, header row, softer phosphor
  wash with slight flicker, glowing diamond with orbiting mote, smooth breathing
  caret, glass glare and lighter scanlines. Same prompt copy.
- `textures.ts` / `buildRoom.ts` — sleeker wall posters (corner brackets, accent bar,
  `//` markers), softer floor grid, additive light pools on the floor and desk, faint
  green trim low on the side walls.
- Room mode is 3D only. The top-down 2D lab (`FlatLabRoom`) was removed because the
  experience must always be the first-person 3D room.
- `RoomExperience.tsx` — creates the WebGL 2 context itself with four attribute sets
  and reads `webglcontextcreationerror` for the real reason, retries once on its own,
  rebuilds on context loss, frees the GPU context on unmount, and rebuilds when the tab
  gets focus again. If WebGL still fails it shows a 3D-only recovery card with the
  error, hardware-acceleration steps, `RETRY 3D LAB` and `SKIP TO WEBSITE`.
  Headless Chrome with WebGL disabled: recovery card loads, retry re-attempts, no
  exceptions. WebGL on: 3D room loads as before.

## Workstation sequence: sit -> power CPU -> open terminal

- `constants.ts` — `DESK_ZONE_RADIUS` 2.2 -> 2.5 m; on the centre line the zone now
  starts at z = -2.02, just before the chair collider stops the camera at z = -2.22.
  New `CHAIR_X` (-0.08), `CHAIR_Z` (-2.98), `SIT_POSITION` (-0.08, 1.17, -3.04) and
  `SIT_LOOK` (0, 1.36, -4.26).
- `colliders.ts` — chair moved from (0.75, -2.95) to the desk centre (CHAIR_X, CHAIR_Z),
  radius 0.42. Beacon ring moved in front of the chair (z = -1.78), guide line shortened.
- `deskZone.ts` — adds `DeskStep` (APPROACH | SIT | CPU | TERMINAL), `DeskTargetId`
  (chair | cpu | terminal) and `DESK_TARGETS` prompt text.
- `buildRoom.ts` — chair centred at the desk facing the CRT. CPU tower now has a power
  button, a front fan that spins when powered, and a green LED strip that stays dark
  while the CPU is off. Monitor power LED, CRT glow, outline and screen follow the power
  state. New `deskInteractables` aim boxes (chair, CPU, terminal), `setAimedDesk`,
  `setCpuPower`, `setTerminalOpen`. While the CPU is off the CRT shows `MONITOR STANDBY`.
- `crtScreen.ts` — three CRT modes: `off` (standby), `post` (BIOS self-test types out,
  then `CPU ONLINE` + `CLICK THE TERMINAL TO OPEN`), `link` (terminal clicked:
  `OPENING CODECLUB-OS...` with a white flash).
- `lookControls.ts` — new `setAngles(yaw, pitch)` so the view snaps to the CRT after the
  sit move.
- `RoomExperience.tsx` — SPACE (or the touch CTA) runs the next step: sit in the chair
  (camera slides down into the seat, look limits to mouse look), power on the CPU
  (`sound.playPowerOn()`), then open the terminal (focus move -> PC_INTERACTION ->
  boot overlay, unchanged). While in the desk zone the reticle aims at the chair, then
  the CPU tower, then the terminal; E or a captured left click on the aimed object runs
  the same step. Seated: WASD and touch D-pad are ignored, mouse look stays active.
- `RoomHUD.tsx` + `tokens.css` — step tracker (`01 SIT`, `02 POWER CPU`, `03 OPEN TERMINAL`),
  step copy `PRESS SPACE TO SIT IN CHAIR` / `PRESS SPACE TO POWER ON CPU` /
  `PRESS SPACE TO OPEN TERMINAL` (touch: `TAP TO ...`), and a `CPU: ON/OFF` telemetry chip.

## Pending / known gaps

- Milestone 6: boot sequence is still the 2D overlay (`PCBootSequence`) with old log
  copy. Needs in-monitor CRT boot: `CODE SYSTEMS v1.0`, `Initializing environment... OK`,
  `Loading creativity........ OK`, `Loading algorithms........ OK`,
  `Loading community......... OK`, `CODE CLUB // MLRIT`, `SYSTEM READY.`, typewriter
  speed, scanlines + flicker, then official logo reveal.
- Milestone 7: monitor must expand from the 3D screen into the viewport into the site
  (currently a full-screen fade/scale overlay).
- Story intro (`StoryIntro.tsx`): DONE. Copy now matches the brief:
  `Every great idea starts somewhere.` / `Every programmer starts with a single line.` /
  `Somewhere, a community is building what comes next.` / `Welcome to CODE.`
  The entrance button reads `[ ENTER EXPERIENCE ]`. The separate door/portal reveal before
  the button is not built yet.
- Official logo missing (`public/assets/` has only README.txt); `ClubLogo` uses a
  generated placeholder wordmark.
- Website blueprint is the existing 9-section site until the Figma export arrives.
- Content is placeholder until real assets arrive: team names, gallery, social links,
  contact email, events.

## Animation blueprint (Milestone 9 planning)

Full plan: `code/ANIMATION_BLUEPRINT.md`. Nothing from it is implemented yet.

- Motion language: type-on, scan wipe, hairline draw, phosphor flash, card light.
  Shared tokens planned in `src/motion/tokens.ts` (mirrored in `tokens.css`).
- React Bits: only `SpotlightCard` (zero dependencies, TS + plain CSS) is adopted,
  copied in and restyled to the strict palette. BlurText (needs `motion`) and
  SplitText (needs GSAP) are rejected to avoid a second animation library.
  Particles, GridScan and cursor components are rejected as unnecessary.
- Scroll system: Lenis stays the only smooth-scroll engine. Framer Motion
  `useScroll` + `useTransform` reads native scroll; one `useLenis` context will
  replace `scrollIntoView({behavior:'smooth'})` in Navbar and Hero.
- Horizontal Events rail, Resources cards, Team profile cards and Gallery strip
  wait for the Figma export; current structures stay and get the animation layer.
- Baseline gaps found during inspection: `CustomCursor` re-renders on every
  `mousemove`, Hero canvas runs off-screen and for reduced motion, marquee is not
  tied to scroll or focus pause, no `<MotionConfig reducedMotion="user">`.

## 3D interactivity, bloom, and audio

- `buildRoom.ts` — interactive props with invisible aim boxes: node rack (`PING`:
  LED chase, faster tower blink, green rack light), wireframe core (`SPIN`: spin impulse),
  desk lamp (`TOGGLE`: light, desk glow, additive light cone, dust motes, head dims),
  coffee mug (`REFILL`: steam burst and bright edge). Rack, sculpture and mug edges brighten
  while aimed. Without WebGL the recovery card now says to fully quit the browser, and
  to use `chrome://restart` or Edge / Firefox. No 2D mode.
- `RoomExperience.tsx` — center-screen raycast picks the aimed prop; `E` or a left click
  while the mouse is captured uses it (touch: tap the HUD target pill). Desk zone keeps
  SPACE as the only terminal prompt. `EffectComposer` + `UnrealBloomPass` + `OutputPass`
  with a 4x MSAA half-float target (falls back to direct render); pixel ratio capped at 1.5.
  Headless SwiftShader: room loads, aim at rack shows `E PING NODE RACK CLICK`, E lights the
  rack, no console warnings.
- `RoomHUD.tsx` + `tokens.css` — reticle target state, aimed-prop pill under the reticle,
  `E // USE` chip highlights when a prop is targeted. Copy unchanged.
- `sound.ts` + `public/audio/` — user-supplied MP3s: `step.mp3` (UI click) plays once per
  walking step, throttled to one every 300 ms; `ambient.mp3` loops at low volume while in
  the 3D lab with fade in/out, pauses on mute and resumes on unmute, stops on room unmount.
  Ping / spin / lamp switch get small Web Audio chirps. Headless check: both files load
  (200), no exceptions while walking.
- `door.mp3` (user-supplied open-door SFX, copied from Downloads) plays once in `DoorIntro`
  at the door-open keyframe (T_DOOR = 2.05 s, volume 0.75, `sound.playDoorOpen()`).
  Skipping or leaving the scene clears the timer. On a first page load with no prior
  click, browser autoplay rules can block the sound.
- Root cause of the user's WebGL error found: their running Chrome 159 has its GPU process
  disabled for that session (`--use-gl=disabled`, gpu-recent-crash-count=3). A fresh Chrome
  launch on this PC has WebGL 2 on Intel UHD via D3D11; Edge also works.

## Final website: CODE Club site on the MLRIT CIE layout (CODE palette)

- `SiteView.tsx` renders the CODE CLUB // MLRIT site with the layout, section
  rules and type system of https://mlritcie.in/ in the strict CODE palette
  (#66FF00 / #000000 / #FFFFFF + alpha variants): green hero `LEARN BUILD SHIP`
  with polaroid collage, 4 stat cards with count-up (450+ Active Builders, 28+
  Events Hosted, 60+ Projects Shipped, 4+ Core Verticals), Our Purpose (Vision /
  Mission), The CODE Ecosystem (Hackathons, Coding Contests, Projects & Open
  Source, Peer Tech Sessions), Builder Journey Timeline (Learn, Build, Compete,
  Ship, Lead), Featured Programs (Kernel Rush, BitCraft, Shader & Three.js Lab,
  Runtime Zero), What We Have for You (6 facilities), CTA and the 4-column
  footer. All copy, wordmark (`CODE.`) and contact details are CODE Club's.
- New files: `src/cie/` (`CieNav.tsx`, `CieHero.tsx`, `CieSections.tsx`,
  `CieFooter.tsx`, `Reveal.tsx`, `scrollToHash.ts`), `src/data/cieData.ts`,
  `src/styles/cie.css` (scoped under `.cie-site`). File and class names kept
  from the first replica pass; visible content is CODE Club only.
- Hero collage uses three generated CODE Club photos in `public/club/`
  (`hackathon-floor.jpg`, `workstation.jpg`, `demo-day.jpg`); the CIE photos
  were removed from `public/cie/`.
- Nav pill: Home / About / Verticals / Journey / Programs / Facilities / Contact
  scroll to in-page sections with scrollspy. Footer bottom keeps the small
  `Enter 3D Lab` link (returns to the 3D lab). `document.title` while the site
  is open: `CODE CLUB // MLRIT — Where curiosity compiles into reality`.
- `App.tsx`: custom green crosshair cursor and film grain are hidden in SITE view.
  The 3D lab and story flow are unchanged: `/` starts with the door intro, `/?room`
  opens the 3D lab directly, `/?site` opens the website.
- `index.html`: Manrope / Inter / Caveat Google Fonts next to the lab fonts.
- Checks: tsc + vite build pass; headless Chrome at 1440x900 and 390x844 shows all
  sections with no console errors, all images load, computed colours are
  palette-only; mobile drawer opens, closes on link click and scrolls to section;
  headless checks confirm `/` shows the door intro and `/?room` renders the 3D lab.

## Notes

- Stack kept: React 19, TypeScript, Vite 6, plain Three.js 0.174, framer-motion,
  lenis, lucide-react. No new dependencies added.
- Windows / Git Bash. `npm run build` = `tsc && vite build`.
