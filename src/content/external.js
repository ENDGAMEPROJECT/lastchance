/* ============================================================
   EXTERNAL CONTENT — an optional content bundle beside the build.

   The game normally runs on the content compiled into it. If a `content/`
   folder is served next to index.html, the data in it is used instead, so the
   same build can run somebody else's room without being rebuilt.

   OPT-IN BY PRESENCE. Nothing changes unless content/room.json is there: the
   published site has no such folder, so it behaves exactly as before. A bundle
   that is missing, partial or malformed is ignored and the game falls back to
   what it was built with rather than failing to start.

   What a bundle can carry is what a teacher can actually change:
     locales/<lang>.json  the whole dictionary — every display string, the
                          hints, and the pre/post-test questions with the
                          `correct` flag that decides the answer
     codes.json           the four codes players type on the keypads
     test-items.json      the analytics names for those questions, and the
                          answer key mirrored for the LRS
     room.json            the countdown, the languages, the xAPI activity base
     credits.json         provenance for the images

   Everything else under src/game — keypad layouts, the node graph, roulette
   geometry, character art boxes — is engine structure, not content.

   Read before React renders (see main.jsx), so nothing has to re-render when
   it arrives; the trade is that everything reading a setting must read it
   LAZILY, through the helpers here, and never copy it into a module constant.
   ============================================================ */

const BASE = import.meta.env?.BASE_URL || '/'
const url = (rel) => `${BASE}content/${rel}`

/** null until init runs; false when there is no bundle. */
let bundle = null

const getJSON = async (rel) => {
  try {
    const res = await fetch(url(rel), { cache: 'no-cache' })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

/** A localised value: {en: "…", es: "…"} or a plain string. */
const pick = (value, lang, fallbackLang) => {
  if (value == null || typeof value === 'string') return value ?? ''
  return value[lang] ?? value[fallbackLang] ?? Object.values(value)[0] ?? ''
}

/**
 * Look for a bundle and adapt it. Returns true when one was loaded.
 * Call once, before anything reads content.
 */
export async function initExternalContent() {
  const room = await getJSON('room.json')
  if (!room || !Array.isArray(room.languages) || !room.languages.length) {
    bundle = false
    return false
  }

  const langs = room.languages
  const base = room.defaultLanguage ?? langs[0]

  const [dicts, codes, testItems, credits] = await Promise.all([
    Promise.all(langs.map((l) => getJSON(`locales/${l}.json`))),
    getJSON('codes.json'),
    getJSON('test-items.json'),
    getJSON('credits.json'),
  ])

  /* A language whose dictionary failed to load is dropped rather than
     offered: an entry in the picker that resolves to nothing but key names
     is worse than one language fewer. */
  const locales = {}
  langs.forEach((l, i) => { if (dicts[i] && typeof dicts[i] === 'object') locales[l] = dicts[i] })
  const loaded = Object.keys(locales)
  if (!loaded.length) {
    bundle = false
    return false
  }

  bundle = {
    room,
    base: loaded.includes(base) ? base : loaded[0],
    langs: loaded,
    locales,
    /* The editor keeps codes as rows so each can carry its label and the
       dictionary keys that decide the per-language spelling; the game wants
       them by id, as CODES. */
    codes: Array.isArray(codes) && codes.length
      ? Object.fromEntries(codes.filter((c) => c && c.id).map((c) => [c.id, pick(c.value, base, base)]))
      : null,
    testItems: Array.isArray(testItems) && testItems.length ? testItems : null,
    credits: Array.isArray(credits) ? credits : null,
  }

  console.info(`[content] external bundle loaded: ${room.id ?? 'room'} (${loaded.join(', ')})`)
  return true
}

export const hasExternalContent = () => !!bundle

/**
 * A setting from the bundle's room.json, or the value the game was built with.
 * Empty counts as absent, so a field left blank in the editor does not blank
 * out a working default.
 */
export function roomSetting(path, fallback) {
  if (!bundle) return fallback
  const v = path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), bundle.room)
  return v === undefined || v === null || v === '' ? fallback : v
}

/** The dictionaries a bundle carries, by language code, or null. */
export const externalLocales = () => (bundle ? bundle.locales : null)

/** The codes players type, as CODES, or null to keep the built-in ones. */
export const externalCodes = () => bundle?.codes ?? null

/** The pre/post-test analytics names and answer key, or null. */
export const externalTestItems = () => bundle?.testItems ?? null

/** Image provenance, for a credits screen. */
export const externalCredits = () => bundle?.credits ?? null

/** The language a bundled room opens in. */
export const roomDefaultLanguage = (fallback) => (bundle ? bundle.base : fallback)

/** The languages a bundled room offers, as the picker should list them. */
export const roomLanguages = (fallback) => (bundle ? bundle.langs : fallback)

/**
 * Where a file the bundle carries actually lives, or null when the path is not
 * one of the bundle's own.
 *
 * Images a room's author uploads are written into the bundle, at
 * content/media/…, and referenced as "media/<name>.webp" — relative to the
 * bundle, not to the page. Resolved against the page they would miss the
 * content/ folder and 404.
 */
export function bundlePath(relative) {
  if (!bundle || typeof relative !== 'string') return null
  return relative.startsWith('media/') ? `${BASE}content/${relative}` : null
}

/**
 * Where the images, sounds and videos are served from.
 *
 * A room's media is far heavier than its code — hundreds of megabytes of
 * backgrounds — so an exported room does not carry a copy. It names the site
 * that already serves them and loads them from there, which is why an export
 * is a few hundred kilobytes instead of 40 MB. Drop the media next to
 * index.html and leave this empty to run with no network at all.
 *
 * Always ends in a slash, so callers can concatenate.
 */
export function mediaBase() {
  const configured = roomSetting('media.baseUrl', '')
  if (!configured) return BASE
  return configured.endsWith('/') ? configured : `${configured}/`
}
