/* ============================================================
   xAPI — learning-analytics tracking for the Last Chance ER.

   Statements are POSTed to a Learning Record Store (LRS). The wire
   format, actor shape, extension URIs and env-var names are kept
   IDENTICAL to the ECHO escape room (../SocialMediaER2,
   src/contexts/XAPIProvider.jsx) so both ERs report into the same LRS
   and can be analysed together. The shape of this module is not: ECHO
   uses a React context, while this game keeps side-effectful helpers as
   plain modules (see sound.js, assets.js), so rooms can import `track`
   without threading a hook through every component.

   Configuration comes from `config.json` next to index.html, read at run
   time (see content/config.js):
     xapi.endpoint  base LRS URL, e.g. https://host/data/xAPI
     xapi.auth      base64 of "key:secret"
   Falling back to .env (gitignored; see .env.example), whose VITE_XAPI_ENDPOINT
   and VITE_XAPI_AUTH Vite inlines at build time: a deployed build needs them in
   the environment too, as repo Actions secrets of the same names, passed to the
   build step in .github/workflows/deploy.yml. The run-time file is what lets one
   build be deployed twice reporting to different LRSs, and lets a teacher point
   an exported room at their own without rebuilding.
   With either missing, tracking is silently disabled and the game plays
   normally — no statement ever blocks or breaks gameplay. Nothing is logged
   unless debug mode is on, so to diagnose a deployed build append ?debug.

   The statement catalogue this implements is the project's xAPI sheet
   ("ER3 - xAPI"): one `track()` call per row, parameterised.
   ============================================================ */

import { DEBUG } from './settings.js'
import { xapiEndpoint, xapiAuth } from '../content/config.js'
import { roomSetting } from '../content/external.js'
import { IS_CHALLENGES } from './mode.js'
import { READING_WAITS_ARM } from './readingWait.js'

/* Read per statement, not once at import: config.json next to index.html can
   point a deployed copy of this build at a different LRS, and it is loaded
   after this module is evaluated. It falls back to the VITE_ variables the
   build was made with (see content/config.js), so a build made with secrets
   still reports without a config.json. */
const IS_DEV = !!import.meta.env.DEV

/* Whether to narrate tracking to the console. On in `vite dev`, and in any
   build where debug mode is on (`?debug` / ?screen=, VITE_DEBUG) — a deployed
   build otherwise swallows xAPI problems completely, since a failed statement
   must never disturb gameplay. See settings.js for how DEBUG is set. */
const LOG = IS_DEV || DEBUG

/* Accept either a bare base64 blob or a full "Basic xxx" header. */
const authHeader = () => {
  const auth = xapiAuth()
  if (!auth) return ''
  const trimmed = String(auth).trim()
  return /^Basic\s+/i.test(trimmed) ? trimmed : `Basic ${trimmed}`
}

const configured = () => !!(xapiEndpoint() && authHeader())

/* Said once, the first time a statement would have been sent — not at import,
   when the config has not been read yet. */
let warned = false
function warnUnconfigured() {
  if (warned || !LOG) return
  warned = true
  console.warn('[xAPI] Not configured — set xapi.endpoint and xapi.auth in config.json next to index.html, or build with VITE_XAPI_ENDPOINT and VITE_XAPI_AUTH. Tracking disabled.')
}

/* ---- Base IRIs (shared with ECHO) ---- */
const ENDGAME = 'https://endgameproject.github.io/xapi'
const BUILT_IN_GAME = `${ENDGAME}/escape-rooms/lastchance`

/* The namespace every activity id in this room hangs off. A room published
   from a content bundle must name its own (room.json xapi.activityIdBase) or
   its statements land on top of this one's in the LRS and the two rooms
   cannot be told apart. Read lazily — the bundle loads after this module. */
const gameBase = () => roomSetting('xapi.activityIdBase', BUILT_IN_GAME)
const RWTH = 'https://xapi.elearn.rwth-aachen.de/definitions'

