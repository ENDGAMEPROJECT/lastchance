import { useEffect, useRef, useState } from 'react'
import { useGame } from '../game/GameContext.jsx'
import { useT } from '../i18n/index.jsx'
import { bgUrl } from '../game/assets.js'
import { useReadingGate } from '../game/readingGate.js'
import { playSound, preloadSound } from '../game/sound.js'
import GateButton from './GateButton.jsx'
import { useChallengeGuide, ChallengeBriefing, ChallengeLearned } from './ChallengeGuide.jsx'
import { track, OBJ } from '../game/xapi.js'
import './RoomFrame.css'

const NODE_ICON = {
  'link-district': '🚪',
  'roulette-corridor': '🎡',
  'influencer-avenue': '📱',
  'algorithm-room': '🖥️',
  'ads-corridor': '📢',
  'persuasion-room': '🖼️',
  'final-decision': '🔓',
}

/* Consistent chrome for every district/corridor.
   On entry it shows a BRIEFING card (the room name + the task, explained
   in-scene). The player clicks Begin to step in, which reveals the
   interactive puzzle (children). This makes navigation feel like walking
   into a room rather than jumping straight into a task.

   Props:
   - node: current node (title/subtitle/accent)
   - intro: the task explanation, shown on the briefing card
   - bgImage: optional background image slot
   - solved / solvedText / reward / onContinue: the cleared overlay and collect step
   - children: the interactive puzzle UI (mounted only after Begin)
*/
export default function RoomFrame({
  node,
  intro,
  bgImage,
  dimBackground = false,
  showBack = true, // the top-left "back to the instructions" arrow
  onBack, // optional: what that arrow does instead (e.g. back to a room's own sub-explainer)
  solved = false,
  solvedText,
  reward: roomReward = null,
  onContinue,
  children,
}) {
  const t = useT()
  const { startRoom, addItem, hasItem, screen, narrative, mode } = useGame()
  // Challenges mode (the puzzles played on their own): every tool is in the
  // Bag from the start, so there is nothing to hand over, and the cleared
  // screen leads back to the challenge panel instead of the map. Each
  // challenge also explains itself in full on entry and ends with what it
  // taught (the guide), in place of the escape room's brief and solved text.
  const challenges = mode === 'challenges'
  const reward = challenges ? null : roomReward
  const guide = useChallengeGuide(node?.id, challenges)
  const accent = node?.accent || 'cyan'
  const vars = { friend: narrative.friend }
  const [started, setStarted] = useState(false)
  // Back reopens the briefing mid-room. The puzzle stays mounted underneath
  // (hidden), so its progress is kept when the player steps back in.
  const [reviewing, setReviewing] = useState(false)
  const collectRef = useRef(null)
  const continueRef = useRef(null)
  const collected = !!reward && hasItem(reward.id)
  const canContinue = !reward || collected
  const rewardName = reward ? t(`items.${reward.id}.name`, vars) : ''
  const rewardImage = reward?.id === 'dataReport' ? narrative.reportImage : reward?.image
  const clearedText = guide ? guide.summary : (solvedText || t('roomframe.clearedDefaultText'))
  // The cleared feedback can't be skipped: its buttons are on screen from the
  // start but stay disabled, filling, until it's been read (see GateButton).
  // Rooms that hand over an item keep the wait short (3s).
  const cleared = useReadingGate(guide ? [clearedText, ...guide.learned] : clearedText,
    started && solved, reward ? 3000 : undefined)

  useEffect(() => { preloadSound('room_cleared.mp3') }, [])

  // The room-cleared stinger. Here rather than in each room's success branch:
  // one place covers all six, and it cannot double up with a room's own
  // correct-answer chime, which fires on intermediate steps.
  useEffect(() => {
    if (started && solved) playSound('room_cleared.mp3')
  }, [started, solved])

  useEffect(() => {
    if (!started || !solved || !cleared.ready || screen !== 'room') return
    const target = canContinue ? continueRef.current : collectRef.current
    target?.focus({ preventScroll: true })
  }, [started, solved, cleared.ready, screen, canContinue])

  function collectReward() {
    if (reward && !hasItem(reward.id)) addItem(reward)
  }

  function keepFocusInOverlay(event) {
    if (event.key !== 'Tab') return
    const buttons = [...event.currentTarget.querySelectorAll('button:not(:disabled)')]
    if (!buttons.length) return
    const first = buttons[0]
    const last = buttons[buttons.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus({ preventScroll: true })
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus({ preventScroll: true })
    }
  }

  // Titles and "Puzzle N ·" subtitles are metadata clutter inside a room — the
  // map already names each district. Rooms show only their task brief + icon.
  const brief = intro || (node ? t(`nodes.${node.id}.blurb`, vars) : '')

  return (
    <div className="scene room-scene">
      {bgImage && <div className="bg-slot" style={{ backgroundImage: `url(${bgImage})` }} />}
      {/* Optional lights-out layer: darkens the background image itself. Sits
          just above .bg-slot but behind all interactive content. */}
      {/* true = full lights-out; a number = that darkness (0–1) instead. */}
      {dimBackground !== false && dimBackground != null && (
        <div className="bg-blackout" aria-hidden
          style={typeof dimBackground === 'number' ? { background: `rgba(2, 3, 10, ${dimBackground})` } : undefined} />
      )}

      {(!started || reviewing) && (
        <div className={`room-briefing fade-in ${reviewing ? 'is-review' : ''}`}>
          <div className={`briefing-card panel clip panel-glow-${accent}${guide ? ' is-guide' : ''}`}>
            {guide ? (
              <ChallengeBriefing guide={guide} icon={NODE_ICON[node.id]} accent={accent} />
            ) : (
              <>
                <div className={`briefing-icon accent-${accent}`}>{node ? NODE_ICON[node.id] : '▶'}</div>
                <p className="briefing-text muted">{brief}</p>
              </>
            )}
            <button
              className={`btn btn-${accent} btn-lg briefing-begin`}
              onClick={() => {
                if (started) { setReviewing(false); return }
                setStarted(true)
                // The briefing has been read and the player steps in. One place
                // covers all six districts; `completed` is fired centrally in
                // GameContext, which also times the room from here.
                startRoom(node?.id)
                if (node?.id) track('started', OBJ.room(node.id), { node: node.id })
              }}
            >
              {t('common.begin')}
            </button>
          </div>
        </div>
      )}
      {started && (
        <>
          {/* The task brief is on the entry briefing card; during play the
              puzzle speaks for itself, and Back brings the brief up again. */}
          <div className={`room-body swap-in ${reviewing ? 'is-hidden' : ''}`}
            inert={solved || reviewing ? '' : undefined} aria-hidden={solved || reviewing || undefined}>{children}</div>

          {showBack && !solved && !reviewing && (
            <button type="button" className="room-brief-back"
              aria-label={t('common.back')} title={t('common.back')}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => (onBack ? onBack() : setReviewing(true))}>
              <svg viewBox="0 0 32 24" aria-hidden="true" focusable="false"><path d="M13 4 5 12l8 8M5 12h23" /></svg>
            </button>
          )}

          {solved && (
            <div className="room-cleared-overlay" onKeyDown={keepFocusInOverlay}>
              <section className={`room-cleared${guide ? ' is-guide' : ''}`} role="dialog" aria-modal="true"
                aria-labelledby="room-cleared-title" aria-describedby="room-cleared-description">
                <div className="cleared-summary">
                  <span className="cleared-badge" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></svg>
                  </span>
                  <h2 id="room-cleared-title" className="cleared-title">
                    {t(challenges ? 'challenges.clearedTitle' : 'roomframe.clearedDefaultTitle')}
                  </h2>
                  <p id="room-cleared-description" className="cleared-text">
                    {clearedText}
                  </p>
                </div>

                {guide && <ChallengeLearned guide={guide} />}

                {reward && (
                  <section className={`cleared-reward ${collected ? 'is-collected' : ''}`} aria-labelledby="cleared-reward-name">
                    <div className="reward-art" aria-hidden="true"
                      style={rewardImage ? { backgroundImage: `url("${bgUrl(rewardImage)}")` } : undefined}>
                      {!rewardImage && <span className="reward-icon">{reward.icon}</span>}
                    </div>
                    <div className="reward-info">
                      <h3 id="cleared-reward-name" className="reward-name">{rewardName}</h3>
                      <p className="reward-desc">{t(`items.${reward.id}.desc`, vars)}</p>
                      <GateButton ref={collectRef} gate={cleared} className="btn-amber reward-collect"
                        disabled={collected} onClick={collectReward}
                        onMouseDown={(event) => event.preventDefault()}>
                        {collected && <svg className="reward-collected-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>}
                        <span>{collected ? t('roomframe.collected') : t('roomframe.collect')}</span>
                      </GateButton>
                      <p className="reward-confirmation" role="status">
                        {collected ? <>{rewardName} {t('roomframe.addedToBag')} </> : ''}
                      </p>
                    </div>
                  </section>
                )}

                {canContinue && (
                  <div className="cleared-actions">
                    <GateButton ref={continueRef} gate={cleared} className="btn-green"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => { if (!reward || hasItem(reward.id)) onContinue?.() }}>
                      {t(challenges ? 'challenges.backToHub' : 'common.continue')}
                    </GateButton>
                  </div>
                )}
              </section>
            </div>
          )}
        </>
      )}
    </div>
  )
}
