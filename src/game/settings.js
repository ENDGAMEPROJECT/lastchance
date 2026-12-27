import { readingWaits } from './readingWait.js'

/* ============================================================
   GAME SETTINGS — tweak how the game looks and plays here.
   This is intentionally a plain, well-commented config object so
   it can be edited without touching component code.
   ============================================================ */

/* Debug mode: unlocks every district and drops you straight on the map,
   so any puzzle can be opened without solving the earlier ones.
   Enable with `npm run dev:debug`, or append ?debug to the URL
   (e.g. http://localhost:5173/?debug). Off in normal builds.

   ?screen=<name> jumps straight to a screen (and implies debug), e.g.
   ?screen=posttest, ?screen=pretest, ?screen=win, ?screen=lose, or
   ?screen=enter to start at the portal arrival (intro skipped). In debug, a
   "Skip intro → Portal" button does the same from the welcome/pre-test HUD
   and the map's jump bar.

   ?character=max starts a debug session playing as Max (default Mia); the
   HUD's "Playing as" debug button switches character at any time. */
const _params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null
export const DEBUG_SCREEN = (_params && _params.get('screen')) || null
export const DEBUG_POSTTEST_SCENARIO = _params?.get('scenario') === 'timeout' ? 'timeout' : 'inTime'
export const DEBUG_CHARACTER = _params?.get('character') === 'max' ? 'max' : 'mia'
export const DEBUG =
  (import.meta.env && import.meta.env.VITE_DEBUG === 'true') ||
  (_params ? _params.has('debug') || !!DEBUG_SCREEN : false)

import { roomSetting } from '../content/external.js'

export const settings = {
  /* The fixed design resolution. The whole game is composed at this
     size and scaled as one unit to fit the window (16:9, letterboxed).
     Change to 1920x1080 for a larger authoring canvas if you prefer. */
  design: {
    width: 1280,
    height: 720,
  },

  /* Mobile (viewport ≤ breakpoint — keep in sync with the 1180px media query in
     styles/global.css). The scaled-down stage makes text tiny on phones, so
     running text is boosted until it renders at least `minTextPx` on screen,
     but never more than `maxTextBoost`× its desktop size (the layout is fixed). */
  mobile: {
    breakpoint: 1180,
    minTextPx: 13,
    maxTextBoost: 1.5,
  },

  /* Minutes on the offer countdown.

     A getter, not a number: a content bundle can carry its own countdown
     (room.json timer.durationMs) and it is read after this module has been
     evaluated, so anything that copied the value into a constant at import
     time would silently ignore the room's. Read it when you need it. */
  get timerMinutes() {
    return Math.round(roomSetting('timer.durationMs', 40 * 60 * 1000) / 60000) || 40
  },

  /* Typewriter pacing for the narrated screens (portal arrival, return, the
     in-person tests) and the chat bubbles.

     `letterMs` is milliseconds per character. A narrated line stays up for
     its typing time plus `holdMs`, so the hold — not the typing — is the
     reading buffer: typing at 25ms/char already outruns comfortable reading
     (~60ms/char), which is why speeding the type up does not shorten the
     time there is to read. Lower `letterMs` to make the game feel snappier;
     lower `holdMs` only if lines are sitting there too long after finishing.

     `chatMs` is the chat bubbles, which have always run faster because the
     messages are short and the speaker is "typing" at you.

     Because `holdMs` IS the reading buffer, it is what the reading-wait
     experiment turns off on a no-wait day (readingWait.js). The typing speed
     is left alone: a line cannot be read before it has been typed, so
     shortening that would cut into reading rather than into waiting. */
  /* A getter for the same reason as timerMinutes: a room can ask for its
     waits to be always on or always off, and that is read from its content
     bundle after this module is evaluated. */
  typewriter: { letterMs: 25, get holdMs() { return readingWaits() ? 1500 : 0 }, chatMs: 12 },

  /* The portal trip (school ⇄ Physical Internet).
     video: true = play the tunnel video (PortalTunnel); the trip then lasts
     videoMs, the clip's length. If the video can't play (blocked autoplay,
     slow network, a stall) the coded tunnel (HoloTunnel) takes over.
     video: false = always the coded tunnel, for tunnelMs (it loops, so any
     length works; it speeds up over this time). */
  portal: { video: true, videoMs: 4460, tunnelMs: 9000 },
  /* Ads Corridor: true = the room goes dark while the Truth Flashlight is on
     (only the beam lights the wall); false = the room stays lit, so the other
     glossy posters stay visible and the beam just flips the one under it. */
  /* Looped background sounds (public/sounds), one at a time, cross-faded:
     internet — the Physical Internet: arrival, map, rooms, return talk.
     school   — the pre-test and post-test conversations at school.
     Silent in the portal tunnels and on the welcome / end screens.
     volume 0–1 per track; fadeMs = fade in/out. */
  ambience: {
    fadeMs: 1500,
    tracks: {
      internet: { file: 'bg_sound_noise.mp3', volume: 0.4 },
      school: { file: 'ambience_school.mp3', volume: 0.05 },
    },
  },
  adsCorridor: { darkRoom: false, litDim: 0.5 }, // litDim: how much the lit room darkens (0–1)

  /* Once the final conversation is available — all districts cleared, or the
     clock gone and the player carrying on — nudge the Map button for `showMs`
     every `everyMs`, so an unfinished post-test is not forgotten. */
  decisionReminder: { everyMs: 90000, showMs: 6000 },

  /* Remind players to inspect their tools — whichever of these comes FIRST:
     `afterClicksMs` once they have clicked `clicks` times in the room (they
     are clearly trying things, so prompt quickly), or `idleMs` regardless of
     clicks (so someone who just sits there is still helped). Opening the bag
     or making puzzle progress restarts both; using the tool stops them. */
  bagReminder: { clicks: 2, afterClicksMs: 5000, idleMs: 20000 },

  /* Hints unlock one at a time: the first is open straight away, and each
     next one only becomes available `unlockDelayMs` after the previous one
     was read, so a player cannot read every hint at once. Each room step
     (e.g. a Link District crossroads) starts its own sequence. The Hints
     button never lights up on its own, so it does not invite giving up. */
  hints: { unlockDelayMs: 60000 },

  /* ---------------- Puzzle 1 · Link District ---------------- */
  linkDistrict: {
    /* Shuffle the on-screen order of the doors every round so the
       correct one is never in a fixed position. */
    randomizePositions: true,

    /* Ambiguous mode: render every door with the SAME neutral browser
       chrome and no colour-coding, so the player must actually read
       and reason about the URL to decide which is legit — instead of
       spotting the obviously-red "SALE" door. Set false to restore the
       old, more obvious look-and-feel (good for younger players). */
    ambiguous: true,

    /* When true, after a wrong confirmation the correct door is briefly
       highlighted as a teaching aid. When false, only an error shows. */
    revealCorrectOnError: false,

    /* Show the per-door explanation note after a door is blocked. */
    showNotesAfterBlock: true,
  },

  /* ---------------- Interaction ---------------- */
  interaction: {
    /* Master switch for the drag-and-drop puzzles (Influencer labels,
       Algorithm tiles, Persuasion frames). If a device can't drag,
       the puzzles still accept a tap-to-select then tap-to-place
       fallback built into the DnD primitive. */
    dragAndDrop: true,
  },

  /* ---------------- Accessibility ---------------- */
  a11y: {
    /* Respect prefers-reduced-motion automatically; this is an extra
       manual override the player can toggle in the HUD. */
    reducedMotionDefault: false,
  },
}

export default settings