export const EXT = {
  playerAge: `${ENDGAME}/ext/playerAge`,
  lang: `${ENDGAME}/ext/lang`,
  // Puzzle 1 only: the shuffled on-screen slot a door appeared in, and the
  // red-flag ids (LinkDistrict FLAG_IDS) the door demonstrates.
  // The option letter as it was shown on screen, kept alongside the semantic
  // answer slug in result.response.
  optionKey: `${ENDGAME}/ext/optionKey`,
  doorPosition: `${ENDGAME}/ext/doorPosition`,
  redFlags: `${ENDGAME}/ext/redFlags`,
  durationMs: `${ENDGAME}/ext/durationMs`,
  // Survey answers as an object, so the LRS keeps them queryable per item
  // instead of only as the flat result.response string.
  surveyAnswers: `${ENDGAME}/ext/surveyAnswers`,
  // 'challenges' on every statement from the challenges mode (the puzzles
  // played on their own, see challengeRoutes.js). Absent in the escape room.
  mode: `${ENDGAME}/ext/mode`,
  /* Which arm of the reading-wait experiment this run is in: 'on', 'off', or
     'forced-on'/'forced-off' when ?forcewait decided it (readingWait.js).
     Without it the two arms are indistinguishable in the LRS and the
     comparison the switch exists for cannot be made. */
  readingWaits: `${ENDGAME}/ext/readingWaits`,
}

/* ---- Verbs. Keys are what call sites pass to track(). ---- */
export const VERBS = {
  started:     { id: `${RWTH}/ide/verbs/started`, display: { en: 'started' } },
  opened:      { id: `${RWTH}/ide/verbs/opened`, display: { en: 'opened' } },
  closed:      { id: `${RWTH}/ide/verbs/closed`, display: { en: 'closed' } },
  selected:    { id: `${RWTH}/ide/verbs/selected`, display: { en: 'selected' } },
  unselected:  { id: `${RWTH}/ide/verbs/unselected`, display: { en: 'unselected' } },
  answered:    { id: `${RWTH}/lms/verbs/answered`, display: { en: 'answered' } },
  submitted:   { id: `${RWTH}/lms/verbs/submitted`, display: { en: 'submitted' } },
  collected:   { id: `${RWTH}/generic/verbs/collected`, display: { en: 'collected' } },
  searched:    { id: `${RWTH}/generic/verbs/searched`, display: { en: 'searched' } },
  dropped:     { id: `${RWTH}/generic/verbs/dropped`, display: { en: 'dropped' } },
  asked:       { id: `${RWTH}/generic/verbs/asked`, display: { en: 'asked' } },
  played:      { id: `${RWTH}/generic/verbs/played`, display: { en: 'played' } },
  used:        { id: 'http://activitystrea.ms/schema/1.0/use', display: { en: 'used' } },
  liked:       { id: 'http://activitystrea.ms/schema/1.0/like', display: { en: 'liked' } },
  updated:     { id: 'http://activitystrea.ms/schema/1.0/update', display: { en: 'updated' } },
  viewed:      { id: 'http://id.tincanapi.com/verb/viewed', display: { en: 'viewed' } },
  launched:    { id: 'http://adlnet.gov/expapi/verbs/launched', display: { en: 'launched' } },
  experienced: { id: 'http://adlnet.gov/expapi/verbs/experienced', display: { en: 'experienced' } },
  attempted:   { id: 'http://adlnet.gov/expapi/verbs/attempted', display: { en: 'attempted' } },
  completed:   { id: 'http://adlnet.gov/expapi/verbs/completed', display: { en: 'completed' } },
  passed:      { id: 'http://adlnet.gov/expapi/verbs/passed', display: { en: 'passed' } },
  failed:      { id: 'http://adlnet.gov/expapi/verbs/failed', display: { en: 'failed' } },
  terminated:  { id: 'http://adlnet.gov/expapi/verbs/terminated', display: { en: 'terminated' } },
  // A run interrupted by a refresh and then picked up again, and the
  // abandoned run behind it when the player chooses to start over instead.
  resumed:     { id: 'http://adlnet.gov/expapi/verbs/resumed', display: { en: 'resumed' } },
  exited:      { id: 'http://adlnet.gov/expapi/verbs/exited', display: { en: 'exited' } },
  // The end-of-run feedback survey.
  evaluated:   { id: 'http://www.tincanapi.co.uk/verbs/evaluated', display: { en: 'evaluated' } },
  // Typed input: a letter on the decoder, a digit on a keypad. Distinct from
  // 'selected' (picking one of several offered things) and from 'answered'
  // (committing to a solution), so the three read apart in the log.
  entered:     { id: 'https://w3id.org/xapi/dod-isd/verbs/entered', display: { en: 'entered' } },
}

