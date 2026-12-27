import { useState, useEffect, useRef } from 'react'
import { useGame, formatTime } from '../../game/GameContext.jsx'
import { useT } from '../../i18n/index.jsx'
import { playSound, stopSound, setAmbience } from '../../game/sound.js'
import DialogNav from './DialogNav.jsx'
import PortalTunnel from '../PortalTunnel.jsx'
import DialogScene from './DialogScene.jsx'
import './screens.css'
import './pretest.css'
import './enter.css'
import { DEBUG, settings } from '../../game/settings.js'

/* Typewriter pacing lives in settings.typewriter so the narrated screens
   stay in step with each other; a line's reading time is its typing time
   plus the hold, so it always finishes.

   The hold is read per line rather than destructured here: it follows the
   room's reading-waits setting, which arrives with the content bundle after
   this module has been evaluated. */
const LETTER_MS = settings.typewriter.letterMs
const holdMs = () => settings.typewriter.holdMs

// Same reading pace / fade as the portal arrival (EnterScreen).
const TUNNEL_MS = settings.portal.video ? settings.portal.videoMs : settings.portal.tunnelMs // video length, or the coded tunnel's
const FLASH_MS = 1900
const WHITE_HOLD_MS = 2000 // the core's whiteout holds on white before the post-test fades in
// Arrival, as after the first portal trip: hold on black, then the black slowly
// fades to the scene (same curve and length as EnterScreen's BLACK_MS).
const HOLD_BLACK_MS = 1500
const BLACK_MS = 1000
const readingTime = (text) => text.length * LETTER_MS + holdMs() // type it out, then hold

/* Back in the Physical Internet after the last district: a short player/friend
   exchange, then "Go back to the real world" → the map. Its Final Decision
   station brings the player back here, straight into the portal tunnel →
   post-test. The clock is paused here (COMPLETE_NODE) and resumes in the post-test. */
