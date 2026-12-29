/* ============================================================
   GAME DATA — the node graph, narrative, and all puzzle content.
   Rooms import the slices they need from here so content stays
   editable in one place.
   ============================================================ */

import { settings } from './settings.js'
import { externalCodes, roomSetting } from '../content/external.js'

/* Same value as the countdown, so the story text always matches the timer.
   A function because a content bundle can change the countdown and it arrives
   after this module is evaluated — see settings.timerMinutes. */
export const gameMinutes = () => settings.timerMinutes

export const NARRATIVE = {
  friend: 'Max',
  player: 'Mia',
  product: '"NovaPad X" tablet',
  hook:
    'Your friend Max just found a viral deal on the NovaPad X — 90% off, "today only". ' +
    'It looks incredible… which is exactly why you think it is a scam.',
  /* A getter for the same reason as gameMinutes(): the countdown is not known
     when this object is built. */
  get mission() {
    return 'You have ' + gameMinutes() + ' minutes — the time before the offer expires — to travel through the Physical Internet, ' +
      'gather evidence about how ads and scams work, and convince Max not to buy. If the timer hits zero, Max buys it.'
  },
}

/* Node graph. Order = travel order along the map path.
   type: 'puzzle' | 'corridor' | 'final'
   component: key resolved in App.jsx ROOMS map. */
export const NODES = [
  {
    id: 'link-district',
    index: 1,
    kind: 'puzzle',
    title: 'Link District',
    subtitle: 'Puzzle 1 · Fraudulent Links',
    blurb: 'A router-block of doors. Only one URL is the real store — block the fakes.',
    component: 'LinkDistrict',
    accent: 'cyan',
  },
  {
    id: 'roulette-corridor',
    index: 2,
    kind: 'corridor',
    title: 'Roulette Corridor',
    subtitle: 'Corridor · Gamified Bait',
    blurb: 'Prize wheels that always win. Prove they are rigged to pass.',
    component: 'RouletteCorridor',
    accent: 'magenta',
  },
  {
    id: 'influencer-avenue',
    index: 3,
    kind: 'puzzle',
    title: 'Influencer Avenue',
    subtitle: 'Puzzle 2 · Labels & Fakes',
    blurb: 'Decode the sponsorship labels, then check which products are actually real.',
    component: 'InfluencerAvenue',
    accent: 'purple',
  },
  {
    id: 'algorithm-room',
    index: 4,
    kind: 'puzzle',
    title: 'Algorithm Control Room',
    subtitle: 'Puzzle 3 · Personalization',
    blurb: 'Feed the targeting equations to see how the algorithm profiles a person.',
    component: 'AlgorithmRoom',
    accent: 'cyan',
  },
  {
    id: 'ads-corridor',
    index: 5,
    kind: 'corridor',
    title: 'Ads Corridor',
    subtitle: 'Corridor · The Truth Behind',
    blurb: 'Shine the Truth Light on the posters to read what the ad really says.',
    component: 'AdsCorridor',
    accent: 'amber',
  },
  {
    id: 'persuasion-room',
    index: 6,
    kind: 'puzzle',
    title: 'Persuasion Lab',
    subtitle: 'Puzzle 4 · Persuasion Techniques',
    blurb: 'Frame each ad with the trick it uses. Reveal the letters, form the password.',
    component: 'PersuasionRoom',
    accent: 'magenta',
  },
  // The finale is now the post-test conversation (see FinalDecision),
  // reached when the last district is cleared or the countdown ends.
]

/* Challenges mode (the puzzles played on their own, see challengeRoutes.js):
   the art on each challenge's card in the panel, as bgUrl names. The cover
   is the room's own background; the badge is its station art from the map. */
export const CHALLENGE_ART = {
  'link-district': { cover: 'link.png', badge: 'map/link.png' },
  'roulette-corridor': { cover: 'roulette.png', badge: 'map/roulette.png' },
  'influencer-avenue': { cover: 'influencer.png', badge: 'map/influencer.png' },
  'algorithm-room': { cover: 'algorithm.png', badge: 'map/algorithm.png' },
  'ads-corridor': { cover: 'ads.png', badge: 'map/ads.png' },
  'persuasion-room': { cover: 'persuasion.png', badge: 'map/persuasion.png' },
}

