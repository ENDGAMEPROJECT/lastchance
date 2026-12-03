import en from './locales/en.js'
import es from './locales/es.js'
import fi from './locales/fi.js'
import sr from './locales/sr.js'
import fullscreen from './locales/fullscreen.js'
import orientation from './locales/orientation.js'
import characters from './locales/characters.js'
import session from './locales/session.js'

// Local copy only fills missing keys. Imported sheet translations take priority.
export function withLocalFallbacks(dictionary, code) {
  return {
    ...dictionary,
    welcome: { ...characters[code], ...dictionary.welcome },
    hud: { ...fullscreen[code], ...dictionary.hud },
    rotate: { ...orientation[code], ...dictionary.rotate },
    session: { ...session[code], ...dictionary.session },
  }
}

const withFallbacks = (raw) => Object.fromEntries(
  Object.entries(raw).map(([code, dictionary]) => [code, withLocalFallbacks(dictionary, code)]),
)

/* Mutated, never replaced: i18n/index.jsx holds this exact object and reads
   LOCALES[locale] on every lookup, so swapping the dictionaries in place is
   what lets a content bundle loaded before the first render be seen without
   threading it through the provider. */
const dictionaries = withFallbacks({ en, es, fi, sr })

/**
 * Replace the dictionaries with the ones a content bundle carries.
 *
 * A bundle is the whole dictionary per language, not a patch: it is generated
 * from the same Sheet export this file imports, so a half-merge would mix two
 * versions of the same text. The local fallbacks (fullscreen, orientation,
 * session, character names) are still layered under it, because those are UI
 * chrome a room has no business having to supply.
 *
 * Languages the bundle does not carry are dropped, so the picker never offers
 * one that would show nothing but key names.
 */
export function applyExternalLocales(locales) {
  if (!locales || !Object.keys(locales).length) return false
  for (const code of Object.keys(dictionaries)) delete dictionaries[code]
  Object.assign(dictionaries, withFallbacks(locales))
  return true
}

export default dictionaries