export default function ReturnScreen() {
  const { reducedMotion, narrative, timeLeft, returnTalked, finishReturnTalk, enterPosttestFromWhite } = useGame()
  const t = useT()
  const vars = {
    friend: narrative.friend,
    product: narrative.product,
    minutes: Math.ceil(timeLeft / 60),
    time: formatTime(timeLeft),
  }
  const steps = [
    { who: 'player', text: t('return.playerLine', vars) },
    // No time left → the offer is already over, so no countdown in the line.
    { who: 'friend', text: t(timeLeft > 0 ? 'return.friendLine' : 'return.friendLineTimeUp', vars) },
  ]

  // 'arrive' (black → slow fade-in) → 'talk' → 'tunnel' (video + portal
  // rings) → 'white' → post-test. The talk ends on the map; coming back from
  // its Final Decision starts at the tunnel.
  const [phase, setPhase] = useState(returnTalked ? 'tunnel' : reducedMotion ? 'talk' : 'arrive')
  useEffect(() => {
    if (phase !== 'arrive') return
    const timer = window.setTimeout(() => setPhase('talk'), HOLD_BLACK_MS + BLACK_MS)
    return () => window.clearTimeout(timer)
  }, [phase])
  const [stepIndex, setStepIndex] = useState(0)
  const [clock, setClock] = useState({ step: 0, ms: 0 })
  const step = steps[stepIndex]
  const isLast = stepIndex === steps.length - 1
  const total = readingTime(step.text)
  const elapsed = clock.step === stepIndex ? clock.ms : 0
  // debug: no reading wait — the buttons show at once
  const dialogDone = isLast && (DEBUG || elapsed >= total)
  const stepRead = DEBUG || elapsed >= total
  const doneSteps = useRef(new Set())
  const visibleLetters = reducedMotion ? step.text.length : Math.floor(elapsed / LETTER_MS)
  const progress = `${Math.min(100, (elapsed / total) * 100)}%`

  // Reading clock: pauses while the tab is hidden; Next moves on once it's
  // full. A line read before (the player came Back) starts complete.
  useEffect(() => {
    if (phase !== 'talk') return
    if (doneSteps.current.has(stepIndex)) {
      setClock({ step: stepIndex, ms: total })
      return
    }
    let ms = 0
    const timer = window.setInterval(() => {
      if (document.hidden) return
      ms = Math.min(total, ms + 50)
      setClock({ step: stepIndex, ms })
      if (ms >= total) {
        window.clearInterval(timer)
        doneSteps.current.add(stepIndex)
      }
    }, 50)
    return () => window.clearInterval(timer)
  }, [phase, stepIndex, total])

  // Tunnel: the coded holographic tunnel runs for TUNNEL_MS, then cuts to
  // white, then into the post-test. The whoosh rides it back out of the
  // Physical Internet (stopped if the screen goes away mid-tunnel).
  // Still in the Physical Internet while talking; its hum fades out as the
  // tunnel back to school opens.
  useEffect(() => { setAmbience(phase !== 'tunnel' && phase !== 'white' ? 'internet' : null) }, [phase])
  useEffect(() => {
    if (phase === 'tunnel') {
      playSound('portal_whoosh.mp3')
      const timer = window.setTimeout(() => setPhase('white'), TUNNEL_MS)
      return () => { window.clearTimeout(timer); stopSound('portal_whoosh.mp3') }
    }
    if (phase === 'white') {
      const timer = window.setTimeout(enterPosttestFromWhite, WHITE_HOLD_MS)
      return () => window.clearTimeout(timer)
    }
  }, [phase, enterPosttestFromWhite])

  const name = step.who === 'player' ? narrative.player : narrative.friend
  /* Which of the two is talking, by ID: the display name is translatable
     (getNarrative), so comparing it to 'Mia' would silently pick the wrong
     bubble in any language that renames the characters. */
  const speakerId = step.who === 'player' ? narrative.character : narrative.friendId

  return (
    <div className="scene pretest-scene enter-scene return-scene">
      <div className="pretest-content fade-in">
        <div className="pretest-art">
          <DialogScene className="enter-backdrop" scene={narrative.internetScene} speaker={step.who} />
        </div>

        {phase === 'talk' && (
          <div key={stepIndex} className={`pretest-speech ${speakerId === 'mia' ? 'is-mia' : 'is-max'}`}>
            <div className="pretest-speech-name" data-text={name} aria-hidden="true">{name}</div>
            <p className="pretest-line" aria-label={step.text} aria-live="polite" aria-atomic="true">
              <span aria-hidden="true">
                <span className="pretest-line-visible">{step.text.slice(0, visibleLetters)}</span>
                <span className="pretest-line-pending">{step.text.slice(visibleLetters)}</span>
              </span>
            </p>
            <span className="pretest-reading-track" aria-hidden="true">
              <span className="pretest-reading-progress" style={{ width: progress }} />
            </span>
            <DialogNav canPrev={stepIndex > 0} canNext={stepRead && !isLast}
              onPrev={() => setStepIndex((i) => Math.max(0, i - 1))}
              onNext={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))} />
          </div>
        )}

        {phase === 'talk' && dialogDone && (
          <div className="return-actions fade-in">
            <button type="button" className="btn btn-cyan btn-lg" onMouseDown={(e) => e.preventDefault()} onClick={finishReturnTalk}>
              {t('return.goBack')}
            </button>
          </div>
        )}
      </div>

      {phase === 'arrive' && (
        <div className="enter-blackout is-fading" aria-hidden
          style={{ '--white': `${HOLD_BLACK_MS}ms`, '--black': `${BLACK_MS}ms` }} />
      )}
      {phase === 'tunnel' && <div className="enter-blackout" aria-hidden />}
      {phase === 'tunnel' && <PortalTunnel className="enter-video-host" rampMs={TUNNEL_MS} />}
      {phase === 'tunnel' && (
        <div className="portal-warp enter-warp is-playing" aria-hidden
          style={{ '--flash': `${FLASH_MS}ms`, '--flash-delay': `${Math.max(0, TUNNEL_MS - FLASH_MS)}ms` }}>
          <div className="portal-streaks" />
          <span className="portal-ring" />
          <span className="portal-ring" />
          <span className="portal-ring" />
          <span className="portal-ring" />
          <span className="portal-ring" />
          <div className="portal-core" />
        </div>
      )}
      {phase === 'white' && <div className="return-whiteout" aria-hidden />}
    </div>
  )
}
