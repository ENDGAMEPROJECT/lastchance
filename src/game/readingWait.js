/* ============================================================
   READING WAITS — on or off for this page load.

   Most of the room's feedback is held on screen before the player can move
   on: a gated continue button fills over the time its text takes to read
   (readingGate.js), and a narrated line holds after it has finished typing
   (settings.typewriter.holdMs). Both exist to stop a class clicking through
   the explanation that carries the lesson.

   Whether they earn that cost is an open question, so the room alternates:
   on ODD days of the month there is no wait at all, on EVEN days the usual
   one. By DAY rather than by player, because a class shares a lesson — a
   room that waits for one pupil and not the next would be noise in the data
   and confusion in the room — and because over a term the two arms land on
   roughly equal numbers of groups.

   A room can opt out of the experiment altogether: room.json `readingWaits`
   is 'byDay' (the default, as above), 'always' or 'never'. A teacher who knows
   their lesson has twenty minutes, or who is running the room with a class that
   needs the time to read, should not be handed whichever arm the calendar
   happens to be on — and those runs say so in their xAPI, so they are never
   counted as the day's own data.

   `?forcewait=1` always waits and `?forcewait=0` never does, whatever the
   date or the room: for showing both in one sitting, and for tests that cannot spend the
   wait. Debug mode never waits either — nobody opens `?debug` to sit through
   a reading gate — but `?forcewait` still wins, so the waits can be debugged
   as well. All three say so in their xAPI (see xapi.js), so a run a person
   steered is never counted as one the calendar chose.

   Decided ONCE, and then kept: the first load of a tab writes its arm to
   sessionStorage and every later load in that tab reads it back. Without
   that, a run started at 23:58 and refreshed at 00:01 would change arm
   mid-game and belong to neither — and the room is played in the evening
   often enough for that to be real. The pin expires with the tab, like the
   run and the actor it belongs to (session.js, xapi.js), so the next class
   on a shared machine gets its own day's arm.
   ============================================================ */

import { IS_CHALLENGES } from './mode.js'
import { roomSetting } from '../content/external.js'

const params = (() => {
  if (typeof window === 'undefined') return null
  try { return new URLSearchParams(window.location.search) } catch { return null }
})()

/* Debug mode, read here rather than imported: settings.js imports THIS file
   for the typewriter's hold, so importing DEBUG back would be a cycle. Kept
   in step with settings.js by hand — the same three ways in. */
const DEBUG = (import.meta.env && import.meta.env.VITE_DEBUG === 'true')
  || (params ? params.has('debug') || !!params.get('screen') : false)

const forced = (() => {
  if (params === null) return null
  try {
    const raw = params.get('forcewait')
    if (raw === null) return null
    const value = raw.trim().toLowerCase()
    if (['1', 'true', 'yes', 'on'].includes(value)) return true
    if (['0', 'false', 'no', 'off'].includes(value)) return false
    return null // anything else is a typo: fall back to the day
  } catch {
    return null
  }
})()

/* The local date, not UTC: a class is in the day it is actually living. */
const dayOfMonth = new Date().getDate()

/* The arm this tab already started on, if it has. The whole label is stored,
   not just on/off, so a reload that drops `?forcewait` still reports the run
   as one a person steered rather than as the day's own data. Separate per
   mode, like every other key, so a challenge opened beside a run does not
   inherit it. */
const PIN_KEY = IS_CHALLENGES ? 'er3:challenges:readingWaits' : 'er3:readingWaits'
const ARMS = ['on', 'off', 'forced-on', 'forced-off', 'room-on', 'room-off']

/* What the room itself asks for, if anything. Read lazily like every other
   room setting: the bundle lands after this module is evaluated. */
const roomArm = () => {
  const asked = String(roomSetting('readingWaits', 'byDay') || 'byDay').trim().toLowerCase()
  if (['always', 'on', 'true', '1'].includes(asked)) return 'room-on'
  if (['never', 'off', 'false', '0'].includes(asked)) return 'room-off'
  return null // 'byDay', or anything unrecognised: the calendar decides
}

const pinnedArm = (() => {
  if (DEBUG) return null // a debug run neither reads the pin nor writes one
  try {
    const raw = sessionStorage.getItem(PIN_KEY)
    return ARMS.includes(raw) ? raw : null
  } catch { return null } // private mode, quota: fall back to the date
})()

/** What the LRS records, and what decides the waits below:

      'on' | 'off'                 the calendar chose, and this run counts
      'forced-on' | 'forced-off'   a person chose, by parameter or debug mode
      'room-on' | 'room-off'       the room itself asks for it, every run

    In that order of precedence, with the tab's own pin between debug and the
    room — so only 'on' and 'off' are ever a day's own data.

    Worked out on FIRST USE, not when this module is evaluated: the room's own
    setting lives in a content bundle, which is read before the first render but
    after every module has been evaluated. Resolved eagerly, a room asking to
    always wait (or never) would be read before its bundle existed and silently
    ignored. Kept once worked out, so a run cannot change arm halfway. */
let arm = null
export function readingWaitsArm() {
  if (arm) return arm
  arm = forced !== null
    ? (forced ? 'forced-on' : 'forced-off')
    : DEBUG
      ? 'forced-off'
      : pinnedArm ?? roomArm() ?? (dayOfMonth % 2 === 0 ? 'on' : 'off')
  /* Remember it for the rest of the tab, so midnight cannot move the ground
     under a run. Not for debug: that is a developer reloading, not a run. */
  if (!DEBUG) {
    try { sessionStorage.setItem(PIN_KEY, arm) } catch { /* ignore */ }
  }
  return arm
}

/** True when this page load holds its feedback; false when it does not. */
export function readingWaits() {
  const value = readingWaitsArm()
  return value === 'on' || value.endsWith('-on')
}
