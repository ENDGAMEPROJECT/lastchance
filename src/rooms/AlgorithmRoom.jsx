import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useGame } from '../game/GameContext.jsx'
import { CODES, ITEMS } from '../game/gameData.js'
import { bgUrl } from '../game/assets.js'
import { DEBUG } from '../game/settings.js'
import { IS_PHONE, useMobileView } from '../game/device.js'
import { useReadingGate } from '../game/readingGate.js'
import { playSound, preloadSound } from '../game/sound.js'
import { useRoomState } from '../game/useRoomState.js'
import { useRoomProgress } from '../game/roomProgress.js'
import { track, OBJ } from '../game/xapi.js'
import { useT } from '../i18n/index.jsx'
import RoomFrame from '../components/RoomFrame.jsx'
import GateButton from '../components/GateButton.jsx'
import { Draggable, DropZone } from '../components/dnd/Dnd.jsx'
import MaxReport from './MaxReport.jsx'
import './AlgorithmRoom.css'

/* PUZZLE 3 — Personalization / the targeting algorithm.
   Phases, driven by `phase` state:
     'door'      → click the keypad mounted on the sealed control-room door.
     'unlock'    → type the 6-digit code off the Data Report.
     'choice'    → the privacy trade-off (personalised ads vs. your data).
     'equations' → the core puzzle: a giant computer solving "targeting
                   equations". Each row combines age + interests + behaviour
                   to output a hand-picked ad. The player fills one blank
                   slot per row from a shared tray.
   Reward: evidence that Max's ad was chosen by an algorithm using his
   age, interests and insecurities. */

/* ---- Phase 'equations' content ------------------------------------------
   Every row has three factor slots and a target ad. Exactly ONE slot per
   row is left blank (`blank: true`) and must be filled from the tray. The
   `tileId` on a blank slot is the id of the tile that correctly fills it. */
/* Columns, in order: 0 = Demographic, 1 = Follows / likes, 2 = Insecurity.
   Each row combines a person's demographic + what they follow + an
   insecurity, which the algorithm turns into an insecurity-exploiting ad. */
/* `xapiName` names the equation for analytics in stable English (its own copy
   is localised). The blank slot's column is the factor being guessed. */
const EQUATION_NAMES = {
  r1: 'Equation 1: Miracle skincare cream',
  r2: 'Equation 2: Muscle-gain supplement',
  r3: 'Equation 3: Baldness cream',
  r4: 'Equation 4: Weight-loss pills',
}

const ROWS = [
  {
    id: 'r1',
    ad: { icon: '🧴' }, // Miracle skincare cream
    slots: [
      { col: 0, icon: '👧' }, // Girl, 13–17
      { col: 1, icon: '💄' }, // Follows beauty influencers
      { col: 2, blank: true, tileId: 't-skin' }, // Insecure about her skin
    ],
  },
  {
    id: 'r2',
    ad: { icon: '🥤' }, // Muscle-gain supplement
    slots: [
      { col: 0, blank: true, tileId: 't-boy' }, // Boy, 15–25
      { col: 1, icon: '🏋️' }, // Follows fitness influencers
      { col: 2, icon: '🦴' }, // Insecure about being skinny
    ],
  },
  {
    id: 'r3',
    ad: { icon: '💊' }, // Baldness cream
    slots: [
      { col: 0, icon: '🧑' }, // Man, 25–35
      { col: 1, icon: '💻' }, // Follows tech channels
      { col: 2, blank: true, tileId: 't-bald' }, // Worried about going bald
    ],
  },
  {
    id: 'r4',
    ad: { icon: '⚖️' }, // Weight-loss pills
    slots: [
      { col: 0, icon: '👩' }, // Woman, 30–45
      { col: 1, blank: true, tileId: 't-diet' }, // Follows diet & lifestyle pages
      { col: 2, icon: '😟' }, // Insecure about her weight
    ],
  },
]