/* ---- Activity types ---- */
const T = {
  game:        `${RWTH}/seriousGames/activities/game`,
  asgame:      'http://activitystrea.ms/schema/1.0/game',
  choice:      `${RWTH}/lms/activities/choice`,
  solution:    `${RWTH}/generic/activities/solution`,
  image:       `${RWTH}/generic/activities/image`,
  tip:         `${RWTH}/generic/activities/tip`,
  reward:      'http://id.tincanapi.com/activitytype/reward',
  place:       'http://activitystrea.ms/schema/1.0/place',
  page:        'http://activitystrea.ms/schema/1.0/page',
  note:        'http://activitystrea.ms/schema/1.0/note',
  comment:     'http://activitystrea.ms/schema/1.0/comment',
  interaction: 'http://adlnet.gov/expapi/activities/interaction',
  question:    'http://adlnet.gov/expapi/activities/question',
  assessment:  'http://adlnet.gov/expapi/activities/assessment',
  survey:      'http://adlnet.gov/expapi/activities/survey',
  document:    'http://id.tincanapi.com/activitytype/document',
}
export const TYPES = T

/* An activity object: `a('objects/bag', 'Bag', 'interaction')`. */
/* `id` is a getter so the catalogues below — built at import time — still
   follow a room's own activity base. JSON.stringify reads it like any
   property, so statements carry the resolved id. */
const a = (path, name, type) => ({
  get id() { return path ? `${gameBase()}/${path}` : gameBase() },
  definition: { name: { en: name }, type: T[type] },
})

/* ---- The game itself (grouping on every statement) ---- */
export const GAME_ACTIVITY = a('', 'Last chance', 'game')

/* ---- Parent activities. Node ids map to the sheet's puzzle numbering,
   which follows gameData.js subtitles, not map position. ---- */
export const PARENTS = {
  intro:    a('intro', 'Intro', 'page'),
  pretest:  a('pre-test', 'Pre-test', 'assessment'),
  map:      a('map', 'Map', 'page'),
  posttest: a('post-test', 'Post-test', 'assessment'),
  // The challenges mode's panel (it has no map, intro or tests).
  challenges: a('challenges', 'Challenges', 'page'),
  'link-district':     a('rooms/puzzle-1', 'Puzzle 1', 'place'),
  'roulette-corridor':  a('rooms/corridor-1', 'Corridor 1', 'place'),
  'influencer-avenue':  a('rooms/puzzle-2', 'Puzzle 2', 'place'),
  'algorithm-room':     a('rooms/puzzle-3', 'Puzzle 3', 'place'),
  'ads-corridor':       a('rooms/corridor-2', 'Corridor 2', 'place'),
  'persuasion-room':    a('rooms/puzzle-4', 'Puzzle 4', 'place'),
}

/* Room as an object in its own right (started / completed), named like the map. */
const ROOM_NAMES = {
  'link-district': 'Puzzle 1 - Link District',
  'roulette-corridor': 'Corridor 1 - Roulette Corridor',
  'influencer-avenue': 'Puzzle 2 - Influencer Avenue',
  'algorithm-room': 'Puzzle 3 - Algorithm Control Room',
  'ads-corridor': 'Corridor 2 - Ads Corridor',
  'persuasion-room': 'Puzzle 4 - Persuasion Lab',
}

