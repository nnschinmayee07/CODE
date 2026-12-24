# CODE CLUB // MLRIT — Animation Blueprint

Planning document for the dedicated animation milestone (Milestone 9).
No animation work in this document is implemented yet. Implementation starts
only after the core room, controls, boot sequence, monitor transition and
website structure (Milestones 4–8) are stable.

Existing section structure, copy, data and the 9-state experience machine are
not changed by this plan. Section redesigns wait for the Figma export.

---

## 1. Current state (baseline audit)

| Area | Today | Gap |
|------|-------|-----|
| Framer Motion | Basic `initial/whileInView` fades on most sections | No shared tokens, no stagger, no scroll-linked motion, no text reveal |
| Lenis | Initialised in `SiteView` with duration 1.05 | Not connected to anchors, scroll progress or reduced motion |
| Three.js | Room is modular (`src/room/*`) | Room, boot and transition are still Milestones 4–7; only polish belongs here |
| React Bits | Not installed | Evaluated below |
| Custom cursor | Ring + dot, React state on every `mousemove` | Re-renders per move; should use motion values / refs |
| Hero canvas | Continuous rAF grid | Runs off-screen and while hidden; ignores reduced motion |
| Marquee | CSS keyframes | Not tied to scroll; no focus pause |
| Smooth anchors | `scrollIntoView({behavior:'smooth'})` | Fights Lenis; must go through one scroll API |
| Reduced motion | CSS global rule + room JS check | Site sections use no JS check and no `MotionConfig` |

---

## 2. Motion design language

One shared language for the whole experience: **"terminal boot, resolved by light"**.

Every animation uses one of five motifs so the room, boot and website feel like
one product:

1. **Type-on** — characters resolve left to right (story, boot, section labels, terminal output).
2. **Scan wipe** — a panel reveals through a clip-path edge, like a CRT refresh.
3. **Hairline draw** — 1–3px rules scale from 0 to full width to separate content.
4. **Phosphor flash** — short `#66FF00` glow pulse on state change (≤ 160 ms).
5. **Card light** — a green spotlight follows the pointer across dark cards.

Rules:
- Palette only: `#66FF00`, `#000000`, `#FFFFFF` and their alpha variants.
- No bounce, no spring overshoot, no random movement, no looping decoration beyond the Hero grid, marquee and terminal caret.
- All movement is one-shot and finishes or settles in under 1.2 s unless it is scroll-linked.
- Animation never blocks content: headline text is readable while it animates; nothing holds an invisible pointer target.

### Motion tokens (`src/motion/tokens.ts`)

| Token | Value | Use |
|-------|-------|-----|
| `EASE.out` | `[0.16, 1, 0.3, 1]` | Entrances, reveals, hover lift (same as `--ease-out-expo`) |
| `EASE.inOut` | `[0.65, 0, 0.35, 1]` | Exits, state swaps |
| `EASE.soft` | `[0.33, 1, 0.68, 1]` | Parallax and scroll-linked values |
| `DUR.micro` | `0.12 s` | Press, toggle, icon swap |
| `DUR.fast` | `0.24 s` | Hover, focus, small state |
| `DUR.base` | `0.42 s` | Element reveal |
| `DUR.slow` | `0.7 s` | Section reveal, headline lines |
| `DUR.cinematic` | `1.1 s` | Story exit, monitor expand, footer finale |
| `STAGGER.item` | `0.06 s` | Cards, list rows (max 6 per group) |
| `STAGGER.line` | `0.09 s` | Headline lines / block groups |
| `TRAVEL` | y 24px, x 32px, scale 0.96 | Entrance offsets |
| `PARALLAX` | 0–60px | Scroll-driven depth ranges |

CSS mirror tokens go into `tokens.css` (`--dur-*`, `--stagger-*`). JS reads the
same numbers from `tokens.ts` so CSS and Framer Motion never disagree.

### New motion module (no new dependencies)

```
src/motion/
  tokens.ts        easing, durations, stagger, travel, viewport defaults
  variants.ts      reveal, maskLine, staggerParent, wipePanel, cardLift
  RevealText.tsx   word/line masked reveal built on Framer Motion (replaces React Bits BlurText/SplitText)
  usePointerGlow.ts rAF-throttled pointer -> CSS custom properties
  useLenis.ts      Lenis instance context, scrollTo(), progress MotionValue
  SectionLabel.tsx mono label with scan-in + hairline draw
```

