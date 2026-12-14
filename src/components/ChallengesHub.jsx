import { useEffect } from 'react'
import { useGame } from '../game/GameContext.jsx'
import { useT } from '../i18n/index.jsx'
import { bgUrl } from '../game/assets.js'
import { CHALLENGE_ART } from '../game/gameData.js'
import { challengeUrl } from '../game/mode.js'
import { track, OBJ } from '../game/xapi.js'
import LandingCredits from './screens/LandingCredits.jsx'
import './ChallengesHub.css'

/* The challenges mode's main panel (<base>challenges/): one card per
   puzzle, each with a view of its room. Any card can be opened at any time:
   there is no order and nothing to unlock. A completed challenge keeps a ✓
   and can be played again; one left half-played offers to continue.

   Each card is a real link to the challenge's own address, so it can be
   copied or opened in a new tab; a plain click opens it in place. */
export default function ChallengesHub() {
  const { NODES, completed, activeNodeId, openNode } = useGame()
  const t = useT()

  useEffect(() => { track('opened', OBJ.challenges(), { node: 'challenges' }) }, [])

  const open = (event, id) => {
    // Ctrl/⌘/Shift-click and the like keep the browser's own behaviour.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    openNode(id)
  }

  return (
    <div className="scene hub-scene">
      <div className="bg-slot hub-bg" style={{ backgroundImage: `url(${bgUrl('map/map-bg.png')})` }} />

      <header className="hub-head fade-in">
        <div className="hub-heading">
          <div className="eyebrow">{t('challenges.eyebrow')}</div>
          <h1 className="hub-title">{t('challenges.title')}</h1>
          <p className="hub-sub">{t('challenges.subtitle')}</p>
        </div>
        <div className="hub-progress" role="status">
          <span className="hub-progress-pips" aria-hidden="true">
            {NODES.map((node) => (
              <span key={node.id} className={`hub-pip ${completed.includes(node.id) ? 'is-done' : ''}`}
                style={{ '--accent': `var(--${node.accent})` }} />
            ))}
          </span>
          <span className="hub-progress-text mono">
            {t('challenges.progress', { done: completed.length, total: NODES.length })}
          </span>
        </div>
      </header>

      <ul className="hub-grid">
        {NODES.map((node, i) => {
          const art = CHALLENGE_ART[node.id]
          const done = completed.includes(node.id)
          const resumable = node.id === activeNodeId
          const action = resumable ? t('challenges.continue') : done ? t('challenges.playAgain') : t('challenges.play')
          return (
            <li key={node.id} className="hub-cell fade-in" style={{ animationDelay: `${80 + i * 60}ms` }}>
              <a
                href={challengeUrl(node.id)}
                className={`hub-card ${done ? 'is-done' : ''} ${resumable ? 'is-resumable' : ''}`}
                style={{ '--accent': `var(--${node.accent})` }}
                draggable={false}
                // Keeps focus off the card, so the click does not scroll the scaled stage.
                onMouseDown={(event) => { if (event.button === 0) event.preventDefault() }}
                onClick={(event) => open(event, node.id)}
              >
                <span className="hub-card-cover" aria-hidden="true"
                  style={{ backgroundImage: `url(${bgUrl(art.cover)})` }} />
                <img className="hub-card-badge" src={bgUrl(art.badge)} alt="" draggable={false} />
                {done && (
                  <span className="hub-card-done">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>
                    {t('challenges.completed')}
                  </span>
                )}
                <span className="hub-card-body">
                  <span className="hub-card-title">{t(`nodes.${node.id}.title`)}</span>
                  <span className="hub-card-blurb">{t(`nodes.${node.id}.blurb`)}</span>
                  <span className="hub-card-cta">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                    {action}
                  </span>
                </span>
              </a>
            </li>
          )
        })}
      </ul>

      <footer className="hub-foot">
        <LandingCredits />
      </footer>
    </div>
  )
}