/* ---- Object catalogue, one entry per row-family in the xAPI sheet. ---- */
export const OBJ = {
  game: () => GAME_ACTIVITY,
  room: (nodeId) => ({
    id: PARENTS[nodeId]?.id || `${gameBase()}/rooms/${nodeId}`,
    definition: { name: { en: ROOM_NAMES[nodeId] || nodeId }, type: T.place },
  }),

  // Intro / setup
  language: () => a('objects/language', 'Language', 'choice'),
  character: () => a('objects/character', 'Character', 'choice'),
  playerProfile: () => a('objects/player-profile', 'Player profile', 'interaction'),
  portal: () => a('objects/portal', 'Physical Internet portal', 'page'),
  hudTour: (step) => a(`objects/hud-tour/${step}`, `HUD tour: ${step}`, 'interaction'),
  timer: () => a('objects/timer', 'Run timer', 'interaction'),

  // Tests
  pretest: () => a('objects/pre-test', 'Pre-test', 'choice'),
  posttest: () => a('objects/post-test', 'Post-test', 'choice'),
  posttestAssessment: () => a('objects/post-test', 'Post-test', 'assessment'),
  /* Question objects are named by what the item tests, in English, from
     game/testItems.js — the wording itself is localised and so cannot name an
     activity. The same item appears in both tests under its own test's path,
     so pre/post answers to one item line up. */
  pretestQ: (item) => a(`objects/pre-test/${item.slug}`, `Pre-test: ${item.name}`, 'question'),
  posttestQ: (item) => a(`objects/post-test/${item.slug}`, `Post-test: ${item.name}`, 'question'),
  phone: () => a('objects/phone', "Friend's phone", 'interaction'),

  // End-of-run feedback survey. One statement carries every answer, so the
  // object is the survey as a whole rather than one activity per question.
  survey: () => a('objects/survey', 'Feedback survey', 'survey'),

  // Map / shell
  map: () => a('objects/map', 'Map', 'interaction'),
  challenges: () => a('objects/challenges', 'Challenges panel', 'interaction'),
  returnScene: () => a('objects/return', 'Return to the Physical Internet', 'page'),
  finalPortal: () => a('objects/final-portal', 'Final decision portal', 'page'),

  // HUD
  bag: () => a('objects/bag', 'Bag', 'interaction'),
  bagTab: () => a('objects/bag/tab', 'Bag tab', 'interaction'),
  hints: () => a('objects/hints', 'Hints', 'interaction'),
  hint: (nodeId, n) => a(`objects/hints/${nodeId}/${n}`, `Hint ${n}: ${nodeId}`, 'tip'),
  nudge: () => a('objects/nudge', 'Stuck nudge', 'interaction'),
  sound: () => a('objects/sound', 'Sound', 'interaction'),
  fullscreen: () => a('objects/fullscreen', 'Fullscreen', 'interaction'),
  reward: (itemId) => a(`rewards/${REWARD[itemId]?.path || itemId}`, REWARD[itemId]?.name || itemId, 'reward'),

  // Puzzle 1 — Link District. Doors are keyed on the RED FLAG they
  // demonstrate, not the domain (localised builds use different brands) and
  // not the position (shuffled every round).
  door: (round, slug, name) => a(`objects/doors/crossroad${round}/${slug}`, name, 'choice'),
  crossroad: (n) => a(`objects/crossroad${n}`, `Crossroads ${n}`, 'solution'),
  crossroadReview: (n) => a(`objects/crossroad${n}/review`, `Crossroads ${n} review`, 'tip'),
  linksQuiz: () => a('objects/links-quiz', 'Links quiz', 'solution'),
  linkFlag: (id) => a(`objects/links-quiz/${id}`, `Red flag: ${id}`, 'choice'),

  // Corridor 1 — Roulette
  roulette: (n) => a(`objects/roulette${n}`, `Roulette ${n}`, 'asgame'),
  rouletteFeedback: (n) => a(`objects/roulette${n}/feedback`, `Roulette ${n} feedback`, 'tip'),
  rouletteCoupon: (n) => a(`objects/roulette${n}/coupon`, 'Shop coupon offer', 'interaction'),
  rouletteRetryBait: (n) => a(`objects/roulette${n}/retry-bait`, 'Retry bait', 'interaction'),

  // Puzzle 2 — Influencer Avenue
  /* Numbered, not named. The posts' ids are their own correct labels
     (paid / gifted / collab / nothing), so an id-based activity would put
     the puzzle's answer key in every statement — readable by anyone with
     access to the LRS, and emitted merely for opening a card. */
  post: (n) => a(`objects/posts/${n}`, `Post ${n}`, 'note'),
  postComment: (id, n) => a(`objects/posts/${id}/comments/${n}`, `Comment ${n} on post ${id}`, 'comment'),
  decoder: () => a('objects/decoder', 'Emoji decoder', 'interaction'),
  influencers: () => a('objects/influencers', 'Influencers', 'choice'),
  labels: () => a('objects/labels', 'Sponsorship labels', 'solution'),
  labelsRecap: () => a('objects/labels/recap', 'Sponsorship label recap', 'tip'),
  searchExplainer: () => a('objects/reverse-search/explainer', 'Reverse image search explainer', 'tip'),
  product: (id, name) => a(`objects/${id}`, name, 'image'),
  stamp: (value) => a(`objects/stamps/${value}`, `Stamp: ${value}`, 'choice'),
  verification: () => a('objects/verification', 'Product verification', 'solution'),

  // Puzzle 3 — Algorithm Control Room
  doorKeypad: () => a('objects/door-keypad', 'Control room door keypad', 'interaction'),
  productsDoor: () => a('objects/products-door', 'Products chamber door', 'interaction'),
  roomCode: () => a('objects/room-code', 'Code', 'solution'),
  privacyChoice: () => a('objects/privacy-choice', 'Privacy trade-off', 'choice'),
  equation: (rid, name) => a(`objects/equations/${rid}`, name, 'choice'),
  equationLesson: (rid, name) => a(`objects/equations/${rid}/lesson`, `${name} lesson`, 'tip'),
  /* By the friend's GENDER, never their name: the characters are renamed per
     language (Mila/Marko in Serbian), so a name here would make the activity
     mean something different in each one — and an activity's definition name
     has to mean the same thing everywhere. The two characters are one male and
     one female, so the friend's gender identifies which pairing was played. */
  algoProfile: (friendGender) => a('objects/profile',
    `Algorithmic profile of the ${friendGender === 'F' ? 'female' : 'male'} friend`, 'tip'),

  // Corridor 2 — Ads
  poster: (id, name) => a(`objects/posters/${id}`, name, 'image'),
  exitCode: () => a('objects/exit-code', 'Ads corridor exit code', 'solution'),

  // Puzzle 4 — Persuasion Lab
  frame: (id, label) => a(`objects/frames/${id}`, `Frame: ${label}`, 'choice'),
  computer: () => a('objects/computer', 'Lab computer', 'interaction'),
  password: () => a('objects/password', 'Terminal password', 'solution'),
}