`useLenis` provides one `scrollTo(target)` function. Navbar, Hero scroll cue
and Footer "return to top" use it instead of `scrollIntoView`. One Lenis
instance, one rAF loop, created in `SiteView` (already there) and exposed
through context.

Framer Motion reads scroll through `useScroll` (target + offset). Lenis drives
native `window.scrollY`, so `useScroll` stays in sync without a second scroll
system. Scroll-linked values use `useTransform` -> `MotionValue`; they never
set React state per frame.

Viewport default: `{ once: true, amount: 0.25, margin: '0px 0px -10% 0px' }`.
Once-only reveals avoid distracting replay.

---

## 3. React Bits evaluation

Checked against the React Bits registry (`reactbits.dev/r/<Name>-TS-CSS`) and
the existing stack: React 19, TypeScript, Vite 6, framer-motion 12, plain CSS
(no Tailwind).

| Component | Category | Registry dependencies | Decision | Reason |
|-----------|----------|-----------------------|----------|--------|
| **SpotlightCard** (`SpotlightCard-TS-CSS`) | Component | none | **ADOPT** | Plain React + CSS, pointer-driven light via CSS variables. Fits domain, event and team cards. Restyle to square corners, black surface, `#66FF00` spotlight, `grain={0}`. |
| BlurText | Text | `motion@^12.23.12` | Reject | Imports from `motion/react`; would add a second animation package next to framer-motion. Same effect is built with `RevealText` on framer-motion. |
| SplitText | Text | `gsap`, `@gsap/react` | Reject | Adds a second animation library. |
| Particles | Background | none | Reject | Hero already has a purpose-built canvas grid; Three.js covers 3D depth. Extra particles add cost without a new message. |
| GridScan | Background | none | Reject | The existing CSS/canvas perspective grid is lighter and already matches the lab. |
| GlowCursor / CursorGrid / TextCursor | Cursor | none | Reject | `CustomCursor` already exists; it gets a performance fix and a green spotlight state instead. |

Adopted components: **SpotlightCard only**, copied into
`src/components/reactbits/SpotlightCard.tsx` with its CSS (CSS variant, no
Tailwind). No React Bits package is installed; no new npm dependencies.

---

## 4. Interaction drivers

| Driver | Meaning | Where |
|--------|---------|-------|
| **Time** | Plays once on load or on entering view | Story type-on, Hero entrance, section reveals, stat count-up, boot, logo reveal, terminal output |
| **Scroll** | Value mapped to scroll progress | Hero exit, parallax layers, section handoffs, gallery reveals, progress rail, optional event rail |
| **Pointer** | Reacts to hover, focus or cursor position | SpotlightCard, button/arrow nudge, cursor states, Hero spotlight, gallery zoom, team depth |
| **Touch / keyboard** | Same result without hover | Focus-visible triggers the same hover state; tap replaces hover; D-pad stays for the room |

Hover is never the only way to reach information. Focus states mirror hover
states with the same transition.

---

## 5. Section-by-section blueprint

Driver key: **T** = time-driven, **S** = scroll-driven, **P** = pointer-driven.

### Story intro (`StoryIntro.tsx`)
- **Door scene (built ahead of M9, in `DoorIntro.tsx`):** a wireframe figure walks to a closed door, reaches the handle, opens the door, and green light fills the doorway and spills over the floor; the figure steps toward the light. Time-driven with Framer Motion (3.5 s). Click, tap, Space/Enter or SKIP jumps to the story lines. Reduced motion skips the scene. It stays inside the blueprint's type-on / scan-wipe language and uses only the three brand colours.
- Blueprint lines arrive on a time-driven type-on cadence with line stagger; cursor block blinks only on the active line. **T** — Framer Motion + existing timer logic.
- At the end, the "entrance" (door/portal line draw) opens and the `ENTER EXPERIENCE` button wipes in. **T** — CSS clip-path + Framer Motion.
- Space/Enter still skips typing first, then enters. Reduced motion: all lines print instantly, no cursor blink, no exit zoom.
- Exit: scan wipe down (`clip-path`) 0.5 s, handing off to the room fade. **T**.