/* Reward / inventory items (added as puzzles are solved). */
/* ---- Which districts this room actually has ----

   A room may be shorter than the whole route: a content bundle can name the
   districts it keeps (room.json `puzzles`), for a lesson that has no time for
   six. Anything unrecognised is ignored and the full route is played, because a
   typo in a room file must not silently cut a district.

   Always in catalogue order, never in the order they were listed: the order
   above is the journey the map draws and the story assumes.

   A function, not a constant: the bundle lands before the first render but
   after this module is evaluated (see gameMinutes). Everything that walks the
   route — the map, the progression, the hints, the challenges panel — reads it
   from the game context, which calls this once per render. */
export function nodes() {
  const chosen = roomSetting('puzzles', null)
  if (!Array.isArray(chosen) || !chosen.length) return NODES
  const wanted = new Set(chosen)
  const kept = NODES.filter((node) => wanted.has(node.id))
  return kept.length ? kept : NODES
}

/* Each of these districts hands over a tool that a later one needs: the Emoji
   Decoding Card reads Influencer Avenue's sticky notes, the Data Report's
   digits open the Algorithm Control Room, and the Truth Flashlight reveals the
   fine print behind the Ads Corridor's posters. A room that leaves a district
   out therefore has to start with its tool already in the bag — otherwise the
   districts that follow it cannot be solved at all. */
export const TOOL_FROM_NODE = {
  emojiCard: 'link-district',
  dataReport: 'influencer-avenue',
  truthLight: 'algorithm-room',
}

/* The tools a run begins with: none in the whole route, one per district the
   room leaves out. */
export function startingItems() {
  const present = new Set(nodes().map((node) => node.id))
  return Object.entries(TOOL_FROM_NODE)
    .filter(([, nodeId]) => !present.has(nodeId))
    .map(([itemId]) => ITEMS[itemId])
    .filter(Boolean)
}

export const ITEMS = {
  emojiCard: {
    id: 'emojiCard',
    image: 'objects/emoji-decoding-card.png',
    name: 'Emoji Decoding Card',
    icon: '🔑',
    desc: 'A key that maps emojis to letters. Use it to read the sponsorship sticky-notes in Influencer Avenue.',
  },
  // The report is about the FRIEND, so it depends on who the player is: the
  // shown name/desc come from i18n (items.dataReport, with {friend}) and the
  // image from getNarrative().reportImage (objects/max-report.png or
  // objects/mia-report.png). No fixed image here on purpose.
  dataReport: {
    id: 'dataReport',
    name: 'Data Report on {friend}',
    icon: '📄',
    desc: 'A dossier of the data brokers hold on {friend}. The highlighted digits open the Algorithm Control Room.',
  },
  truthLight: {
    id: 'truthLight',
    image: 'objects/flashlight.png',
    name: 'Truth Flashlight',
    icon: '🔦',
    desc: 'Reveals the fine print hidden behind the glossy posters in the Ads Corridor.',
  },
}

/* Emoji → letter keys for the Influencer Avenue sticky-notes, one keypad per
   alphabet: the notes spell the post's label in the player's language
   (rooms.influencer.labels.*). Every keypad uses the same emoji for the
   letters they share; the extra letters take emojis that are already in the
   self-hosted emoji font subset (game/emojiFont.js UNICODE_RANGE), so they are
   drawn the same in every browser.

   Serbian Latin has three digraphs that are single letters (DŽ, LJ, NJ). Each
   is stored as its one-code-point Unicode form (Ǆ, Ǉ, Ǌ) so a word is still one
   character per key; keyLabel() turns them back into two letters for display. */
const LATIN_KEYS = [
  ['🤑', 'A'], ['🎁', 'B'], ['🤝', 'C'], ['⭐', 'D'], ['💰', 'E'], ['🔥', 'F'],
  ['🔋', 'G'], ['💡', 'H'], ['😎', 'I'], ['🎮', 'J'], ['🎯', 'K'], ['👥', 'L'],
  ['✉️', 'M'], ['📈', 'N'], ['✨', 'O'], ['🚀', 'P'], ['💬', 'Q'], ['🔍', 'R'],
  ['💊', 'S'], ['⚡', 'T'], ['🏋️', 'U'], ['🎬', 'V'], ['🌐', 'W'], ['📦', 'X'],
  ['🏆', 'Y'], ['❤️', 'Z'],
]
const latin = Object.fromEntries(LATIN_KEYS.map(([e, l]) => [l, e]))
const key = (letter) => [latin[letter], letter]

