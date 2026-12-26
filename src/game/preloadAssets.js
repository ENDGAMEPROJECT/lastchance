import { bgUrl, assetUrl } from './assets.js'
import { getNarrative, sceneFiles } from './characters.js'
import { CHALLENGE_ART } from './gameData.js'

// Keep only the current screen and its next destination warm. The catalogue is
// also exported for asset checks; it is never downloaded as one big batch.

/* Built on first use and then kept. These lists resolve asset URLs, and the
   base they resolve against is only settled once a content bundle has been
   read (assets.js mediaBase()) — which happens before the first render but
   after this module is evaluated. A list built at import time would therefore
   preload from the wrong origin: every warm-up a 404, and the room then
   loading its pictures cold. */
const once = (build) => { let value; return () => (value ??= build()) }

const mapImages = once(() => [
  'map/map-bg.png', 'map/lock-closed.png', 'map/stand.png',
  ...['start', 'link', 'roulette', 'influencer', 'algorithm', 'ads', 'persuasion', 'final']
    .map((name) => `map/${name}.png`),
].map(bgUrl))

const roomCatalogue = once(() => ({
  'link-district': [
    'link.gif', 'link_transition.gif', 'objects/emoji-decoding-card.png',
    ...['lights', 'luna', 'shoes'].flatMap((product) => [1, 2, 3].map((i) =>
      `link-district/ad-${product}-${i}.${product === 'shoes' && i === 2 ? 'jpeg' : 'png'}`)),
  ].map(bgUrl),
  'roulette-corridor': [bgUrl('roulette.png')],
  'influencer-avenue': [
    bgUrl('influencer.png'), bgUrl('bg-reverse-search-door.png'), bgUrl('bg-reverse-search.webp'), bgUrl('objects/emoji-decoding-card.png'),
    assetUrl('icons/price-tag.svg'),
    ...['cupcakes', 'cupcakes1', 'cupcakes2', 'cupcakes3', 'mug', 'novapad', 'novapad1', 'novapad2', 'jacket', 'compare-prices', 'bunny-1', 'bunny-2']
      .map((name) => assetUrl(`products/${name}.png`)),
    /* The reverse-image-search results and the scripted explainer demo
       reveal a dozen listing photos at once (RESULT_THUMBS and DEMO_MATCHES
       in InfluencerAvenue). Loading those on reveal is the one place in the
       room where the stutter is unmissable, so they come in with the room. */
    ...['mug1', 'mug2', 'mug3', 'mug4', 'novapad4', 'logo-joogle',
      'speaker', 'speaker2', 'speaker3', 'speaker4', 'speaker5',
      'shoes', 'shoes1', 'shoes2', 'shoes3', 'shoes4', 'shoes5']
      .map((name) => assetUrl(`products/${name}.png`)),
    assetUrl('products/novapad-bg.jpg'),
  ],
  'algorithm-room': [
    'algorithm-door.jpg', 'algorithm-keypad.jpg', 'algorithm.png',
    'objects/flashlight.png',
    ...[1, 2, 3, 4].map((i) => `algorithm-room/r${i}.png`),
  ].map(bgUrl),
  'ads-corridor': [
    bgUrl('ads.png'), bgUrl('objects/flashlight.png'),
    ...['1-get-offer', '2-get-gift', '3-get-rich', '4-get-protection']
      .flatMap((name) => [name, `${name}-truth`])
      .map((name) => assetUrl(`ads-corridor/${name}.png`)),
  ],
  'persuasion-room': [
    ...['persuasion.png', 'computer.png', 'persuasion_animation.gif', 'persuasion_end.png'].map(bgUrl),
    ...['emotional', 'exagg', 'fomo', 'influencer', 'social', 'urgency']
      .map((name) => assetUrl(`persuasion-lab/${name}.png`)),
  ],
}))

const conversationImages = (narrative) => [
  ...sceneFiles(narrative.schoolScene), 'phone-with-ad.png',
].map(bgUrl)

const arrivalImages = (narrative) => [
  'initial-ph-internet.png', ...sceneFiles(narrative.internetScene),
].map(bgUrl)