### Room → boot → transition (polish only, after Milestones 4–7)
- HUD prompt swaps with a phosphor flash and type-on for `YOU FOUND YOUR TERMINAL`. **T**.
- Focus dolly, CRT flicker and scanlines stay in the Three.js loop; polish keeps the 60 fps budget and the reduced-motion freeze. **T**.
- Monitor expand (M7) uses one measured `getBoundingClientRect` transform from the 3D screen rect to the viewport rect, then reveals the real site. **T**.

### Navbar (`Navbar.tsx`)
- Active link underline already uses `layoutId`; keep it and add a short glow pulse on change. **T**.
- Header condenses on scroll (height and background) driven by Lenis progress, not a raw scroll listener. **S**.
- Mobile drawer: items stagger in 40 ms with a single scan wipe; exit 0.22 s. **T**. Focus moves into the drawer and returns to the toggle on close.

### Hero (`HeroSection.tsx`)
- Headline `CODE / CLUB / MLRIT.` resolves as masked lines, 0.9 s each, 90 ms stagger, `CLUB` stroke draws left to right. **T** — `RevealText`.
- Existing canvas grid becomes the layered background: perspective rises 0 → 1 on load, pointer shifts the vanishing point, floor grid drifts slowly. **T + P** — canvas.
- Cursor spotlight: a soft radial green glow follows the pointer via CSS variables in a rAF loop (no React state). **P**.
- On scroll out of view: headline drifts up and blurs slightly (max 6px), canvas scales 1 → 1.08 and fades, bottom bar hairline draws. **S** — `useScroll` on the hero section.
- Canvas pauses when off-screen or `document.hidden`, and renders one static frame for reduced motion. **Performance**.

### About (`AboutSection.tsx`)
- Section label and manifesto headline reveal line by line; supporting copy fades up in two staggered paragraphs. **T on view**.
- Quote rule draws, `// CODE · ALGORITHMS ...` types in once. **T**.
- Stats: values count up once with `requestAnimationFrame` (format kept, e.g. `450+`, `04`), numbers pop on a 60 ms stagger, a vertical green sweep crosses the strip as it enters. **T / S**.
- Right column art (once Figma supplies it) parallax ±24px against the left text. **S** — no visual assets exist yet, so no invented artwork.

### Domains (`VerticalsSection.tsx`, id `domains`)
- Row reveal: numeral wipes in from outline to fill, title and hairline follow (90 ms stagger). **S / T**.
- Pointer: numeral fills `#66FF00`, hairline grows 64 → 120px, tags highlight, card light follows the pointer through `SpotlightCard`. **P**.
- Numerals get a small parallax drift (±16px) between rows for depth. **S**.
- Pending Figma: if Domains becomes a card set, cards enter in a 60 ms stagger and optionally stack; the current alternating rows stay until then.

### Events (`EventsSection.tsx`)
- Header and filter tabs reveal on view; active tab indicator slides with `layoutId`; list reflows with `layout` animation when a filter changes. **T + layout**.
- Rows: scan-in on view with 60 ms stagger. Row hover: title shifts 6px right, plus icon rotates 90°, hairline turns green. **P**.
- Expansion (already built) is kept and refined: height/opacity 0.34 s, inner summary, venue and tags stagger in 50 ms. **T**.
- Scroll interaction for the directive's horizontal card rail: **planned and conditional on the Figma export**. Current data is text-only rows, so a horizontal rail would need event images and card content. If Figma supplies them: a pinned section (one of the page at most) maps vertical scroll to horizontal travel with a progress line; cards lift on hover and images parallax inside their frame. On mobile it falls back to the native swipe rail with scroll-snap. Until then Events stays a vertical ledger with the animations above.

### Resources (`ResourcesSection.tsx`, id `resources`)
- Heading and copy reveal on view. **T**.
- The two marquee rows become scroll-reactive: Lenis velocity sets a `--marquee-skew` speed boost (capped) and a slight direction influence; animation pauses on hover and on keyboard focus inside a chip, and resumes after. **S + P**.
- Chips keep the current invert hover; add a focus-visible invert so keyboard users see it.
- Resource cards with category indicators are **pending Figma / real resource data**. When provided: category tabs with `layoutId` indicator, cards use `SpotlightCard` with a numbered icon draw on hover, and reveal on view in a 60 ms stagger.
- Reduced motion: marquee renders as a static wrapped row of chips, no animation. Mobile: marquee keeps running at a lower speed (it is cheap CSS transform), chips wrap on tap.

