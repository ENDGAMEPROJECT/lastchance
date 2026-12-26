/* Which game this page load is: the escape room (the site root) or the
   challenges mode (<base>challenges/…, see challengeRoutes.js). Decided once,
   from the address the page was opened at: nothing in the game links one to
   the other, so it never changes while the page is open. */

import { parseChallengesPath, challengesPath } from './challengeRoutes.js'

/* `?.` and a fallback: the checking scripts import this file under plain Node,
   where there is no import.meta.env to read. */
const BASE = import.meta.env?.BASE_URL || '/'

const route = typeof window !== 'undefined'
  ? parseChallengesPath(window.location.pathname, BASE)
  : { challenges: false, nodeId: null }

export const IS_CHALLENGES = route.challenges

/* The challenge the current address points at (null for the panel). */
export function challengeFromLocation() {
  return parseChallengesPath(window.location.pathname, BASE)
}

/* The address of the panel (no argument) or of one challenge. */
export function challengeUrl(nodeId = null) {
  return challengesPath(BASE, nodeId)
}

/* A `?lang=xx` in the address (one of `available`), taken out of the address
   once read: from then on the language picker decides, and a reload must
   not switch back to the linked language. Null when absent or unknown. */
export function takeLangParam(available) {
  const params = new URLSearchParams(window.location.search)
  if (!params.has('lang')) return null
  const lang = (params.get('lang') || '').toLowerCase()
  params.delete('lang')
  const search = params.toString()
  window.history.replaceState(null, '', window.location.pathname + (search ? `?${search}` : '') + window.location.hash)
  return available.includes(lang) ? lang : null
}