function roomImages(nodeId, narrative, locale) {
  const images = roomCatalogue()[nodeId] || []
  if (nodeId === 'influencer-avenue') {
    /* Mirrors influencerImageUrl in InfluencerAvenue: Finnish uses the
       English art, and only paid/gifted are .jpg in English. Spelling the
       filenames out rather than rebuilding the rule — the rule was wrong
       here for 'nothing', which is .png in English like collab. */
    const language = ['es', 'sr'].includes(locale) ? locale : 'en'
    const LABEL_ART = {
      paid: { en: 'paid_en.jpg', es: 'paid_es.png', sr: 'paid_sr.png' },
      collab: { en: 'collab_en.png', es: 'collab_es.png', sr: 'collab_sr.png' },
      gifted: { en: 'gifted_en.jpg', es: 'gifted_es.png', sr: 'gifted_sr.png' },
      nothing: { en: 'nothing_en.png', es: 'nothing_es.png', sr: 'nothing_sr.png' },
    }
    return [...images, bgUrl(narrative.reportImage),
      ...Object.values(LABEL_ART).map((byLang) => bgUrl(`influencers/${byLang[language]}`)),
      ...['paid', 'collab', 'gifted'].map((label) => bgUrl(`influencers/feedback/${label}.png`))]
  }
  if (nodeId === 'algorithm-room') {
    return [...images, bgUrl(narrative.reportImage), bgUrl(narrative.friendProfileImage)]
  }
  return images
}

const endingImages = (narrative) => ['won', 'lost'].map((end) => assetUrl(`ending/${narrative.character}-${end}.png`))

/* Funder and project credits in the corner of the welcome screen
   (LandingCredits). The EU logo is per language, and the language can be
   switched on that very screen, so all four come in rather than only the
   current one — they are small, and swapping language should not make the
   logo blink. */
const creditImages = once(() => [
  assetUrl('logos/endgame.png'),
  ...['en', 'es', 'fi', 'sr'].map((locale) => assetUrl(`logos/eu-cofunded-${locale}.png`)),
])

/* The challenges mode's panel (ChallengesHub): the city backdrop, each
   card's room + station art, and the credits in its footer. */
const challengesImages = once(() => [
  bgUrl('map/map-bg.png'),
  ...Object.values(CHALLENGE_ART).flatMap(({ cover, badge }) => [bgUrl(cover), bgUrl(badge)]),
  ...creditImages(),
])

// Debug jumps, character changes and locale changes use the same resource
// selection as a normal playthrough.
export function getAssetPreloadPlan({ screen, character = 'mia', locale = 'en', nodeId, nextNodeId }) {
  const narrative = getNarrative(character)
  const conversation = conversationImages(narrative)
  const arrival = arrivalImages(narrative)
  const nextRoom = roomImages(nextNodeId, narrative, locale)
  switch (screen) {
    case 'welcome':
      return { current: [bgUrl('welcome.gif'), bgUrl('algorithm-room/mia-figure-nobg.png'), bgUrl('algorithm-room/max-figure-nobg.png'), ...creditImages()], next: conversation }
    case 'pretest':
      return { current: conversation, next: [...arrival, ...mapImages()], video: PORTAL_VIDEO }
    case 'enter':
      return { current: arrival, next: [...mapImages(), ...nextRoom], video: PORTAL_VIDEO }
    case 'map':
      return { current: mapImages(), next: nextRoom }
    case 'room':
    case 'review':
      return {
        current: roomImages(nodeId, narrative, locale),
        next: nextNodeId ? nextRoom : arrival,
        video: nextNodeId ? undefined : PORTAL_VIDEO,
      }
    case 'return':
      return { current: arrival, next: [...conversation, bgUrl('conversation.png')], video: PORTAL_VIDEO }
    case 'posttest':
      return { current: [...conversation, bgUrl('conversation.png')], next: endingImages(narrative) }
    case 'win':
    case 'lose':
      return { current: endingImages(narrative), next: [] }
    // Challenges mode: the panel, or one challenge with the panel next
    // (any challenge can follow, so none is warmed in advance).
    case 'challenges':
      return { current: challengesImages(), next: [] }
    case 'challenge':
      return { current: roomImages(nodeId, narrative, locale), next: challengesImages() }
    default:
      return { current: [], next: [] }
  }
}

/* Every image the game can ask for, for `npm run check:assets`. A function so
   it is not built at import time, which would resolve — and cache — every URL
   above against the wrong base. */
