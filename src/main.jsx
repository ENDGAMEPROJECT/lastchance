import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import ChallengesApp from './ChallengesApp.jsx'
import { GameProvider } from './game/GameContext.jsx'
import { ChallengesProvider } from './game/ChallengesContext.jsx'
import { I18nProvider, availableLocales } from './i18n/index.jsx'
import { IS_CHALLENGES, takeLangParam } from './game/mode.js'
import { saveLocale } from './game/session.js'
import './styles/global.css'
import { loadEmojiFont } from './game/emojiFont.js'
import { initConfig } from './content/config.js'
import { initExternalContent, externalLocales, roomDefaultLanguage } from './content/external.js'
import { applyExternalLocales } from './i18n/dictionaries.js'
import { dismissBootScreen } from './boot.js'

loadEmojiFont()

/* A content bundle and a deployment config, if either is served next to
   index.html, are read BEFORE the first render.

   Not after, and not in an effect: the dictionaries, the countdown, the codes
   and the answer key would all be read by the first render, so arriving late
   would mean either a flash of the built-in room or threading reloads through
   every provider. Both are optional — with neither present this resolves
   immediately and the game runs on what it was built with. Neither can fail
   the boot: the loaders swallow their own errors.

   An async function rather than top-level await, which the browsers this
   builds for (Vite's default target, es2020) do not support. */
/* Takes the boot screen down on the first commit — the moment there is
   something behind it to see. Mounted inside the tree rather than called after
   render(), which returns before React has painted anything. */
function BootDone() {
  useEffect(() => { dismissBootScreen() }, [])
  return null
}

async function start() {
  const [, hasContent] = await Promise.all([initConfig(), initExternalContent()])
  if (hasContent) applyExternalLocales(externalLocales())

  /* The site root is the escape room. <base>challenges/… is the challenges
     mode: the same puzzles played on their own (see game/challengeRoutes.js),
     reachable only by its address. There, a link can also set the language
     (…/challenges/?lang=es), so teaching materials open in the class's. The
     bundle decides which languages exist, so this is asked after it is read. */
  if (IS_CHALLENGES) {
    const lang = takeLangParam(availableLocales())
    if (lang) saveLocale(lang)
  }

  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <I18nProvider initialLocale={roomDefaultLanguage('en')}>
        {IS_CHALLENGES ? (
          <ChallengesProvider>
            <BootDone />
            <ChallengesApp />
          </ChallengesProvider>
        ) : (
          <GameProvider>
            <BootDone />
            <App />
          </GameProvider>
        )}
      </I18nProvider>
    </React.StrictMode>,
  )
}

start()