/* The tile pool. Each tile has a `kind` matching one of the three factor
   columns (demographic / follows / insecurity). Per equation, the options are
   drawn from the SAME kind as the blank, so the player must pick the RIGHT
   insecurity/demographic/follow for this exact person — not just the right
   type. Labels live in i18n (rooms.algorithm.tiles.<id>); ids stay stable for
   correctness matching. The four "correct" tiles complete the rows above. */
const TRAY = [
  // ---- correct tiles (one completes each row's blank) ----
  { id: 't-skin', icon: '🫣', kind: 'insecurity' },
  { id: 't-boy', icon: '👦', kind: 'demographic' },
  { id: 't-bald', icon: '🧑‍🦲', kind: 'insecurity' },
  { id: 't-diet', icon: '🥗', kind: 'follows' },
  // ---- demographic distractors ----
  { id: 't-retiree', icon: '🧓', kind: 'demographic' },
  { id: 't-tween', icon: '🧒', kind: 'demographic' },
  { id: 't-gran', icon: '👵', kind: 'demographic' },
  { id: 't-dad', icon: '🧔', kind: 'demographic' },
  // ---- follows distractors ----
  { id: 't-pets', icon: '🐶', kind: 'follows' },
  { id: 't-gamer', icon: '🎮', kind: 'follows' },
  { id: 't-cook', icon: '🍳', kind: 'follows' },
  { id: 't-travel', icon: '✈️', kind: 'follows' },
  // ---- insecurity distractors ----
  { id: 't-money', icon: '💸', kind: 'insecurity' },
  { id: 't-lonely', icon: '😔', kind: 'insecurity' },
  { id: 't-height', icon: '📏', kind: 'insecurity' },
  { id: 't-teeth', icon: '😬', kind: 'insecurity' },
]

/* Column index → tile kind (matches the `cols` i18n order). */
const COL_KIND = ['demographic', 'follows', 'insecurity']
/* Final screen (desktop): the profile text appears BESIDE the report once the
   report's ~3.3s boot-up has played. On mobile there is no timer: a Next
   button under the report replaces it with the profile panel. */
const PROFILE_DELAY_MS = 3500

/* The door background's own 1372×768 pixel space, cover-fitted ("slice") over
   the scene exactly like the background image, so a hotspot placed in image px
   lands on the pictured keypad. Plain HTML + transform — an SVG foreignObject
   button isn't reliably hit-testable under the stage's scale (Safari). */
const DOOR_ART = { w: 1372, h: 768 }
function DoorKeypadMap({ children }) {
  const ref = useRef(null)
  const [fit, setFit] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    // client sizes are layout px, unaffected by the stage's scale transform
    const measure = () => setFit(Math.max(el.clientWidth / DOOR_ART.w, el.clientHeight / DOOR_ART.h))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className="ar-door-keypad-map" ref={ref}>
      <div
        className="ar-door-keypad-art"
        style={{ transform: `scale(${fit})`, visibility: fit ? undefined : 'hidden' }}
      >
        {children}
      </div>
    </div>
  )
}

