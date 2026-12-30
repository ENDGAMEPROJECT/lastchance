import { useEffect, useRef, useState } from 'react'
import { useGame } from '../game/GameContext.jsx'
import { useT } from '../i18n/index.jsx'
import { bgUrl } from '../game/assets.js'
import { useReadingGate } from '../game/readingGate.js'
import { DEBUG } from '../game/settings.js'
import { playSound, stopSound, preloadSound } from '../game/sound.js'
import { useRoomState } from '../game/useRoomState.js'
import { useRoomProgress } from '../game/roomProgress.js'
import { track, OBJ } from '../game/xapi.js'
import { ROULETTE_WHEELS as WHEELS, ROULETTE_SEGMENTS, rouletteResult, correctRouletteVerdict } from '../game/rouletteData.js'
import RoomFrame from '../components/RoomFrame.jsx'
import GateButton from '../components/GateButton.jsx'
import RoulettePrizeIcon from './RoulettePrizeIcon.jsx'
import './RouletteCorridor.css'

const SLICE = 360 / ROULETTE_SEGMENTS
const MIN_SPINS = 2
const preventFocusScroll = (event) => event.preventDefault()

function PrizeWheel({ wheel, spinning, angle, disabled, onSpin, t }) {
  const segments = t(`rooms.roulette.investigation.wheels.${wheel.id}.segments`)
  const stops = segments.map((_, i) => {
    const color = i === wheel.highlight ? '#ffb92b' : i % 2 ? '#7a1a63' : '#ff2bd6'
    return `${color} ${i * SLICE}deg ${(i + 1) * SLICE}deg`
  })
  return (
    <button
      type="button"
      className="rc-wheel-wrap"
      disabled={disabled}
      onMouseDown={preventFocusScroll}
      onClick={onSpin}
      aria-label={`${t('rooms.roulette.spin')} — ${t(`rooms.roulette.investigation.wheels.${wheel.id}.name`)}`}
    >
      <span className="rc-pointer" aria-hidden="true">▼</span>
      <span className="rc-wheel-face" aria-hidden="true">
        <span className={`rc-wheel${spinning ? ' spinning' : ''}`} style={{ background: `conic-gradient(from 0deg, ${stops.join(', ')})`, transform: `rotate(${angle}deg)` }}>
          {segments.map((label, i) => (
            <span key={i} className={`rc-seg-label${i === wheel.highlight ? ' jackpot' : ''}`} style={{ transform: `rotate(${i * SLICE + SLICE / 2}deg)` }}>
              <span className="rc-seg-text" style={{ transform: `rotate(${-angle - i * SLICE - SLICE / 2}deg)` }}>
                <RoulettePrizeIcon type={wheel.icons[i]} />
                <span>{label}</span>
              </span>
            </span>
          ))}
        </span>
        <span className="rc-hub">🎰</span>
      </span>
    </button>
  )
}