/* Inventory ids (gameData ITEMS) → the reward paths and the stable English
   names used in the xAPI sheet. Deliberately NOT the i18n display names: an
   activity's definition name must not change with the player's language. */
const REWARD = {
  emojiCard: { path: 'emoji', name: 'Emoji decoding card' },
  dataReport: { path: 'report', name: 'Data report' },
  truthLight: { path: 'flashlight', name: 'Truth flashlight' },
}

/* ============================================================
   Actor
   ============================================================ */

/* The challenges mode keeps its own actor: a challenge opened in the same tab
   as an escape-room run must not report as that run's player. */
const ACTOR_KEY = IS_CHALLENGES ? 'er3.challenges.xapiActor' : 'er3.xapiActor'
let actor = null

/* Restore across a reload so a refreshed session keeps one identity. */
try {
  const raw = sessionStorage.getItem(ACTOR_KEY)
  if (raw) actor = JSON.parse(raw)
} catch { /* ignore unavailable or corrupt storage */ }

function persist() {
  try { sessionStorage.setItem(ACTOR_KEY, JSON.stringify(actor)) } catch { /* ignore */ }
}

/* Called once the welcome form is submitted (alias + age + character + language).
   Mirrors ECHO's initializeActor: an Agent with an account whose name is a
   per-run unique id, plus the age/lang extensions that every later statement
   carries in its context. Returns the actor so the very next track() can use
   it before any state has propagated. */
export function initActor({ alias, age, character, lang, mode }) {
  const name = String(alias || 'player').trim()
  actor = {
    objectType: 'Agent',
    name,
    account: {
      homePage: ENDGAME,
      name: `${name.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`,
    },
    extensions: {
      // The challenges mode asks for no age: left out rather than sent as null.
      ...(age === undefined ? {} : { [EXT.playerAge]: Number.parseInt(age, 10) }),
      [EXT.lang]: lang,
      [EXT.readingWaits]: READING_WAITS_ARM,
      ...(mode ? { [EXT.mode]: mode } : {}),
    },
    character,
  }
  persist()
  flushPending()
  return actor
}

/* Statements fired before the welcome form is submitted (picking a language or
   a character) have no actor yet. Rather than drop them, hold them — with the
   timestamp of the moment they happened — and send them once the actor exists.
   Capped so a misconfigured run can't grow this without bound. */
const pending = []
const PENDING_MAX = 50
function flushPending() {
  const queued = pending.splice(0, pending.length)
  queued.forEach(({ verbKey, object, opts }) => track(verbKey, object, opts))
}

/* The player can switch language from the welcome screen after submitting, and
   debug can switch character; keep the actor's extensions truthful. */
export function setActorLang(lang) {
  if (!actor || !lang) return
  actor.extensions[EXT.lang] = lang
  persist()
}

export function getActor() { return actor }
export function isConfigured() { return configured() }

/* ============================================================
   Sending
   ============================================================ */

/* Lifecycle verbs can fire twice in a few ms (pagehide + beforeunload);
   collapse those. Keyed per verb, as in ECHO. */
