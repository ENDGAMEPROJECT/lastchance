import { CODES, gameMinutes } from '../game/gameData.js'
import { ADS_POSTERS } from '../game/adsData.js'

function lookup(dict, path) {
  return path.split('.').reduce((acc, part) => (acc == null ? acc : acc[part]), dict)
}

function pick(dict, fallback, path) {
  const value = lookup(dict, path)
  return value !== undefined ? value : lookup(fallback, path)
}

/* Room-wide interpolation variables derived from active settings, codes and
   the current language's dictionary (falling back to the default language).
   Read lazily whenever translations are prepared because an external content
   bundle loads after modules are evaluated. */
export function roomVars(dict, fallback = dict) {
  const doorCode = String(CODES.algorithmRoom ?? '')
  const adsPosters = dict?.rooms?.ads?.posters
  const fallbackAdsPosters = fallback?.rooms?.ads?.posters
  const persuasionPosters = dict?.rooms?.persuasion?.posters || []
  const fallbackPersuasionPosters = fallback?.rooms?.persuasion?.posters || []
  const persuasionCount = Math.max(persuasionPosters.length, fallbackPersuasionPosters.length)

  const vars = {
    minutes: gameMinutes(),
    product: pick(dict, fallback, 'story.product.name') ?? '',
    price_now: pick(dict, fallback, 'story.product.nowPrice') ?? '',
    price_old: pick(dict, fallback, 'story.product.wasPrice') ?? '',
    door_code: doorCode,
    ads_code: ADS_POSTERS.map(
      (p) => adsPosters?.[p.textIndex]?.letter ?? fallbackAdsPosters?.[p.textIndex]?.letter ?? '',
    ).join(''),
    persuasion_code: Array.from(
      { length: persuasionCount },
      (_, i) => persuasionPosters[i]?.letter ?? fallbackPersuasionPosters[i]?.letter ?? '',
    ).join(''),
    label_paid: pick(dict, fallback, 'rooms.influencer.labels.paid') ?? '',
    label_gifted: pick(dict, fallback, 'rooms.influencer.labels.gifted') ?? '',
    label_collab: pick(dict, fallback, 'rooms.influencer.labels.collab') ?? '',
  }

  for (let i = 0; i < 6; i++) {
    vars[`door_digit_${i + 1}`] = doorCode[i] ?? ''
  }

  return vars
}