export default function RouletteCorridor({ node }) {
  const { completeRoom, addEvidence, mode } = useGame()
  // Challenges mode: no evidence to take on to the next district.
  const challenges = mode === 'challenges'
  const t = useT()
  const [angles, setAngles] = useState({})
  const [spinning, setSpinning] = useState({})
  /* Progress, not UI: the spins already made (the verdict is gated on a
     minimum number of them, so losing these would make the player spin
     again), the verdicts given and which wheels are settled. The wheel's
     rotation and the shop popover are transient. */
  const [history, setHistory] = useRoomState('roulette.history', {})
  const [active, setActive] = useRoomState('roulette.active', 'w1')
  const [answers, setAnswers] = useRoomState('roulette.answers', {})
  const [verified, setVerified] = useRoomState('roulette.verified', {})
  const [errors, setErrors] = useState({})
  const [solved, setSolved] = useRoomState('roulette.solved', false)
  const [shopOpen, setShopOpen] = useState(false)
  useRoomProgress(Object.values(verified).filter(Boolean).length) // each wheel verified
  const timers = useRef({})
  const finished = useRef(false)

  useEffect(() => {
    preloadSound('roulette_spin.mp3')
    preloadSound('roulette_win.mp3')
    preloadSound('twinkle.mp3') // the correct-verdict chime
    const pending = timers.current
    return () => {
      Object.values(pending).forEach(clearTimeout)
      stopSound('roulette_spin.mp3')
    }
  }, [])

  // The number the wheel is known by in the LRS — declared on the wheel (see
  // rouletteData.js), not its array position, so an id always means one wheel.
  const wheelNo = (id) => WHEELS.find((w) => w.id === id)?.xapiNo
  const wheel = WHEELS.find((w) => w.id === active)
  const verdict = answers[active]
  const results = history[active] || []
  const checkedCount = Object.values(verified).filter(Boolean).length
  /* {landed} is the slice this wheel is built to stop on, in the teacher's
     own words: the feedback explains the trick by naming it, and naming it
     twice — once in the data, once in prose — is how the explanation ended up
     contradicting a renamed slice. */
  const landedLabel = (id) => {
    const wheel = WHEELS.find((w) => w.id === id)
    const segments = t(`rooms.roulette.investigation.wheels.${id}.segments`)
    return Array.isArray(segments) && wheel?.forced != null ? segments[wheel.forced] ?? '' : ''
  }
  const wheelText = (id, key) => t(`rooms.roulette.investigation.wheels.${id}.${key}`, { landed: landedLabel(id) })
  // A verified wheel's feedback must be read before Next / Finish unlocks;
  // the button is visible throughout, filling as the wait runs down.
  const resultLabel = results.length > 0 ? wheelText(active, 'segments')[results.at(-1)] : ''
  const feedbackText = wheelText(active, 'feedback')
  const feedback = useReadingGate(feedbackText, !!verified[active])

  function spinWheel(w) {
    if (timers.current[w.id] || solved || verified[w.id]) return
    setShopOpen(false)
    setAnswers((a) => ({ ...a, [w.id]: null }))
    setErrors((e) => ({ ...e, [w.id]: false }))
    const result = rouletteResult(w)
    const target = (360 - (result * SLICE + SLICE / 2)) % 360
    setSpinning((s) => ({ ...s, [w.id]: true }))
    setAngles((a) => ({ ...a, [w.id]: (Math.floor((a[w.id] || 0) / 360) + 5) * 360 + target }))
    playSound('roulette_spin.mp3')
    timers.current[w.id] = window.setTimeout(() => {
      delete timers.current[w.id]
      setSpinning((s) => ({ ...s, [w.id]: false }))
      setHistory((h) => ({ ...h, [w.id]: [...(h[w.id] || []), result] }))
      // Reported after the wheel stops, so the statement carries the outcome.
      track('played', OBJ.roulette(wheelNo(w.id)), {
        node: node.id,
        response: t(`rooms.roulette.investigation.wheels.${w.id}.segments`)[result],
      })
      if (w.couponBait) {
        setShopOpen(true)
        track('experienced', OBJ.rouletteCoupon(wheelNo(w.id)), { node: node.id })
      }
      if (w.retryBait) track('experienced', OBJ.rouletteRetryBait(wheelNo(w.id)), { node: node.id })
      if (!Object.keys(timers.current).length) stopSound('roulette_spin.mp3')
      /* A win sound for a slice that is a prize. Which slice that is comes
         from the wheel, not from the number 7: a room whose last slice is a
         prize should sound like one. */
      if (w.icons?.[result] !== 'none') playSound('roulette_win.mp3')
    }, 4200)
  }

  function chooseVerdict(value) {
    if (results.length < MIN_SPINS || spinning[active] || verified[active] || solved) return
    setShopOpen(false)
    /* This answers the corridor's question — rigged or not rigged — so it is
       'answered', not 'selected'. The convention across the rooms: 'answered'
       responds to a posed question and carries success; 'selected' picks one
       of several offered things; 'submitted' commits a final solution. */
    track('answered', OBJ.roulette(wheelNo(active)), {
      node: node.id,
      response: value,
      success: correctRouletteVerdict(wheel, value),
    })
    setAnswers((a) => ({ ...a, [active]: value }))
    if (correctRouletteVerdict(wheel, value)) {
      playSound('twinkle.mp3') // the project's correct-answer chime
      setVerified((v) => ({ ...v, [active]: true }))
      setErrors((e) => ({ ...e, [active]: false }))
    } else {
      playSound('wrong.mp3')
      setErrors((e) => ({ ...e, [active]: true }))
    }
  }

  function finishRoom() {
    if (finished.current) return
    finished.current = true
    addEvidence({ id: 'ev-roulette', label: t('rooms.roulette.investigation.evidence') })
    setSolved(true)
  }

  function finish() {
    if (checkedCount !== WHEELS.length) return
    finishRoom()
  }

  function skipRoomForDebug() {
    if (!DEBUG || finished.current) return
    Object.values(timers.current).forEach(clearTimeout)
    Object.keys(timers.current).forEach((id) => { delete timers.current[id] })
    setSpinning({})
    setShopOpen(false)
    stopSound('roulette_spin.mp3')
    stopSound('roulette_win.mp3')
    finishRoom()
  }

  return (
    <RoomFrame node={node} bgImage={bgUrl('roulette.png')}
      intro={t('rooms.roulette.investigation.intro')}
      solved={solved} solvedTitle={t('rooms.roulette.investigation.solvedTitle')}
      solvedText={t('rooms.roulette.investigation.solvedText')}
      onContinue={() => completeRoom(node.id)}>
      <div className="rc-wrap fade-in">
        <div className="rc-topbar">
          <div className="rc-wheel-heading">
            <span className="rc-wheel-name">{wheelText(active, 'name')}</span>
            <h3 className="rc-wheel-pitch">{wheelText(active, 'rules')}</h3>
          </div>
          <div className="rc-topbar-actions">
            <span className="chip">{t('rooms.roulette.investigation.wheelProgress', { n: WHEELS.findIndex((w) => w.id === active) + 1, total: WHEELS.length })}</span>
            {DEBUG && !solved && (
              <button type="button" className="btn btn-ghost btn-sm rc-debug-skip"
                onMouseDown={preventFocusScroll} onClick={skipRoomForDebug}>
                {t('rooms.roulette.investigation.debugSkip')}
              </button>
            )}
          </div>
        </div>
        <div className="rc-play">
          <div className="rc-machine">
            <PrizeWheel
              key={active}
              wheel={wheel}
              spinning={spinning[active]}
              angle={angles[active] || 0}
              disabled={!!spinning[active] || solved || !!verified[active]}
              onSpin={() => spinWheel(wheel)}
              t={t}
            />
            <div className="rc-result" aria-live="polite">
              {spinning[active] ? t('rooms.roulette.spinning') : results.length > 0
                ? t('rooms.roulette.investigation.result', { result: wheelText(active, 'segments')[results.at(-1)] })
                : null}
            </div>
            {!verified[active] && (
              <button className="btn btn-magenta" onMouseDown={preventFocusScroll} onClick={() => spinWheel(wheel)} disabled={!!spinning[active] || solved}>
                {results.length ? t('rooms.roulette.investigation.spinAgain') : t('rooms.roulette.spin')}
              </button>
            )}
            {shopOpen && (
              <div className="rc-shop-offer panel fade-in" role="status" aria-labelledby="rc-shop-title">
                <span className="chip warn">{t('rooms.roulette.investigation.shop.badge')}</span>
                <h3 id="rc-shop-title">{t('rooms.roulette.investigation.shop.title')}</h3>
                <div className="rc-coupon">{t('rooms.roulette.investigation.shop.coupon')}</div>
              </div>
            )}
            {results.length > 0 && wheel.retryBait && !spinning[active] && !verified[active] && (
              <div className="rc-shop-offer rc-retry-offer panel fade-in" role="status">
                <p>{t('rooms.roulette.investigation.retryBait', { result: resultLabel })}</p>
              </div>
            )}
          </div>
          <section className="rc-case panel scene-scroll" aria-live="polite">
            {verified[active] ? (
              <>
                <h3 className="accent-green">{t('rooms.roulette.investigation.correct')}</h3>
                <p>{feedbackText}</p>
                {checkedCount === WHEELS.length
                  ? <GateButton gate={feedback} className="btn-green" disabled={solved} onMouseDown={preventFocusScroll} onClick={() => {
                    track('viewed', OBJ.rouletteFeedback(wheelNo(active)), { node: node.id })
                    finish()
                  }}>{t(challenges ? 'challenges.finish' : 'rooms.roulette.investigation.finish')}</GateButton>
                  : <GateButton gate={feedback} className="btn-cyan" onMouseDown={preventFocusScroll} onClick={() => {
                    track('viewed', OBJ.rouletteFeedback(wheelNo(active)), { node: node.id })
                    setActive(WHEELS.find((w) => !verified[w.id]).id)
                  }}>{t('rooms.roulette.investigation.next')}</GateButton>}
              </>
            ) : (
              <>
                <p className="rc-observe">{t('rooms.roulette.investigation.observe', { count: MIN_SPINS })}</p>
                {results.length > 0 && (
                  <div className="rc-history">
                    <b>{t('rooms.roulette.investigation.historyLabel', { n: results.length })}</b>
                    <ol>
                      {results.map((result, index) => (
                        <li key={index}>{wheelText(active, 'segments')[result]}</li>
                      ))}
                    </ol>
                  </div>
                )}
                {results.length >= MIN_SPINS && !spinning[active] && (
                  <>
                    <div className="rc-verdicts">
                      {['rigged', 'fair'].map((value) => (
                        <button
                          key={value}
                          className={`btn${verdict === value ? ' rc-verdict-wrong' : ''}`}
                          aria-pressed={verdict === value}
                          aria-invalid={verdict === value}
                          onMouseDown={preventFocusScroll}
                          onClick={() => chooseVerdict(value)}
                        >
                          {t(`rooms.roulette.investigation.verdicts.${value}`)}
                        </button>
                      ))}
                    </div>
                    {errors[active] && <p className="rc-error" role="alert">{t('rooms.roulette.investigation.retry')}</p>}
                  </>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </RoomFrame>
  )
}