const DEDUP_WINDOW_MS = { terminated: 5000, launched: 2000 }
function deduped(verbKey) {
  const windowMs = DEDUP_WINDOW_MS[verbKey]
  if (!windowMs) return false
  const key = `er3.xapiDedup.${verbKey}`
  try {
    const last = Number(sessionStorage.getItem(key))
    const now = Date.now()
    if (Number.isFinite(last) && now - last < windowMs) return true
    sessionStorage.setItem(key, String(now))
  } catch { /* ignore */ }
  return false
}

/* Fire a statement. Never throws, never blocks, never awaited by callers.

   track(verbKey, object, {
     node,        // node id or 'intro'|'pretest'|'map'|'posttest' → parent activity
     response, success, scaled, completion, duration,   // result fields
     ext,         // extra context extensions ({ [EXT.redFlags]: 'suffix' })
     resultExt,   // extra result extensions
     actor,       // override, for the call right after initActor()
     keepalive,   // true for page-exit statements
   })
*/
export function track(verbKey, object, opts = {}) {
  const verb = VERBS[verbKey]
  const who = opts.actor || actor

  if (!configured()) {
    warnUnconfigured()
    return null
  }
  if (!verb) {
    if (LOG) console.warn('[xAPI] Unknown verb:', verbKey)
    return null
  }
  if (!who) {
    // Before the welcome form there is no actor yet. Hold the statement with
    // the time it actually happened; initActor() flushes the queue.
    if (pending.length < PENDING_MAX) {
      pending.push({ verbKey, object, opts: { ...opts, ts: opts.ts || new Date().toISOString() } })
    }
    return null
  }
  if (deduped(verbKey)) return null

  const statement = {
    actor: { objectType: who.objectType, name: who.name, account: who.account },
    verb,
    object: { objectType: 'Activity', ...object },
    timestamp: opts.ts || new Date().toISOString(),
  }

  /* result — only the fields actually provided. */
  const result = {}
  if (opts.response !== undefined) result.response = String(opts.response)
  if (opts.success !== undefined) result.success = !!opts.success
  if (opts.completion !== undefined) result.completion = !!opts.completion
  if (opts.scaled !== undefined) result.score = { scaled: opts.scaled }
  if (opts.duration !== undefined) result.duration = opts.duration
  if (opts.resultExt) result.extensions = opts.resultExt
  if (Object.keys(result).length) statement.result = result

  /* context — parent + grouping, then the actor's age/lang on every
     statement (this is what carries the login data forward), then extras. */
  const parent = PARENTS[opts.node]
  statement.context = {
    contextActivities: {
      ...(parent ? { parent: [parent] } : {}),
      grouping: [GAME_ACTIVITY],
    },
    extensions: { ...who.extensions, ...(opts.ext || {}) },
  }
  // `character` is bookkeeping for this module, not an xAPI extension.
  delete statement.context.extensions.character

  if (LOG) console.log('[xAPI]', verbKey, object?.id, result)

  return fetch(`${xapiEndpoint()}/statements`, {
    method: 'POST',
    keepalive: !!opts.keepalive,
    headers: {
      'Content-Type': 'application/json',
      Authorization: authHeader(),
      'X-Experience-API-Version': '1.0.3',
    },
    body: JSON.stringify(statement),
  })
    .then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
      return r.json()
    })
    .catch((error) => {
      if (LOG) console.error('[xAPI] Failed:', verbKey, error.message)
      return null
    })
}

/* ---- Duration helper: ms → ISO-8601, as ECHO's trackChallengeCompleted. ---- */
export function isoDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return m > 0 ? `PT${m}M${s}S` : `PT${s}S`
}

/* ---- Room timing: `completed` carries how long the room took. ---- */
const roomStartedAt = {}
export function markRoomStart(nodeId) { roomStartedAt[nodeId] = Date.now() }
export function roomDuration(nodeId) {
  const at = roomStartedAt[nodeId]
  if (!at) return {}
  delete roomStartedAt[nodeId]
  const ms = Date.now() - at
  return { duration: isoDuration(ms), resultExt: { [EXT.durationMs]: ms } }
}

/* ---- One-shot guard, so re-renders and double clicks can't double-send. ---- */
const fired = new Set()
export function once(key, fn) {
  if (fired.has(key)) return null
  fired.add(key)
  return fn()
}
export function resetOnce() { fired.clear() }