export const KEYPADS = {
  latin: LATIN_KEYS,
  // Finnish: A–Z with Ä and Å beside A, and Ö beside O.
  fi: LATIN_KEYS.flatMap((k) => k[1] === 'A' ? [k, ['🎉', 'Ä'], ['🔑', 'Å']]
    : k[1] === 'O' ? [k, ['🧁', 'Ö']] : [k]),
  // Spanish: A–Z with Ñ after N.
  es: LATIN_KEYS.flatMap((k) => k[1] === 'N' ? [k, ['🎒', 'Ñ']] : [k]),
  // Serbian Latin (Gaj's alphabet, in its own order): no Q, W, X, Y.
  sr: [
    key('A'), key('B'), key('C'), ['📢', 'Č'], ['🔗', 'Ć'], key('D'), ['🎥', 'Ǆ'],
    ['🐶', 'Đ'], key('E'), key('F'), key('G'), key('H'), key('I'), key('J'),
    key('K'), key('L'), ['💜', 'Ǉ'], key('M'), key('N'), ['📱', 'Ǌ'], key('O'),
    key('P'), key('R'), key('S'), ['🧠', 'Š'], key('T'), key('U'), key('V'),
    key('Z'), ['🐞', 'Ž'],
  ],
}

/* The keypad for a locale; languages without their own use the A–Z one. */
export const keypadFor = (locale) => KEYPADS[locale] || KEYPADS.latin

/* The digraph letters, as stored (one code point) and as shown. */
const DIGRAPHS = { 'Ǆ': 'DŽ', 'Ǉ': 'LJ', 'Ǌ': 'NJ' }
export const keyLabel = (letter) => DIGRAPHS[letter] || letter

/* Letters a keypad lacks and that Unicode will NOT decompose. NFD turns Ć
   into C + a combining mark, so stripping marks folds accented letters down to
   A–Z on its own. Letters built from a STROKE instead of a mark have no
   canonical decomposition, so they survive NFD and would then be dropped
   silently. Mapped by hand instead (only used when the keypad lacks them). */
const STROKE_LETTERS = {
  'Đ': 'D', 'Ð': 'D', 'Ł': 'L', 'Ø': 'O', 'Æ': 'AE', 'Œ': 'OE', 'Þ': 'TH', 'ẞ': 'SS', 'ß': 'SS',
  'Ǆ': 'DŽ', 'Ǉ': 'LJ', 'Ǌ': 'NJ',
}

/* A localised label as a keypad can spell it. Letters the keypad has are kept
   as they are (Ä on the Finnish one, Ć and the digraphs on the Serbian one);
   anything else has its accents folded away (COLABORACIÓN → COLABORACION) and
   spaces and punctuation go. Checked per language by `npm run check:i18n`: a
   label that folds to nothing (a Cyrillic one would) leaves a stage with no
   solution. */
export function toKeypadWord(label, keypad = KEYPADS.latin) {
  const letters = new Set(keypad.map(([, l]) => l))
  let text = String(label).normalize('NFC').toUpperCase()
  for (const [one, pair] of Object.entries(DIGRAPHS)) {
    if (letters.has(one)) text = text.split(pair).join(one)
  }
  let out = ''
  for (const ch of text) {
    if (letters.has(ch)) { out += ch; continue }
    out += (STROKE_LETTERS[ch] ?? ch).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z]/g, '')
  }
  return out
}

/* Encode a keypad word back to its emojis. */
export function encodeWord(word, keypad = KEYPADS.latin) {
  const inv = Object.fromEntries(keypad.map(([e, l]) => [l, e]))
  return [...word].map((l) => inv[l] || '·')
}

/* The codes players type. Getters so a content bundle (content/codes.json)
   can replace them: it loads before the first render but after this module is
   evaluated, and `CODES.adsCorridor` reads at the moment the player submits.

   Two of these are NOT the same in every language — each locale circles its
   own letters, so the Ads Corridor wall spells SAVE / CEBO / ANSA / TRIK and
   the Persuasion Lab frames spell their own word. Those live in the room text
   (rooms.ads.posters, rooms.persuasion.posters); the value here is the
   English one, used where a room has no per-language spelling. */
const BUILT_IN_CODES = {
  algorithmRoom: '274181', // shown on the Data Report, entered in Puzzle 3
  adsCorridor: 'SAVE', // revealed under the ad poster
  persuasion: 'FOOLED', // formed from revealed letters in Puzzle 4
  /* There is no fourth code. The Final Decision is a conversation, not a
     lock: nothing in the game reads a "final" code, and no Escapp puzzle
     grades one. It was offered in the editor for a year, and a teacher who
     changed it changed nothing. */
}

export const CODES = {}
for (const id of Object.keys(BUILT_IN_CODES)) {
  Object.defineProperty(CODES, id, {
    enumerable: true,
    get: () => externalCodes()?.[id] || BUILT_IN_CODES[id],
  })
}
