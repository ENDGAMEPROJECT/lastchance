/* ============================================================
   Run persistence — a refresh should not cost a run.

   The whole reducer state is JSON (screen, player, progress, inventory,
   evidence, timeLeft…), so it is stored as-is and restored by the RESTORE
   action. Nothing here decides whether to resume: GameContext offers the
   choice, because silently restoring would strand a player who wanted a
   fresh start on someone else's half-finished run.

   sessionStorage, not localStorage, on purpose. It survives a refresh —
   which is the point — but not closing the tab, so the next person to sit
   at a shared classroom machine starts their own run instead of inheriting
   the previous one, and their xAPI statements stay their own. It also
   matches where xapi.js already keeps the actor (ACTOR_KEY), so the run
   and the identity reporting it expire together. Swap the two lines marked
   below for localStorage if a run should outlive the tab.

   The clock does not run while the page is closed: timeLeft is restored as
   it was saved. A player who refreshes loses no time, which is the kind
   thing to do and removes any incentive to refresh for more.
   ============================================================ */

import { DEBUG } from './settings.js'
import { IS_CHALLENGES } from './mode.js'

const KEY = 'er3:run'
/* The feedback survey is offered once per run: remembering it means a
   refresh on the end screen does not ask again, and "start over" (which
   clears the run) makes the next run's survey a fresh ask. */
const SURVEY_KEY = 'er3:survey-done'
/* Per-room puzzle state. Rooms keep their own working state — decoded
   letters, which products have been searched, which stamps are down — and
   none of it is in the reducer, so a refresh used to drop the player back
   at the start of a puzzle they had half solved. Saved under one key per
   value so a room can adopt this piece by piece.
   The challenges mode keeps its own, so a challenge opened in the same tab
   as an escape-room run never picks up (or clears) that run's puzzles. */
const ROOM_PREFIX = IS_CHALLENGES ? 'er3:challenges:room:' : 'er3:room:'
const VERSION = 1

/* Debug entry points (?debug, ?screen=) build their own state, so persisting
   them would mean a stale debug run greets the next normal load. */
const enabled = !DEBUG

const store = () => sessionStorage // ← localStorage to outlive the tab

export function saveRun(state) {
  if (!enabled) return
  // 'welcome' is not a run: saving it would offer to "resume" a game that
  // has not started, and overwrite a real run with an empty one.
  if (!state || state.screen === 'welcome') return
  try {
    store().setItem(KEY, JSON.stringify({ v: VERSION, savedAt: Date.now(), state }))
  } catch { /* private mode, quota — a lost save must never break the game */ }
}

/* The saved run, or null when there is nothing worth offering. */
export function loadRun() {
  if (!enabled) return null
  try {
    const raw = store().getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || parsed.v !== VERSION) return null       // older shape: ignore
    const { state } = parsed
    if (!state || typeof state !== 'object') return null
    if (!state.screen || state.screen === 'welcome') return null
    if (!state.progress || typeof state.progress !== 'object') return null
    return state
  } catch {
    return null
  }
}

export function clearRun() {
  try {
    store().removeItem(KEY)
    store().removeItem(SURVEY_KEY)
  } catch { /* ignore */ }
  // Starting over must not leave a half-solved puzzle behind.
  clearRoomState()
}

/* Drop every room's saved puzzle state. Called by clearRun and also when a
   brand-new run begins (the welcome form): room state can outlive the run
   record — the run isn't saved on the welcome screen, and a new run in the
   same tab never goes through "start over" — and a stale 'roulette.solved'
   would open the next run's roulette already cleared. */
export function clearRoomState() {
  try {
    const s = store()
    for (let i = s.length - 1; i >= 0; i--) {
      const k = s.key(i)
      if (k && k.startsWith(ROOM_PREFIX)) s.removeItem(k)
    }
  } catch { /* ignore */ }
}

export function loadRoomValue(key, fallback) {
  if (!enabled) return fallback
  try {
    const raw = store().getItem(ROOM_PREFIX + key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function saveRoomValue(key, value) {
  if (!enabled) return
  try { store().setItem(ROOM_PREFIX + key, JSON.stringify(value)) } catch { /* ignore */ }
}

/* Drops one room's saved puzzle state (keys starting `prefix`, e.g.
   'link.'). The challenges mode calls it when a challenge is completed, so
   playing it again starts from the beginning. */
export function clearRoomValues(prefix) {
  try {
    const s = store()
    for (let i = s.length - 1; i >= 0; i--) {
      const k = s.key(i)
      if (k && k.startsWith(ROOM_PREFIX + prefix)) s.removeItem(k)
    }
  } catch { /* ignore */ }
}

/* Challenges mode: which challenges this tab has completed. No resume
   question as in the escape room — there is no run to lose, only ticks on
   the panel — so it is restored silently. */
const CHALLENGES_KEY = 'er3:challenges'

export function loadChallenges() {
  if (!enabled) return null
  try {
    const parsed = JSON.parse(store().getItem(CHALLENGES_KEY) || 'null')
    if (!parsed || parsed.v !== VERSION || !Array.isArray(parsed.completed)) return null
    return { completed: parsed.completed.filter((id) => typeof id === 'string') }
  } catch {
    return null
  }
}

export function saveChallenges({ completed }) {
  if (!enabled) return
  try { store().setItem(CHALLENGES_KEY, JSON.stringify({ v: VERSION, completed })) } catch { /* ignore */ }
}

export function isSurveyDone() {
  try { return store().getItem(SURVEY_KEY) === '1' } catch { return false }
}

export function markSurveyDone() {
  try { store().setItem(SURVEY_KEY, '1') } catch { /* ignore */ }
}

/* The chosen language, kept beside the run. Without this a refresh would
   restore the run but revert the interface to English — and the language
   picker only exists on the welcome screen, which a resumed run never
   returns to. Not gated on DEBUG and not cleared by clearRun(): it is a
   preference, not part of the run, and a debug reload should not silently
   switch language either. */
const LOCALE_KEY = 'er3:locale'

export function loadLocale() {
  try { return sessionStorage.getItem(LOCALE_KEY) || null } catch { return null }
}

export function saveLocale(code) {
  try { sessionStorage.setItem(LOCALE_KEY, code) } catch { /* ignore */ }
}
