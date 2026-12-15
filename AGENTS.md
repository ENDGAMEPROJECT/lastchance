# Agent handoff

Practical notes for an AI agent (or new dev) picking up this repo. Read `README.md` first
for the product/feature overview; this file is about **how to work here without breaking things**.

## What this is

An educational, cyberpunk escape-room web app (React 18 + Vite) that teaches teens how online
ads/scams/fraud work. Fixed 1280×720 stage, hand-built HTML/CSS/SVG interactions, in-house i18n.
No game engine, **zero runtime UI dependencies** — keep it that way.

## Standing constraints (do NOT violate)

These are hard rules from the repo owner. Breaking them is worse than not finishing a task.

1. **No system-level installs.** `npm install` into the project's `./node_modules` is fine.
   Do **not** install anything globally or add new npm dependencies.
2. **Stay inside the project directory.** Do not read or write files outside this repo. (Scratch
   files go in `junk/`, which is gitignored.)
3. **Commits use the owner's name ONLY.** Author is `Sonsoles López Pernas`. **Never** add a
   `Co-Authored-By:` trailer or any other attribution.
4. **Only commit/push when explicitly asked.** Then keep commits scoped and messages factual.
5. **Every image path must go through `bgUrl()`** (see Gotchas) — bare `/bg/...` breaks in prod.

## Commands

```bash
npm run dev         # dev server (base '/')
npm run dev:debug   # dev + debug mode (unlock all nodes, jump buttons)
npm run build       # prod build into ./dist (base '/lastchance/')
npm run preview     # serve the prod build
npm run check:i18n  # MUST pass — verifies every referenced i18n key exists
```

Always `npm run build` after CSS/JSX changes to catch breakage, and `npm run check:i18n`
after touching any `t('...')` key or locale file.

## Architecture in 30 seconds

- `main.jsx` → `I18nProvider` + `GameProvider` → `App.jsx`.
- `App.jsx` is a **screen router** (`screen` state): `welcome | pretest | posttest | win | lose | room`.
  In `room`, it looks up the active node's component in the `ROOMS` registry.
- **Challenges mode** (the puzzles on their own, at `<base>challenges/` and
  `<base>challenges/<slug>/`, not linked from the game): `main.jsx` renders `ChallengesApp` +
  `game/ChallengesContext.jsx` instead. That provider fills the same `GameContext` (with
  `mode: 'challenges'`), so rooms and `RoomFrame` are shared; the few places that differ check
  `mode`. Slugs live in `game/challengeRoutes.js` — changing one breaks links in teaching
  materials. The build copies `index.html` to each of those folders (plugin in `vite.config.js`),
  because GitHub Pages has no SPA fallback. Its copy is in the Sheet tab **Minigames**
  (`challenges.*`, imported like every other tab); each challenge's briefing and conclusion
  (`challenges.rooms.<id>.about/steps/summary/learned`) are drawn by
  `components/ChallengeGuide.jsx` inside `RoomFrame`. Both games share one CSS bundle: keep
  challenges-only classes distinct (`hub-*`, `hud-lang*`, `guide-*`, `.is-guide`).
- `components/Stage.jsx` renders a fixed **1280×720** box scaled with `transform: scale()` to fit
  the window. `useStage().scale` exposes the factor — needed for any pointer-coordinate math.
- `game/GameContext.jsx` holds all run state: screen, node progress, inventory, evidence, timer.
- `game/gameData.js` is the **structure** (6 nodes, items, codes, emoji key, narrative). Display
  text is NOT here — it's in i18n.
- `game/settings.js` = tunables + `DEBUG`/`DEBUG_SCREEN`.
- `game/assets.js` = `bgUrl()`; `game/preloadAssets.js` warms bg images at startup;
  `game/sound.js` = `playSound`/`preloadSound`/`stopSound` + global mute (localStorage).
- `rooms/*` = one component (+ co-located CSS) per district/corridor.
- `components/` = shared UI: `RoomFrame` (room chrome), `HUD`, `GameMap` (oval progress map),
  `Conversation` (chat), `ProductPreview` (phone post), `RoomNav`, `Modal`, `dnd/Dnd`.
- `i18n/` = `useT()`/`useI18n()`, `{var}` interpolation, `en.js` + per-room `en/*.js` fragments.

## Gotchas & conventions (the stuff that bites)

- **Asset paths / base URL.** Prod is served under `/lastchance/`. Use `bgUrl('file.png')` from
  `game/assets.js` (prefixes `import.meta.env.BASE_URL`) for **every** image — room `bgImage`
  props, `.bg-slot` backgrounds, gifs. Bare `/bg/...` works in dev but 404s in prod. Add new
  backgrounds to `GAME_IMAGES` in `game/preloadAssets.js` too.
- **Images are served as WebP.** `bgUrl()`/`assetUrl()` swap each original for its optimised
  copy listed in `game/webpAssets.js` (generated). After adding or replacing an image, run
  `npm install sharp --no-save` then `node scripts/optimize-images.mjs`. Without that the new
  image still works, just at full weight. Keep referencing the original filename in code.
