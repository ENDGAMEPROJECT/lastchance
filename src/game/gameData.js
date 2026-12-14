/* ============================================================
   GAME DATA — the node graph, narrative, and all puzzle content.
   Rooms import the slices they need from here so content stays
   editable in one place.
   ============================================================ */

import { settings } from './settings.js'

/* Same value as the countdown, so the story text always matches the timer. */
export const GAME_MINUTES = settings.timerMinutes

export const NARRATIVE = {
  friend: 'Max',
  player: 'Mia',
  product: 'the "NovaPad X" tablet',
  hook:
    'Your friend Max just found a viral deal on the NovaPad X — 90% off, "today only". ' +
    'It looks incredible… which is exactly why you think it is a scam.',
  mission:
    'You have ' + GAME_MINUTES + ' minutes — the time before the offer expires — to travel through the Physical Internet, ' +
    'gather evidence about how ads and scams work, and convince Max not to buy. If the timer hits zero, Max buys it.',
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

/* Emoji → letter key, full A–Z: the Influencer Avenue sticky-notes spell the
   label in the player's language (rooms.influencer.labels.*), accents folded. */
export const EMOJI_KEY = {
  '🤑': 'A', '🎁': 'B', '🤝': 'C', '⭐': 'D', '💰': 'E', '🔥': 'F',
  '🔋': 'G', '💡': 'H', '😎': 'I', '🎮': 'J', '🎯': 'K', '👥': 'L',
  '✉️': 'M', '📈': 'N', '✨': 'O', '🚀': 'P', '💬': 'Q', '🔍': 'R',
  '💊': 'S', '⚡': 'T', '🏋️': 'U', '🎬': 'V', '🌐': 'W', '📦': 'X',
  '🏆': 'Y', '❤️': 'Z',
}

/* Convenience: encode a word back to its emoji string using EMOJI_KEY. */
export function encodeWord(word) {
  const inv = Object.fromEntries(Object.entries(EMOJI_KEY).map(([e, l]) => [l, e]))
  return word.toUpperCase().split('').map((l) => inv[l] || '·')
}

export const CODES = {
  algorithmRoom: '274181', // shown on the Data Report, entered in Puzzle 3
  adsCorridor: 'SAVE', // revealed under the ad poster
  persuasion: 'FOOLED', // formed from revealed letters in Puzzle 4
  final: '072025',
}
