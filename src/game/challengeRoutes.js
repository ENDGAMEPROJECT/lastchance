/* ============================================================
   Challenges mode — URLs.

   The escape room lives at the site root. The six puzzles can also be
   played on their own, as "challenges", from addresses that are not linked
   anywhere in the game (teaching materials link to them directly):

     <base>challenges/                    the challenge panel
     <base>challenges/<slug>/             one challenge, e.g. link-district

   GitHub Pages only serves files that exist, so the build writes a copy of
   index.html at each of those paths (see vite.config.js); the app then reads
   the path to decide what to show. In dev, Vite's SPA fallback serves
   index.html for them already.

   Plain data and pure functions only: vite.config.js imports this file in
   Node, so nothing here may touch `window` or import.meta.env.
   ============================================================ */

export const CHALLENGES_DIR = 'challenges'

/* Node id (gameData NODES) → the slug in its URL. Named after what the
   player sees on screen, so a link in the teaching materials reads like the
   challenge it opens. Changing a slug breaks links already handed out. */
export const CHALLENGE_SLUGS = {
  'link-district': 'link-district',
  'roulette-corridor': 'roulette-corridor',
  'influencer-avenue': 'influencer-avenue',
  'algorithm-room': 'algorithm-control-room',
  'ads-corridor': 'ads-corridor',
  'persuasion-room': 'persuasion-lab',
}

const NODE_BY_SLUG = Object.fromEntries(Object.entries(CHALLENGE_SLUGS).map(([id, slug]) => [slug, id]))

/* Where a pathname points, given the site base ('/' in dev, '/lastchance/'
   in the build):
     { challenges: false }                         anywhere else (the escape room)
     { challenges: true, nodeId: null }            the panel
     { challenges: true, nodeId: 'link-district' } a challenge
     { challenges: true, nodeId: null, unknown: true }  challenges/<unknown slug> */
export function parseChallengesPath(pathname, base = '/') {
  const root = base.endsWith('/') ? base : `${base}/`
  const rest = pathname.startsWith(root) ? pathname.slice(root.length) : pathname.replace(/^\/+/, '')
  const parts = rest.split('/').filter(Boolean)
  if (parts[0] !== CHALLENGES_DIR) return { challenges: false, nodeId: null }
  if (parts.length === 1) return { challenges: true, nodeId: null }
  const nodeId = NODE_BY_SLUG[decodeURIComponent(parts[1]).toLowerCase()] || null
  return { challenges: true, nodeId, unknown: !nodeId || parts.length > 2 }
}

/* The URL of the panel (nodeId null) or of one challenge. Always with the
   trailing slash, which is how GitHub Pages serves a folder's index.html. */
export function challengesPath(base = '/', nodeId = null) {
  const root = base.endsWith('/') ? base : `${base}/`
  const slug = nodeId ? CHALLENGE_SLUGS[nodeId] : null
  return `${root}${CHALLENGES_DIR}/${slug ? `${slug}/` : ''}`
}
