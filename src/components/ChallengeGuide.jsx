import { useT } from '../i18n/index.jsx'
import './ChallengeGuide.css'

/* Challenges mode only (see game/ChallengesContext.jsx). There the puzzles
   are played on their own, without the story that frames them in the escape
   room, so each one explains itself: on entry, what the challenge is about and
   how to play it, step by step; once solved, what the player has learned.
   RoomFrame renders these in place of its short brief and cleared text.

   The copy lives in the translation Sheet, tab "Minigames", under
   challenges.rooms.<node id>: about, steps.N, summary, learned.N. */

const asList = (value) => (Array.isArray(value) ? value : [])

// The guide for one challenge, or null outside challenges mode.
export function useChallengeGuide(nodeId, enabled) {
  const t = useT()
  if (!enabled || !nodeId) return null
  const key = `challenges.rooms.${nodeId}`
  return {
    title: t(`nodes.${nodeId}.title`),
    about: t(`${key}.about`),
    steps: asList(t(`${key}.steps`)),
    summary: t(`${key}.summary`),
    learned: asList(t(`${key}.learned`)),
  }
}

// The entry briefing: the challenge's name, what it is about, how to play.
export function ChallengeBriefing({ guide, icon, accent = 'cyan' }) {
  const t = useT()
  return (
    <div className="guide" style={{ '--guide-accent': `var(--${accent})` }}>
      <header className="guide-head">
        <span className="guide-icon" aria-hidden="true">{icon}</span>
        <div className="guide-intro">
          <h2 className="guide-title">{guide.title}</h2>
          <p className="guide-about">{guide.about}</p>
        </div>
      </header>
      <section className="guide-steps" aria-labelledby="guide-steps-title">
        <h3 id="guide-steps-title" className="guide-steps-title">{t('challenges.howToPlay')}</h3>
        <ol className="guide-step-list">
          {guide.steps.map((step, index) => <li key={index} className="guide-step">{step}</li>)}
        </ol>
      </section>
    </div>
  )
}

// The conclusion on the cleared screen: what the challenge taught.
export function ChallengeLearned({ guide }) {
  const t = useT()
  return (
    <section className="guide-learned" aria-labelledby="guide-learned-title">
      <h3 id="guide-learned-title" className="guide-learned-title">{t('challenges.learnedTitle')}</h3>
      <ul className="guide-learned-list">
        {guide.learned.map((item, index) => <li key={index}>{item}</li>)}
      </ul>
    </section>
  )
}