### Terminal (`SpotlightSection.tsx` — "Talk to the Machine.")
- Output lines type on character by character (about 14 ms per character, faster for long output), one line at a time, with a block caret that blinks only while idle. **T** — small typewriter hook, cancellable.
- Quick commands (`$ help`, `$ domains`, ...) animate the same typing path, with a press flash on the button. **T**.
- Input row: focused state gets a green hairline draw and glow; command history with ↑/↓ (functional, not decorative). **T + keyboard**.
- Echo of the submitted command appears instantly; output follows with typing. Auto-scroll stays smooth and respects reduced motion.
- Reduced motion: all output prints immediately. Mobile: same typing, shorter output window.

### Team (`TeamSection.tsx`)
- Cells reveal with 60 ms stagger and a clip-path wipe that uncovers the photo slot top to bottom. **T on view**.
- Hover / focus: cell inverts to `#66FF00` with black text (existing behaviour) using a green panel that wipes up 0.3 s instead of an instant background swap; tag line slides 4px. **P**. Keyboard focus gets the same inverted state.
- Photo depth: once real member photos arrive, the image scales 1 → 1.04 and shifts ±6px against the pointer inside the cell. **P**. No 3D tilt: it fights the square editorial grid.
- Pending Figma: profile cards with image reveal transitions replace the roster cells; the same wipe and invert motif carries over.

### Gallery (`GallerySection.tsx`)
- Plates reveal on view with a staggered clip-path wipe; image (once real photos exist) parallaxes inside its frame ±20px. **S**.
- Hover / focus: border turns green, the glyph strokes thicken by 1px, the plate lifts 4px, and a slow zoom (1 → 1.05) runs on the image only. **P**.
- Lightbox: backdrop fades 0.25 s; panel enters with scale 0.94 → 1 and a scan wipe, closing reverses. Escape closes, focus returns to the plate. **T**.
- Optional horizontal gallery strip is **conditional on Figma and photos**. Current grid stays.
- Reduced motion: plates appear without wipe or parallax; hover zoom is removed.

### Footer (`FooterSection.tsx`, id `contact`)
- Closing statement `Ready to build something unreal?` resolves with the same line-mask reveal as the Hero, with `unreal?` drawing in green. **S / T**.
- Animated CODE identity: the official logo asset (when supplied) gets a clip-path wipe and a single green phosphor flash on view. The logo is never redrawn, recoloured or distorted; the placeholder wordmark gets the same treatment. **T**.
- Column links get a 4px green underline that draws on hover/focus. **P**.
- Return-to-top: a hairline button with an animated arrow and a "TOP" counter; clicking calls Lenis `scrollTo(0)` over about 1.1 s. **T**.
- Finale: the bottom 6px green strip grows from the center to full width on view and the footer sends a single green scanline upward. **S / T**.
- Light/dark note: the site stays black-dominant. Bright moments are limited to the Team invert, the footer green strip and button states to keep the strict palette and avoid a white page flash.

### Global chrome
- Scroll progress rail: 2px fixed green line on the right edge, fill from 0 to 1, visible only on the site, driven by Lenis progress. **S**.
- `CustomCursor`: rewrite position updates to CSS variables in a rAF loop (no setState per mousemove). States: default ring, interactive ring (existing), text caret over inputs, and a larger spotlight tint on `data-cursor="interactive"` cards. **P**.
- Page transitions: `STORY → ROOM → BOOT → SITE` stays on the 9-state machine; visual handoff uses the scan wipe and the monitor expand. `AnimatePresence mode="wait"` stays.

---

## 6. Scroll interaction inventory

| # | Interaction | Sections | Status |
|---|-------------|----------|--------|
| 1 | Scroll-triggered reveals + stagger | About, Domains, Events, Resources, Terminal, Team, Gallery, Footer | Adopt |
| 2 | Staggered text and image reveals | Hero, About, Footer, Team, Gallery | Adopt |
| 3 | Parallax layers | Hero grid, About column, Domain numerals, Gallery frames | Adopt (moderate ranges) |
| 4 | Scroll-linked progress | Scroll rail, Hero exit, marquee velocity | Adopt |
| 5 | Section handoff animations | Hero → About, Story → Room, Logo → Site | Adopt (one wipe at handoffs only) |
| 6 | Pinned section with progress | Events rail only | Conditional on Figma |
| 7 | Horizontal scrolling cards | Events rail (optional Gallery strip) | Conditional on Figma; max one per page |
| 8 | Stacking / overlapping cards | Events expansion, Gallery lightbox; no section stacking | Adopt (limited) |
| 9 | Pointer-reactive cards | Domains, Events, Team, Gallery, Terminal | Adopt |
| 10 | Light ↔ dark compositions | Team invert, Footer strip | Adopt (limited) |