export const gameImages = () => [...new Set([
  bgUrl('welcome.gif'), bgUrl('conversation.png'), ...mapImages(), ...creditImages(), ...challengesImages(),
  ...['mia', 'max'].flatMap((character) => {
    const narrative = getNarrative(character)
    return [
      ...conversationImages(narrative), ...arrivalImages(narrative), ...endingImages(narrative),
      ...Object.keys(roomCatalogue()).flatMap((id) =>
        ['en', 'es', 'sr'].flatMap((locale) => roomImages(id, narrative, locale))),
    ]
  }),
])]

/* The portal tunnel video (PortalTunnel), named without its extension: a
   WebM (VP9, much lighter at the same quality) plus an H.264 MP4 for browsers
   without WebM. Both are re-encoded from abduction-scene-1.mp4 with the index
   at the start and a keyframe every half second. */
export const PORTAL_VIDEO = 'transitions-videos/abduction-scene'

// Reuse the same <video> and buffer on the portal screens; never fetch it separately.
const videoCache = new Map()
export function getPreloadedVideo(path) {
  if (!videoCache.has(path)) {
    const video = document.createElement('video')
    /* Muted + inline as real attributes, not only properties: some browsers
       (Safari/iOS) read the attributes when deciding whether a video may
       autoplay, and a refused play() leaves just the first frame on screen. */
    video.muted = true
    video.defaultMuted = true
    video.setAttribute('muted', '')
    video.playsInline = true
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')
    video.preload = 'auto'
    for (const [ext, type] of [['webm', 'video/webm; codecs="vp9"'], ['mp4', 'video/mp4']]) {
      const source = document.createElement('source')
      source.src = assetUrl(`${path}.${ext}`)
      source.type = type
      video.appendChild(source)
    }
    video.load()
    videoCache.set(path, video)
  }
  return videoCache.get(path)
}

const MAX_CONCURRENT = 3
const LOAD_TIMEOUT_MS = 15000
const loaded = new Set()
const inFlight = new Map()
let queue = []
let currentKeys = new Set()

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image()
    const finish = (success) => {
      window.clearTimeout(timeout)
      img.onload = null
      img.onerror = null
      resolve(success)
    }
    // A stalled/missing resource must never hold up the rest of the queue.
    const timeout = window.setTimeout(() => finish(false), LOAD_TIMEOUT_MS)
    img.onload = () => finish(true)
    img.onerror = () => finish(false)
    img.src = src
  })
}

function loadVideo(path) {
  return new Promise((resolve) => {
    const video = getPreloadedVideo(path)
    if (video.readyState >= 4) return resolve(true)
    const finish = (success) => {
      window.clearTimeout(timeout)
      video.removeEventListener('canplaythrough', onReady)
      video.removeEventListener('error', onError)
      resolve(success)
    }
    const onReady = () => finish(true)
    const onError = () => finish(false)
    const timeout = window.setTimeout(() => finish(false), LOAD_TIMEOUT_MS)
    video.addEventListener('canplaythrough', onReady)
    video.addEventListener('error', onError)
    if (video.error) finish(false)
  })
}

function pumpQueue() {
  while (inFlight.size < MAX_CONCURRENT && queue.length) {
    // Finish this screen's requests before spending bandwidth on the next one.
    const index = queue.findIndex((job) => currentKeys.has(job.key))
    if (index === -1 && [...inFlight.keys()].some((key) => currentKeys.has(key))) return
    const [job] = queue.splice(index === -1 ? 0 : index, 1)
    const promise = job.video ? loadVideo(job.video) : loadImage(job.key)
    inFlight.set(job.key, promise)
    promise.then((success) => {
      if (success) loaded.add(job.key)
    }).finally(() => {
      inFlight.delete(job.key)
      pumpQueue()
    })
  }
}

export function preloadGameAssets(stage) {
  const { current, next, video } = getAssetPreloadPlan(stage)
  currentKeys = new Set(current)
  const jobs = [
    ...current.map((key) => ({ key })),
    ...(video ? [{ key: assetUrl(video), video }] : []),
    ...next.map((key) => ({ key })),
  ]
  // Rebuild pending work on navigation. In-progress requests can finish and be
  // reused, but outdated rooms/languages/characters do not keep draining data.
  const seen = new Set()
  queue = jobs.filter(({ key }) => {
    if (seen.has(key) || loaded.has(key) || inFlight.has(key)) return false
    seen.add(key)
    return true
  })
  pumpQueue()
}
