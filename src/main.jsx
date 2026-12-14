import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import ChallengesApp from './ChallengesApp.jsx'
import { GameProvider } from './game/GameContext.jsx'
import { ChallengesProvider } from './game/ChallengesContext.jsx'
import { I18nProvider, AVAILABLE_LOCALES } from './i18n/index.jsx'
import { IS_CHALLENGES, takeLangParam } from './game/mode.js'
import { saveLocale } from './game/session.js'
import './styles/global.css'
import { loadEmojiFont } from './game/emojiFont.js'

loadEmojiFont()

/* The site root is the escape room. <base>challenges/… is the challenges
   mode: the same puzzles played on their own (see game/challengeRoutes.js),
   reachable only by its address. There, a link can also set the language
   (…/challenges/?lang=es), so teaching materials open in the class's. */
if (IS_CHALLENGES) {
  const lang = takeLangParam(AVAILABLE_LOCALES)
  if (lang) saveLocale(lang)
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <I18nProvider initialLocale="en">
      {IS_CHALLENGES ? (
        <ChallengesProvider>
          <ChallengesApp />
        </ChallengesProvider>
      ) : (
        <GameProvider>
          <App />
        </GameProvider>
      )}
    </I18nProvider>
  </React.StrictMode>,
)