Deliberately not used: sticky headers on every section, scroll-jacking,
scroll-hijacked storytelling, full-page horizontal scroll, heavy blur panels.

---

## 7. Performance and mobile fallbacks

Performance budget:
- Animate only `transform`, `opacity` and `clip-path`. Never animate `top/left/width/height` except the existing measured height for the Events expansion.
- No React state per frame. Pointer and scroll values live in refs or `MotionValue`s.
- Hero canvas: pause on `document.hidden` and when off-screen (IntersectionObserver); cap DPR at 1.5; draw one static frame for reduced motion.
- Lenis: one instance, one rAF loop, `autoRaf` off (as today). Disable smoothing for reduced motion; keep native touch scrolling (`smoothTouch` stays off).
- Lazy loading: Three.js and the room stay in their own chunk (manualChunks `three`); the room module is loaded only when the state machine enters the room. Three.js is not used on the site view. Motion chunk stays separate from the site UI.
- SpotlightCard: a single pointer listener with rAF batch; no per-card listeners firing layout reads.
- Will-change only on elements that animate, removed on animation end where practical.
- No new particle systems, no post-processing, no shader work in the site.

Reduced motion (`prefers-reduced-motion: reduce`), handled in JS and CSS:
- Wrap the app in `<MotionConfig reducedMotion="user">`.
- `useReducedMotion` gates parallax, scan wipes, count-up, typewriter and marquee; content appears at once with a simple opacity change or no animation.
- Room freeze in JS stays as built (M3).
- CSS rule in `tokens.css` stays as the safety net.

Mobile / low-power fallback:
- Below 768px or coarse pointer: no pointer spotlight or tilt, no parallax, no pinned or horizontal rail (native scroll-snap rail if the layout exists), reveal distances halved (y 12px), clip-path wipes replaced by fades, marquee speed ×0.7.
- `navigator.hardwareConcurrency <= 4` (when available): treat as low-power and skip canvas parallax boost and SpotlightCard smoothing.
- All hover interactions have an equivalent focus or tap state.

---

## 8. Implementation order (Milestone 9)

Implementation waits until Milestones 4–8 are done.

| Step | Scope | Output |
|------|-------|--------|
| 9A | Motion tokens, variants, `MotionConfig`, `useLenis` context, `RevealText`, `SectionLabel`, scroll rail, Lenis anchor fix, cursor perf fix | Shared foundation |
| 9B | Hero, About, Domains, Events, Resources | Content sections |
| 9C | Terminal (typewriter + history), Team, Gallery, Footer | Remaining sections |
| 9D | React Bits `SpotlightCard` integration into Domains / Team / Event cards, conditional rails if Figma allows | Pointer-driven cards |
| 9E | Room, boot and monitor-expand polish within the existing loop | Experience handoffs |
| 9F | Browser QA: every section in a real browser, timing, scroll, responsiveness, reduced motion | Sign-off |

Each step ends with `npm run build` in `code/` and a preview check. No step
changes the 9-state machine, room controls or approved content.

### QA checklist (Step 9F)
- Every site section inspected in a real browser on desktop width and a phone viewport.
- Entrance timing: content readable within 1.2 s; no layout shift.
- Lenis + anchors + return-to-top + scroll rail stay in sync.
- Keyboard: tab order, focus-visible states, lightbox Escape, mobile drawer focus.
- Reduced motion emulated: no parallax, wipes, count-up, typewriter, marquee or cursor spotlight.
- Frame check on the room and Hero canvas; no rAF running on hidden tabs.
- No console errors or warnings.

---

## 9. Open items that depend on external input

- Official logo asset (`public/assets/`) — needed for the footer/identity reveal and boot logo. Placeholder wordmark is animated the same way, never the real logo.
- Figma export — decides Events horizontal rail, Resources cards, Team profile cards, Gallery strip and About/Gallery imagery.
- Real photos and roster — needed for image parallax and zoom.
- Real event/content data — needed before any new card layouts.