export default function AlgorithmRoom({ node }) {
  const { completeRoom, addEvidence, narrative, setHintStep, mode } = useGame()
  const t = useT()
  /* Progress, not UI: these five survive a refresh, so a player who has
     already opened the door and started the equations comes back to them
     rather than to the keypad. The half-typed code and the access light
     are deliberately transient — a code in flight is not progress. */
  const [phase, setPhase] = useRoomState('algorithm.phase', 'door') // 'door' | 'unlock' | 'choice' | 'equations'
  const [solved, setSolved] = useRoomState('algorithm.solved', false)
  // Hints follow the stage: the door code first, then the targeting engine.
  useEffect(() => {
    setHintStep(phase === 'door' || phase === 'unlock' ? 'code' : 'engine')
  }, [phase, setHintStep])

  /* ----- phase 'unlock' state ----- */
  const [code, setCode] = useState('')
  const [status, setStatus] = useState('idle') // 'idle' | 'wrong' | 'ok' — the access light

  /* ----- phase 'choice' state ----- */
  const [choice, setChoice] = useRoomState('algorithm.choice', null) // 'A' | 'B' | null

  /* ----- phase 'equations' state (one equation at a time) ----- */
  const [step, setStep] = useRoomState('algorithm.step', 0) // current equation index; ROWS.length = the profile
  const [placements, setPlacements] = useRoomState('algorithm.placements', {}) // rowId -> tileId placed in its blank slot
  const [wrongFlash, setWrongFlash] = useState(false) // transient wrong-tile feedback
  useRoomProgress(`${phase}|${step}`) // door → keypad → choice → each solved equation


  const tileById = useMemo(() => Object.fromEntries(TRAY.map((tile) => [tile.id, tile])), [])
  const blankSlot = (row) => row.slots.find((s) => s.blank)

  // Feedback can't be skipped: each equation's lesson and the final profile
  // keep their button disabled and filling until they've had time to be read.
  const currentRow = ROWS[step]
  // Final screen: Max's report shows first. Desktop: the profile text + button
  // fade in beside it after PROFILE_DELAY_MS. Mobile (≤ the CSS breakpoint):
  // the player taps Next under the report, which swaps it for the profile.
  const mobileView = useMobileView()
  const atFinal = phase === 'equations' && !currentRow
  const [profileOpen, setProfileOpen] = useState(false)
  useEffect(() => {
    if (!atFinal) return setProfileOpen(false)
    if (mobileView) return // opened by the Next button instead
    const timer = window.setTimeout(() => setProfileOpen(true), PROFILE_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [atFinal, mobileView])
  const lesson = useReadingGate(currentRow ? t(`rooms.algorithm.rows.${currentRow.id}.feedbackLesson`) : '',
    phase === 'equations' && !!currentRow && placements[currentRow.id] === blankSlot(currentRow).tileId, 5000)
  const profile = useReadingGate(
    ['P1', 'B1', 'P2', 'B2', 'P3', 'B3', 'P4'].map((part) => t(`rooms.algorithm.equations.profile${part}`, { friend: narrative.friend })),
    atFinal && profileOpen) // the reading wait starts when the popover appears

  /* Per-equation options: the correct tile + up to four SAME-CATEGORY
     distractors, arranged deterministically so the answer isn't always in the
     same spot and it isn't pure process-of-elimination. */
  const OPTIONS_BY_ROW = useMemo(() => {
    const OPTION_TOTAL = 5
    const map = {}
    ROWS.forEach((row, i) => {
      const blank = row.slots.find((s) => s.blank)
      const kind = COL_KIND[blank.col]
      const correct = blank.tileId
      const pool = TRAY.filter((tl) => tl.kind === kind && tl.id !== correct).map((tl) => tl.id)
      const k = i % pool.length
      const rotated = pool.slice(k).concat(pool.slice(0, k))
      const opts = [correct, ...rotated.slice(0, OPTION_TOTAL - 1)]
      // vary where the correct answer sits
      if (i % 2 === 0) opts.reverse()
      else { const c = opts.shift(); opts.splice(Math.min(2, opts.length), 0, c) }
      map[row.id] = opts
    })
    return map
  }, [])

  /* ---- unlock handlers ---- */
  // Feedback is a light + a sound, not words: green chime → unlock; red buzz → deny.
  // The code is checked as soon as the sixth digit goes in; a wrong code shakes
  // briefly with its digits visible, then clears itself for the next try.
  const clearTimer = useRef(null)
  useEffect(() => () => window.clearTimeout(clearTimer.current), [])
  // The keypad's own sounds, warmed with the room so the first press is instant.
  useEffect(() => {
    preloadSound('keypad_beep.mp3')
    preloadSound('keypad_ok.mp3')
    preloadSound('keypad_nok.mp3')
    preloadSound('open_door.mp3') // the door swinging open once the code lands
    // One sound per OUTCOME, nothing on the bare drop: a press sound layered
    // under the verdict just doubled up, since both came from the same batch.
    preloadSound('button_correct.mp3')
  }, [])

  function checkCode(entry) {
    const right = entry === CODES.algorithmRoom
    track('submitted', OBJ.roomCode(), {
      node: node.id, response: entry, success: right, completion: right,
    })
    if (right) {
      setStatus('ok')
      playSound('keypad_ok.mp3')
      // The code is accepted, then the door actually opens — so the door sound
      // lands on that transition, not on the earlier tap that only brought the
      // keypad up (nothing opens at that point).
      window.setTimeout(() => {
        playSound('open_door.mp3')
        setPhase('choice')
      }, 850)
    } else {
      playSound('keypad_nok.mp3')
      setStatus('wrong')
      clearTimer.current = window.setTimeout(() => setCode(''), 700)
    }
  }

  /* DEBUG ONLY: jump past the sealed door and its keypad. Deliberately fires no
     `submitted` statement for the code — skipping it is not solving it, and a
     debug shortcut must not put answers it never earned into the LRS. */
  function skipKeypadForDebug() {
    if (!DEBUG) return
    window.clearTimeout(clearTimer.current)
    setStatus('idle')
    setCode('')
    setPhase('choice')
  }

  function pressKey(k) {
    if (status === 'ok' || code.length === 6) return // locked while a full code is being judged
    // The pad was silent to type on. playSound restarts the one cached element,
    // so fast typing retriggers the beep rather than layering copies of it.
    playSound('keypad_beep.mp3')
    setStatus('idle') // clear the red light on the next keypress
    if (k === 'C') setCode('')
    else if (k === '⌫') setCode(code.slice(0, -1))
    else {
      const next = code + k
      setCode(next)
      if (next.length === 6) checkCode(next)
    }
  }

  /* Physical keyboard: on the keypad screen, digits (top row or numpad) type,
     Backspace erases and Delete clears, exactly like clicking the pad. The
     pressed key flashes with its click look (is-pressed), as on the Influencer
     decoder. Only while the pad is really in front of the player: not behind
     a window (the Data Report in the Bag, the hints), and not while the
     challenges panel keeps this room mounted but hidden. A ref keeps the
     listener on the latest handlers. */
  const keypadRef = useRef(null)
  const [pressedKey, setPressedKey] = useState(null)
  const pressTimer = useRef(null)
  useEffect(() => () => window.clearTimeout(pressTimer.current), [])
  const keyHandler = useRef(null)
  keyHandler.current = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const tag = event.target?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || event.target?.isContentEditable) return
    const pad = keypadRef.current
    if (!pad || pad.closest('[inert]') || getComputedStyle(pad).visibility !== 'visible') return
    if (document.querySelector('[aria-modal="true"]')) return
    const k = /^[0-9]$/.test(event.key) ? event.key
      : event.key === 'Backspace' ? '⌫'
        : event.key === 'Delete' ? 'C' : null
    if (!k) return
    event.preventDefault()
    if (event.repeat || status === 'ok' || code.length === 6) return
    pressKey(k)
    setPressedKey(k)
    window.clearTimeout(pressTimer.current)
    pressTimer.current = window.setTimeout(() => setPressedKey(null), 140)
  }
  useEffect(() => {
    if (phase !== 'unlock') return
    const onKey = (event) => keyHandler.current(event)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase])

  /* The Data Report is only needed AT the keypad. Once the door is behind us —
     correct code, or the debug skip — say so, so the bag stops prompting for a
     tool that has nothing left to do. An effect on `phase` rather than a call
     in each branch, so no route out of the door can miss it. */
  useEffect(() => {
    if (phase === 'door' || phase === 'unlock') return
    window.dispatchEvent(new CustomEvent('lastchance:tool-done', { detail: { id: 'dataReport' } }))
  }, [phase])

  /* ---- equations helpers ---- */
  // Drop a tile into the current equation's blank: correct → it locks in and the
  // reflection unlocks; wrong → a red flash + a nudge (tile stays in the tray).
  function handleDrop(row, tileId) {
    if (placements[row.id]) return
    const right = tileId === blankSlot(row).tileId
    track('dropped', OBJ.equation(row.id, EQUATION_NAMES[row.id]), {
      node: node.id, response: tileId, success: right, completion: right,
    })
    if (right) {
      playSound('button_correct.mp3') // the console accepting the factor
      setWrongFlash(false)
      setPlacements((p) => ({ ...p, [row.id]: tileId }))
    } else {
      playSound('wrong.mp3')
      setWrongFlash(true)
      window.setTimeout(() => setWrongFlash(false), 1200)
    }
  }
  // Fires exactly once, when the player logs the evidence after a clean run.
  function finish() {
    track('viewed', OBJ.algoProfile(narrative.friendGender), { node: node.id })
    addEvidence({
      id: 'ev-algo',
      label: t('rooms.algorithm.evidence', { friend: narrative.friend }),
    })
    // RoomFrame awards the Truth Flashlight when the player collects it.
    setSolved(true)
  }

  return (
    <RoomFrame
      node={node}
      showBack={phase !== 'unlock'} // the keypad has its own back arrow there
      bgImage={
        phase === 'door'
          ? bgUrl('algorithm-door.jpg')
          : phase === 'unlock'
            ? bgUrl('algorithm-keypad.jpg')
            : bgUrl('algorithm.png')
      }
      intro={t('rooms.algorithm.intro')}
      solved={solved}
      solvedTitle={t('rooms.algorithm.solvedTitle')}
      solvedText={t('rooms.algorithm.solvedText', { friend: narrative.friend })}
      reward={ITEMS.truthLight}
      onContinue={() => completeRoom(node.id)}
    >
      {/* ================= PHASE: DOOR ================= */}
      {/* Match the background's cover sizing so only its mounted keypad is clickable. */}
      {phase === 'door' && (
        <div className="ar-door-scene fade-in">
          <div className="ar-door-head">
            <p className="ar-prompt">{t('rooms.algorithm.door.prompt')}</p>
          </div>
          <DoorKeypadMap>
            <button
              type="button"
              className={`ar-door-keypad ${IS_PHONE ? 'pulse' : ''}`}
              style={{ '--keypad-image': `url(${bgUrl('algorithm-door.jpg')})` }}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => { track('opened', OBJ.doorKeypad(), { node: node.id }); setPhase('unlock') }}
              aria-label={t('rooms.algorithm.door.action')}
            />
          </DoorKeypadMap>
          {DEBUG && (
            <button type="button" className="btn btn-sm btn-ghost ar-debug-skip"
              onMouseDown={(event) => event.preventDefault()} onClick={skipKeypadForDebug}>
              {'skip keypad'}
            </button>
          )}
        </div>
      )}

      {/* ================= PHASE: UNLOCK ================= */}
      {phase === 'unlock' && (
        <div className="ar-unlock fade-in">
          <button
            type="button"
            className="btn btn-ghost ar-keypad-back"
            aria-label={t('common.back')}
            title={t('common.back')}
            disabled={status === 'ok'}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => { setStatus('idle'); setPhase('door') }}
          >
            <svg viewBox="0 0 32 24" aria-hidden="true" focusable="false">
              <path d="M13 4 5 12l8 8M5 12h23" />
            </svg>
          </button>
          {DEBUG && (
            <button type="button" className="btn btn-sm btn-ghost ar-debug-skip"
              disabled={status === 'ok'}
              onMouseDown={(event) => event.preventDefault()} onClick={skipKeypadForDebug}>
              {'skip keypad'}
            </button>
          )}
          <div className="ar-terminal panel clip panel-glow-cyan">
            <div className="ar-term-head">
              {/* Access light: red on a wrong code, green when it unlocks. */}
              <span className={`ar-access ${status}`} role="status" aria-label={t('rooms.algorithm.unlock.badge')}>
                <span className="ar-access-led" aria-hidden />
              </span>
            </div>

            <p className="game-prompt ar-term-prompt">
              {t('rooms.algorithm.unlock.prompt')}
            </p>

            {/* six-cell display of the code so far */}
            <div className={`ar-code-display ${status === 'wrong' ? 'shake err' : ''} ${status === 'ok' ? 'ok' : ''}`}>
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className={`ar-cell ${code[i] ? 'filled' : ''}`}>
                  {code[i] || ''}
                </span>
              ))}
            </div>

            {/* keypad */}
            <div className="ar-keypad" ref={keypadRef}>
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((k) => (
                <button
                  key={k}
                  className={`ar-key ${k === 'C' || k === '⌫' ? 'alt' : ''} ${pressedKey === k ? 'is-pressed' : ''}`}
                  disabled={status === 'ok'}
                  onClick={() => pressKey(k)}
                >
                  {k}
                </button>
              ))}
            </div>


          </div>
        </div>
      )}

      {/* ================= PHASE: CHOICE ================= */}
      {phase === 'choice' && (
        <div className="ar-choice fade-in">
          <div className="ar-choice-head">
            <p className="game-prompt">
              {t('rooms.algorithm.choice.prompt')}
            </p>
          </div>

          <div className="ar-options">
            <button
              className={`ar-option ${choice === 'A' ? 'picked' : ''}`}
              onClick={() => { track('answered', OBJ.privacyChoice(), { node: node.id, response: 'A', success: false }); setChoice('A') }}
            >
              <div className="ar-opt-tag">{t('rooms.algorithm.choice.optionATag')}</div>
              <div className="ar-opt-icon">🎯</div>
              <div className="ar-opt-text">
                {t('rooms.algorithm.choice.optionABefore')}{' '}
                <b>{t('rooms.algorithm.choice.optionABold')}</b>{' '}
                {t('rooms.algorithm.choice.optionAAfter')}
              </div>
            </button>

            <button
              className={`ar-option ${choice === 'B' ? 'picked' : ''}`}
              onClick={() => { track('answered', OBJ.privacyChoice(), { node: node.id, response: 'B', success: true }); setChoice('B') }}
            >
              <div className="ar-opt-tag">{t('rooms.algorithm.choice.optionBTag')}</div>
              <div className="ar-opt-icon">🛡️</div>
              <div className="ar-opt-text">
                {t('rooms.algorithm.choice.optionBBefore')}{' '}
                <b>{t('rooms.algorithm.choice.optionBBold')}</b>{' '}
                {t('rooms.algorithm.choice.optionBAfter')}
              </div>
            </button>
          </div>

          {/* verdict banner */}
          {choice === 'A' && (
            <div className="banner wrong fade-in">
              <b>{t('rooms.algorithm.choice.wrongTitle')}</b> {t('rooms.algorithm.choice.wrongText')}
            </div>
          )}
          {choice === 'B' && (
            <div className="banner correct fade-in">
              <b>{t('rooms.algorithm.choice.goodTitle')}</b> {t('rooms.algorithm.choice.goodText')}
            </div>
          )}

          {choice && (
            <div className="ar-choice-actions fade-in">
              <span className="dim t-sm">
                {t('rooms.algorithm.choice.afterNote')}
              </span>
              <button className="btn btn-cyan" onClick={() => setPhase('equations')}>
                {t('rooms.algorithm.choice.continue')}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================= PHASE: EQUATIONS (one at a time) ================= */}
      {phase === 'equations' && (
        <div className="ar-eq fade-in">

          {step < ROWS.length ? (() => {
            const row = ROWS[step]
            const placedId = placements[row.id]
            const placed = placedId ? tileById[placedId] : null
            const stepSolved = placedId === blankSlot(row).tileId
            return (
              <div className="ar-step scene-scroll">
                <p className="game-prompt ar-mini-prompt">{t('rooms.algorithm.equations.prompt')}</p>

                {/* The single equation */}
                <div className={`ar-equation ${stepSolved ? 'solved' : ''} ${wrongFlash ? 'wrong' : ''}`}>
                  {row.slots.map((slot, i) => (
                    <Fragment key={slot.col}>
                      <div className="ar-slot-wrap">
                        <span className="ar-col-tag t-xs dim">{t('rooms.algorithm.cols')[slot.col]}</span>
                        {slot.blank ? (
                          <DropZone
                            id={`slot-${row.id}`}
                            accept={['tile']}
                            className={`ar-tile slot ${placed ? 'filled' : 'empty'}`}
                            overClassName="is-over"
                            onDrop={(data) => handleDrop(row, data.tileId)}
                          >
                            {placed ? (
                              <span className="ar-tile-inner">
                                <span className="ar-tile-icon">{placed.icon}</span>
                                <span className="ar-tile-label">{t(`rooms.algorithm.tiles.${placed.id}`)}</span>
                              </span>
                            ) : (
                              <span className="ar-slot-ph">{t('rooms.algorithm.equations.slotPlaceholder')}</span>
                            )}
                          </DropZone>
                        ) : (
                          <div className="ar-tile locked">
                            <span className="ar-tile-icon">{slot.icon}</span>
                            <span className="ar-tile-label">{t(`rooms.algorithm.rows.${row.id}.slots.${slot.col}`)}</span>
                          </div>
                        )}
                      </div>
                      {i < row.slots.length - 1 && <span className="ar-op">+</span>}
                    </Fragment>
                  ))}

                  <span className="ar-op eq">=</span>
                  <div style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    gap: "0.4rem"
                  }}>
                    {/* Title over the result, styled like the column tags over the slots. */}
                    <span className="ar-col-tag t-xs dim" style={{ alignSelf: "center" }}>{t('rooms.algorithm.equations.adTitle')}</span>
                    <div className={`ar-ad ${stepSolved ? 'active' : ''}`}
                      style={{
                        backgroundImage: `url("${bgUrl(`algorithm-room/${row.id}.png`)}")`,
                        backgroundSize: "cover"
                      }}
                    >
                      {/* <span className="ar-ad-icon">{row.ad.icon}</span> */}
                      <span className="ar-ad-label">{t(`rooms.algorithm.rows.${row.id}.ad`)}</span>

                    </div>
                    {stepSolved && <span className="ar-ad-flag">{t('rooms.algorithm.equations.adFlag')}</span>}
                  </div>
                </div>

                {!stepSolved ? (
                  <div className="ar-opts">
                    <div className="ar-opts-hint muted t-sm">{t('rooms.algorithm.equations.dragHint')}</div>
                    <div className="ar-opts-tiles">
                      {OPTIONS_BY_ROW[row.id].map((id) => (
                        <Draggable
                          key={id}
                          id={`opt-${id}`}
                          kind="tile"
                          data={{ tileId: id }}
                          className="ar-tile tray"
                        >
                          <span className="ar-tile-icon">{tileById[id].icon}</span>
                          <span className="ar-tile-label">{t(`rooms.algorithm.tiles.${id}`)}</span>
                        </Draggable>
                      ))}
                    </div>
                    {wrongFlash && <div className="banner wrong shake ar-wrong">{t('rooms.algorithm.equations.wrongHint')}</div>}
                  </div>
                ) : (
                  <section
                    className="ar-feedback panel panel-glow-cyan fade-in"
                    aria-labelledby="ar-feedback-title"
                    aria-live="polite"
                  >
                    <h3 id="ar-feedback-title">{t('rooms.algorithm.equations.feedbackTitle')}</h3>
                    <p id="ar-feedback-lesson" className="ar-feedback-lesson">{t(`rooms.algorithm.rows.${row.id}.feedbackLesson`)}</p>
                    <GateButton
                      gate={lesson}
                      className="btn-cyan"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        track('viewed', OBJ.equationLesson(row.id, EQUATION_NAMES[row.id]), { node: node.id })
                        setStep((current) => current + 1)
                      }}
                    >
                      {step < ROWS.length - 1
                        ? t('rooms.algorithm.equations.nextBtn')
                        : t('rooms.algorithm.equations.lastBtn', { friend: narrative.friend })}
                    </GateButton>
                  </section>
                )}
              </div>
            )
          })() : (
            /* ---------- Final: the reconstructed profile + the lesson ---------- */
            (() => {
              const profileText = (
                <p className={`ar-profile-text t-sm ${mobileView ? '' : 'ar-final-text'}`}>
                  {t('rooms.algorithm.equations.profileP1')} {" "}
                  <b>{t('rooms.algorithm.equations.profileB1', { friend: narrative.friend })}  {" "}</b>
                  {t('rooms.algorithm.equations.profileP2')}  {" "}
                  <b>{t('rooms.algorithm.equations.profileB2')}  {" "}</b>
                  {t('rooms.algorithm.equations.profileP3')}  {" "}
                  <b>{t('rooms.algorithm.equations.profileB3')}</b> {" "}
                  {t('rooms.algorithm.equations.profileP4', { friend: narrative.friend })}
                </p>
              )
              const evidenceBtn = !solved && (
                <GateButton gate={profile} className="btn-green btn-lg" onClick={finish}>
                  {/* Challenges mode: there is no evidence to log, only the puzzle to finish. */}
                  {t(mode === 'challenges' ? 'challenges.finish' : 'rooms.algorithm.equations.logEvidence')}
                </GateButton>
              )
              const report = (
                <div className="ar-term-screen panel clip panel-glow-cyan">
                  <div className="ar-dw-title">{t('rooms.algorithm.equations.terminalTitle')}</div>
                  <MaxReport />
                </div>
              )
              /* Mobile: one screen at a time, nothing stacked — first the
                 report with a Next button under it; Next replaces it with the
                 profile panel (title, text, button). */
              if (mobileView) return (
                <div key={profileOpen ? 'profile' : 'report'} className="ar-final ar-final-mobile scene-scroll fade-in">
                  {!profileOpen ? (
                    <>
                      {report}
                      <button type="button" className="btn btn-cyan btn-lg ar-final-next"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => setProfileOpen(true)}>
                        {t('common.next')}
                      </button>
                    </>
                  ) : (
                    <div className="ar-profile-pop panel clip panel-glow-cyan">
                      <div className="ar-profile">
                        <div className="ar-profile-title">{t('rooms.algorithm.equations.profileTitle')}</div>
                        {profileText}
                      </div>
                      {evidenceBtn}
                    </div>
                  )}
                </div>
              )
              /* Desktop: ONE neon panel (same look as the terminal's), split down
                 the middle by a subtle line — the ad-output terminal on the left
                 (darker), the profile title above its text + button on the right.
                 The right half keeps its space from the start (no layout jump)
                 and fades in after PROFILE_DELAY_MS. */
              return (
                <div className="ar-final ar-final-desktop scene-scroll fade-in">
                  <div className="ar-final-box panel clip panel-glow-cyan">
                    <div className="ar-final-term">
                      <div className="ar-dw-title">{t('rooms.algorithm.equations.terminalTitle')}</div>
                      <MaxReport />
                    </div>
                    <div className={`ar-final-side ${profileOpen ? 'is-open fade-in' : ''}`} aria-hidden={!profileOpen || undefined}>
                      <div className="ar-profile-title ar-final-title">{t('rooms.algorithm.equations.profileTitle')}</div>
                      {profileText}
                      {profileOpen && evidenceBtn}
                    </div>
                  </div>
                </div>
              )
            })()
          )}
        </div>
      )}
    </RoomFrame>
  )
}
