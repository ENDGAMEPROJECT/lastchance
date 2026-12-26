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

   `?forcewait=1` always waits and `?forcewait=0` never does, whatever the
   date: for showing both in one sitting, and for tests that cannot spend the
   wait. Debug mode never waits either — nobody opens `?debug` to sit through
   a reading gate — but `?forcewait` still wins, so the waits can be debugged
   as well. All three say so in their xAPI (see xapi.js), so a run a person
   steered is never counted as one the calendar chose.

   Decided ONCE, at load. A run that changed arm halfway would belong to
   neither.
   ============================================================ */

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

/** True when this page load holds its feedback; false when it does not.
    The parameter wins, then debug, then the calendar. */
export const READING_WAITS = forced ?? (DEBUG ? false : dayOfMonth % 2 === 0)

/** 'on' | 'off' | 'forced-on' | 'forced-off' — what the LRS records. The
    forced pair covers both ways a person can decide it, the parameter and
    debug mode, so neither is mistaken for a run the calendar chose. */
export const READING_WAITS_ARM = (forced === null && !DEBUG)
  ? (READING_WAITS ? 'on' : 'off')
  : (READING_WAITS ? 'forced-on' : 'forced-off')