- **i18n is mandatory.** No hard-coded user-facing strings in components. Add keys to `en.js`
  (shell) or `en/<room>.js` (a room), reference via `t('...')`, then run `check:i18n`.
- **Fixed stage + scale.** Any drag/hit-test/cursor math must divide screen coords by
  `useStage().scale` to get design pixels (see `rooms/PersuasionRoom.jsx` `toLocal`, `dnd/Dnd.jsx`,
  `rooms/AdsCorridor.jsx` `moveBeam`). Don't assume 1:1 pixels.
- **`.bg-slot` stacking.** The background slot sits at `z-index:-1` inside a `.scene`/`.room-scene`
  that has `isolation: isolate`. To darken the background image, render a sibling overlay at the
  same `-1` layer (see `RoomFrame`'s `dimBackground` → `.bg-blackout`). Avoid `position: fixed`
  overlays inside the scaled stage — stacking gets unpredictable.
- **CSS perspective.** `rotateY`/perspective only apply through direct children of the element
  holding `perspective`. If a tilt looks flat, the transform is probably on too deep a descendant
  (this bit the Persuasion Lab frames — fixed by moving the transform up to the direct child).
- **Sounds mirror the image rule.** Play via `game/sound.js` (`playSound`), which resolves
  `public/sounds/*` through `soundUrl()`/`BASE_URL` — never hardcode `/sounds/...`. The global
  mute is applied automatically inside `playSound`. The inventory chime is fired **centrally** in
  `GameContext` when the inventory grows — don't add per-room "got item" sounds.
- **Focus-scroll jump.** Clicking a focusable element (`role="button"`, inputs) inside the scaled,
  `overflow:hidden` stage makes the browser scroll it "into view" and shoves the whole scene. If a
  click "jumps the screen", add `onMouseDown={(e) => e.preventDefault()}` so it doesn't take focus
  (keyboard Tab+Enter still works). See the `AdsCorridor` posters.
- **Transform vs. animations.** The global `.shake` (and similar) animate `transform`, which
  overrides any static `transform` on the same element. Offset an element's position with
  `top/left` (or a wrapper), not `transform`, if it can also shake/animate. (Bit the Persuasion
  computer terminal — a wrong password made it jump.)
- **GIF frame delays.** Browsers clamp very short delays; to "play a whole gif in ~1s" re-encode
  to many frames × ~20ms (e.g. 50×20ms), not one frame with delay=1.
- **Non-breaking spaces.** Copy pasted into `en.js` has occasionally introduced U+00A0, which
  breaks exact-match string edits. Normalize to plain spaces if an edit won't match.
- **Debug jumps.** `?debug`, `?screen=pretest|enter|posttest|win|lose`, or `npm run dev:debug`. `skipToPortal()` (GameContext) + `DebugPortalButton` skip the intro to the portal arrival — debug only.

## Deploy

Push to `main` → `.github/workflows/deploy.yml` rebuilds and publishes `dist/` to `gh-pages`
(GitHub Pages). `dist/` is gitignored — never commit build output. If the deployed site loads but
images are missing, suspect a bare `/bg/...` path that skipped `bgUrl()`.

## Scratch / working files

`junk/` is gitignored — put brainstorming, test images, and generated background prompts there
(`junk/bg_prompts/`). `.claude/settings.local.json` allows writing `junk/**/*.md`.

## Current state (as of this handoff)

- Six map nodes wired and playable; pre-test and post-test conversations in place (post-test is
  the finale — there is no separate "Final Decision" node/screen).
- Backgrounds & sounds are owner-supplied in `public/bg/` and `public/sounds/`; every path goes
  through `bgUrl()` / `soundUrl()`.
- Feature set added this cycle (all live): **sound system** (`game/sound.js`) wired across rooms
  with a **HUD mute toggle**; **reward reveal** on the cleared bar with a tool chain
  (Link → Emoji Card → Influencer → Data Report → Algorithm → Truth Flashlight → Ads); the
  **Persuasion Lab** click-to-open computer screen (`computer.png`) for the password + a background
  end animation (`persuasion_animation.gif` → `persuasion_end.png`); and the **Influencer Avenue**
  reverse-image-search revamp (animated "searching the web" → web-match result rows, side-by-side
  classify buttons).
- **REVERTED — do not reintroduce without asking:** a "physical space" interactivity pass (cursor
  **parallax**, an **ambient** dust/glow/vignette layer, a **held-tool** badge, a step-in **bloom**,
  and drag-weight) was prototyped and then rolled back by the owner — they specifically disliked the
  background shifting with the cursor and the puzzle-entry sound. The `useParallax` hook and
  `Ambient` component were deleted. The "look-around viewpoints" (`RoomNav` panning) idea was
  discussed but never built.
- Open cosmetic threads the owner iterates on live: exact perspective match of Persuasion frames
  to posters, and owner-provided background-image sizing/blur. Confirm before large refactors.
