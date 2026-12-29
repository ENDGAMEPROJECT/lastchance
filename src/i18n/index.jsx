/* ============================================================
   Lightweight, zero-dependency i18n.

   - Dictionaries live in ./locales/<lang>.js as nested objects.
   - useT() returns a t(key, vars) function:
       t('hud.map')                            -> "Map"
       t('enter.playerLine', { friend: 'Max' }) -> interpolates {friend}
       t('rooms.algorithm.report.entries')     -> returns arrays/objects as-is
   - Missing keys return the key string (so gaps are visible, not blank).
   - Only English is registered today; add a locale by dropping a file
     in ./locales and registering it in LOCALES below.
   ============================================================ */

import { createContext, useContext, useMemo, useState, useCallback } from 'react'
import LOCALES from './dictionaries.js'
import { useNarrative } from '../game/NarrativeContext.jsx'
import { characterVars, mapText, interpolate } from './characterText.js'
import { roomVars } from './roomText.js'
import { loadLocale, saveLocale } from '../game/session.js'
import { roomDefaultLanguage, roomLanguages } from '../content/external.js'

/* Read on every call, never captured in a constant: a content bundle can
   replace the dictionaries (and with them the set of languages) before the
   first render, and it loads after this module has been evaluated. */
export const availableLocales = () => {
  const offered = roomLanguages(null)
  const have = Object.keys(LOCALES)
  return offered ? offered.filter((code) => have.includes(code)) : have
}

/* The language the game opens in, and the one looked up when a key is missing
   from the player's. A bundle that does not carry English names its own. */
const defaultLocale = () => {
  const preferred = roomDefaultLanguage('en')
  return LOCALES[preferred] ? preferred : (availableLocales()[0] ?? 'en')
}

/* ?lang=es / ?locale=es open the game in that language, for a teacher handing
   out a link and for a platform that embeds the room already knowing who is
   playing. Ignored when the language is not one the room has. */
const localeFromUrl = () => {
  if (typeof window === 'undefined') return null
  const params = new URLSearchParams(window.location.search)
  const asked = params.get('locale') || params.get('lang')
  return asked && LOCALES[asked] ? asked : null
}

/* Display names (endonyms) for the language picker. Add an entry when
   you register a new locale above. */
export const LOCALE_NAMES = {
  en: 'English',
  es: 'Español',
  fi: 'Suomi',
  sr: 'Српски',
}
export const localeName = (code) => LOCALE_NAMES[code] || code.toUpperCase()

const I18nContext = createContext(null)

function lookup(dict, key) {
  return key.split('.').reduce((acc, part) => (acc == null ? acc : acc[part]), dict)
}

export function I18nProvider({ children, initialLocale = null }) {
  /* A language in the URL wins — it is an explicit instruction for this run.
     Otherwise the saved one, so a resumed run comes back in the language it
     was being played in (see session.js). */
  const [locale, setLocaleState] = useState(() => {
    const forced = localeFromUrl()
    if (forced) return forced
    const saved = loadLocale()
    if (saved && LOCALES[saved]) return saved
    return initialLocale && LOCALES[initialLocale] ? initialLocale : defaultLocale()
  })
  const setLocale = useCallback((code) => {
    setLocaleState(code)
    saveLocale(code)
  }, [])

  const t = useCallback(
    (key, vars) => {
      const base = defaultLocale()
      const dict = LOCALES[locale] || LOCALES[base]
      let value = lookup(dict, key)
      if (value === undefined && locale !== base) value = lookup(LOCALES[base], key)
      if (value === undefined) {
        if (import.meta?.env?.DEV) console.warn(`[i18n] missing key: ${key}`)
        return key
      }
      return interpolate(value, vars)
    },
    [locale],
  )

  const value = useMemo(() => ({ t, locale, setLocale, locales: availableLocales() }), [t, locale])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}

function mergeVars(base, overrides) {
  if (!overrides) return base
  const merged = { ...base }
  for (const [k, v] of Object.entries(overrides)) {
    if (v !== undefined) merged[k] = v
  }
  return merged
}

/* Convenience hook: const t = useT() */
export function useT() {
  const { locale } = useI18n()
  const narrative = useNarrative()
  const translations = useMemo(() => {
    const base = defaultLocale()
    const templates = LOCALES[locale] || LOCALES[base]
    const fallback = LOCALES[base]
    // templates first: characterVars reads the declined name forms out of it.
    const vars = { ...roomVars(templates, fallback), ...characterVars(narrative, templates) }
    return { vars, templates, fallback, bound: mapText(templates, (text) => interpolate(text, vars)), boundFallback: mapText(fallback, (text) => interpolate(text, vars)) }
  }, [locale, narrative])

  return useCallback((key, vars) => {
    const template = lookup(translations.templates, key) ?? lookup(translations.fallback, key)
    if (template === undefined) {
      if (import.meta?.env?.DEV) console.warn(`[i18n] missing key: ${key}`)
      return key
    }
    if (typeof template === 'string') return interpolate(template, mergeVars(translations.vars, vars))
    if (vars) return mapText(template, (text) => interpolate(text, mergeVars(translations.vars, vars)))
    return lookup(translations.bound, key) ?? lookup(translations.boundFallback, key)
  }, [translations])
}
