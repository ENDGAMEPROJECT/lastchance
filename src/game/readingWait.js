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
   wait. A forced run says so in its xAPI (see xapi.js), so it can be left
   out of the comparison.

   Decided ONCE, at load. A run that changed arm halfway would belong to
   neither.
   ============================================================ */

const forced = (() => {
  if (typeof window === 'undefined') return null
  try {
    const raw = new URLSearchParams(window.location.search).get('forcewait')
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

/** True when this page load holds its feedback; false when it does not. */
export const READING_WAITS = forced ?? dayOfMonth % 2 === 0

/** 'on' | 'off' | 'forced-on' | 'forced-off' — what the LRS records, so a
    forced run can be told from one the calendar chose. */
export const READING_WAITS_ARM = forced === null
  ? (READING_WAITS ? 'on' : 'off')
  : (READING_WAITS ? 'forced-on' : 'forced-off')
