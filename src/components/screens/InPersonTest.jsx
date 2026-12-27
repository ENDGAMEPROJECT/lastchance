import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useGame } from '../../game/GameContext.jsx'
import { useT } from '../../i18n/index.jsx'
import { passedPosttest } from '../../game/posttestOutcome.js'
import { track, OBJ, EXT } from '../../game/xapi.js'
import { testItem, optionSlug } from '../../game/testItems.js'
import DialogNav from './DialogNav.jsx'
import CloseButton from '../CloseButton.jsx'
import PhoneAd from '../PhoneAd.jsx'
import DialogScene, { FollowCharacter } from './DialogScene.jsx'
import './pretest.css'
import { DEBUG, settings } from '../../game/settings.js'
import { SCENE_SIZE } from '../../game/characters.js'

/* Typewriter pacing lives in settings.typewriter so the narrated screens
   stay in step with each other; a line's reading time is its typing time
   plus the hold, so it always finishes.

   The hold is read per line rather than destructured here: it follows the
   room's reading-waits setting, which arrives with the content bundle after
   this module has been evaluated. */
const LETTER_MS = settings.typewriter.letterMs
const holdMs = () => settings.typewriter.holdMs

// The speech band sits 30px above the bottom (pretest.css). Lifting it by the
// answer panel's top edge (its own bottom offset + height) minus that puts it
// right on the panel; ASK_GAP adds clear air between the two.
const SPEECH_BOTTOM = 30
const ASK_GAP = 16

// How long a speech bubble / the answer panel takes to fade out (matches pretest.css).
const FADE_MS = 350

/* A pose's phone outline ([[x, y], …] in scenery px) as the phone button
   needs it: placed over its bounding box (in % of the scene, like the CSS
   for the neutral art), with that box as the SVG viewBox. */
function phoneOutline(points) {
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const [x0, y0] = [Math.min(...xs) - 2, Math.min(...ys) - 2]
  const [w, h] = [Math.max(...xs) + 2 - x0, Math.max(...ys) + 2 - y0]
  const [W, H] = SCENE_SIZE
  return {
    d: `M${points.map(([x, y]) => `${x} ${y}`).join(' L')} Z`,
    viewBox: `${x0} ${y0} ${w} ${h}`,
    style: { left: `${(x0 / W) * 100}%`, top: `${(y0 / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%` },
  }
}

/* Shared scene for the diagnostic conversations and the post-test review.
   `intro`: optional opening exchange [{ who: 'friend'|'player', text }] played
   before the first question instead of `script.opening` (post-test). Its last
   friend line stays up as the prompt over the options — and is the prompt again
   when a retry skips the intro (`skipOpening`). `mastery`: replies to each
   answer react to it (post-test: positive/negativeFeedback; otherwise why/nudge).
   Intro lines may carry a `pose` (emotion art for the speaker); `replyPose` is
   the player's pose once they start answering. Each character keeps the pose
   of their latest line while listening; `endingPose(passed)` sets the
   player's pose (null = neutral) during the friend's ending line.
   `posesAt({ phase, round, answered })` → { player?, friend? }: poses set by
   the point in the conversation (pre-test), applied over the above.
   `phoneAction` ({ label, onClick }): instead of action buttons, the last line
   turns the phone into the way forward — a big glow, lit while that line is
   said (the player's endingYou names the phone, so the cue is in the text).
   `quietPhone`: the phone stays unlit and only highlights under the pointer
   (post-test, where it is optional rather than a step to take). */
export default function InPersonTest({ script: p, intro, replyPose, endingPose, posesAt, phoneAction, quietPhone = false, mastery = false, actions = [], requirePhoneView = true, assessment = false, questionIndices, skipOpening = false, assessmentEnding, onComplete }) {
  const { reducedMotion, narrative } = useGame()
  const t = useT()
  const friend = narrative.friend
  const allRounds = t('story.rounds')
  const rounds = questionIndices ? questionIndices.map((index) => allRounds[index]) : allRounds
  const hasIntro = Array.isArray(intro) && intro.length > 0
  const introPrompt = hasIntro ? [...intro].reverse().find((l) => l.who === 'friend')?.text || '' : ''
  const [phase, setPhase] = useState(skipOpening ? 'options' : hasIntro ? 'intro' : 'opening')
  const [introIndex, setIntroIndex] = useState(0)
  const [round, setRound] = useState(0)
  const [answer, setAnswer] = useState(null)
  const [answers, setAnswers] = useState([])
  // The option just clicked: the panel fades out before the reply starts.
  const [choosing, setChoosing] = useState(null)
  const chooseTimer = useRef(0)
  const [prompt, setPrompt] = useState(hasIntro ? introPrompt : p.opening)
  const completed = useRef(false)
  // Option keys picked this pass, in question order — the aggregate
  // statement's result.response (the per-question rows carry the detail).
  const chosenKeys = useRef([])
  const [phoneOpen, setPhoneOpen] = useState(false)
  const [phoneViewed, setPhoneViewed] = useState(false)
  // Highlight strength only: strong pulse until the phone is clicked, then a
  // soft border pulse (independent of requirePhoneView, so post-test too).
  const [phoneClicked, setPhoneClicked] = useState(false)
  const needsPhoneView = requirePhoneView && !phoneViewed
  const phoneRef = useRef(null)
  const closeRef = useRef(null)
  const returnFocusRef = useRef(false)
  const speechClock = useRef({ key: '', elapsed: 0 })
  const readKeys = useRef(new Set()) // lines already read: coming Back shows them complete
  const [speechProgress, setSpeechProgress] = useState({ key: '', elapsed: 0 })
  const playerSpeaking = ['reply', 'endingYou'].includes(phase) || (phase === 'intro' && intro[introIndex].who === 'player')
  // By ID, not by display name: a translation may rename the characters.
  const miaSpeaking = (playerSpeaking ? narrative.character : narrative.friendId) === 'mia'
  const posed = Boolean(replyPose || endingPose || posesAt) || (hasIntro && intro.some((l) => l.pose))
  const poses = { player: null, friend: null }
  if (hasIntro && !skipOpening) {
    intro.slice(0, phase === 'intro' ? introIndex + 1 : intro.length).forEach((l) => { poses[l.who] = l.pose || null })
  }
  if (replyPose && answers.length > 0) poses.player = replyPose
  if (endingPose && phase === 'endingFriend') poses.player = endingPose(passedPosttest(answers, rounds.length))
  if (posesAt) Object.assign(poses, posesAt({ phase, round, answered: answers.length }))
  /* The friend's phone: traced on the neutral art (CSS), or on the pose's own
     outline when the pose holds it elsewhere; hidden for a pose without one. */
  const friendPose = poses.friend
    ? narrative.schoolScene.characters.find((c) => c.role === 'friend')?.poses[poses.friend]
    : null
  const posePhone = friendPose?.phone ? phoneOutline(friendPose.phone) : null
  // Post-test (assessment) reacts with positive/negativeFeedback; other mastery
  // passes keep the explanatory why/nudge.
  const masteryReply = () => assessment
    ? (answer.correct ? rounds[round].positiveFeedback : rounds[round].negativeFeedback)
    : (answer.correct ? rounds[round].why : rounds[round].nudge)
  /* Post-test only: after the friend's feedback, a round may carry a
     followUpQuestion ("Alright, what else?") — the friend asks it before the
     next question, so the player's next answer reads as a reply to it. Skipped
     on the last question of a pass (nothing follows it). */
  const followUp = assessment && round < rounds.length - 1 ? rounds[round]?.followUpQuestion : undefined
  const line = ['opening', 'options'].includes(phase) ? prompt
    : phase === 'intro' ? intro[introIndex].text
    : phase === 'reply' ? answer.text
    : phase === 'response' ? (mastery ? masteryReply() : p.responses[round])
    : phase === 'followUp' ? followUp
    : phase === 'endingFriend' ? (assessmentEnding ? assessmentEnding(passedPosttest(answers, rounds.length)) : p.endingFriend)
    : phase === 'endingYou' ? p.endingYou : ''
  const speechKey = `${mastery}:${phase}:${round}:${introIndex}:${line}`
  // Lines clear briskly while still leaving ~260 wpm to read.
  const readingTime = line.length * LETTER_MS + holdMs() // type it out, then hold
  const elapsed = speechProgress.key === speechKey ? speechProgress.elapsed : 0

  const speechReady = phase === 'options' || elapsed >= readingTime
  const visibleLetters = reducedMotion || phase === 'options' ? line.length : Math.floor(elapsed / LETTER_MS)
  const lastPhase = p.endingYou ? 'endingYou' : 'endingFriend'
  const atEnd = phase === lastPhase && speechReady
  const showActions = atEnd && actions.length > 0
  // The last line points at the phone, so it lights up as soon as it starts.
  const phonePortal = Boolean(phoneAction) && phase === lastPhase

  const showOptions = phase === 'options' && !needsPhoneView
  // While the player must answer, the bubble slides up to make room below it —
  // by exactly the answer panel's height, which varies with the options' text.
  const asking = showOptions || showActions
  const [choicesEl, setChoicesEl] = useState(null)
  const [askShift, setAskShift] = useState(null)
  useLayoutEffect(() => {
    if (!choicesEl) return
    // offsetHeight is in design px (ignores the stage's scale transform).
    const measure = () => setAskShift(parseFloat(getComputedStyle(choicesEl).bottom) + choicesEl.offsetHeight - SPEECH_BOTTOM + ASK_GAP)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(choicesEl)
    return () => observer.disconnect()
  }, [choicesEl])
  // Lines don't advance on their own: once the reading time is over, Next
  // shows. Back re-shows the previous line of the current stretch, but never
  // undoes an answer (the player's reply and the opening have no Back).
  const hasNextLine = !(phase === 'options' || phase === 'endingYou' || (phase === 'opening' && needsPhoneView)
    || (phase === 'endingFriend' && !p.endingYou && !assessment))
  const canNext = speechReady && !phoneOpen && hasNextLine
  const prevPhase = phase === 'intro' && introIndex > 0 ? 'intro'
    : phase === 'response' ? 'reply'
    : phase === 'followUp' ? 'response'
    : phase === 'endingFriend' && answer ? (mastery ? 'response' : 'reply')
    : phase === 'endingYou' ? 'endingFriend'
    : null
  const leaving = Boolean(choosing)

  function choose(option) {
    if (choosing) return
    const commit = () => {
      setChoosing(null)
      setAnswer(option)
      // One statement per question. `questionIndices` means a post-test retry
      // is only re-asking some questions, so map back to the real position in
      // the bank — otherwise a retry would report as the first item again.
      const qIndex = questionIndices ? questionIndices[round] : round
      const item = testItem(qIndex)
      const answer = optionSlug(qIndex, option.k)
      chosenKeys.current[qIndex] = answer
      track('answered', assessment ? OBJ.posttestQ(item) : OBJ.pretestQ(item), {
        node: assessment ? 'posttest' : 'pretest',
        // The reasoning the player picked, not its on-screen letter (letters
        // move if options are reordered). The letter is kept as an extension.
        response: answer,
        success: option.correct === true,
        resultExt: { [EXT.optionKey]: option.k },
      })
      setAnswers((previous) => {
        const next = [...previous]
        next[round] = option.correct === true
        return next
      })
      setPhase('reply')
    }
    if (reducedMotion) return commit()
    setChoosing(option)
    chooseTimer.current = window.setTimeout(commit, FADE_MS)
  }

  useEffect(() => () => window.clearTimeout(chooseTimer.current), [])

  function closePhone() {
    // Opening the phone is reported; closing it was not, so the log showed a
    // phone that was opened and never put down.
    track('closed', OBJ.phone(), { node: assessment ? 'posttest' : 'pretest' })
    setPhoneOpen(false)
  }

  // Reserve reading time for each turn. Inspecting the phone or hiding the
  // browser tab pauses this clock, so no dialogue is skipped offscreen.
  useEffect(() => {
    if (speechClock.current.key !== speechKey) {
      speechClock.current = { key: speechKey, elapsed: readKeys.current.has(speechKey) ? readingTime : 0 }
      setSpeechProgress(speechClock.current)
    }
    if (phase === 'options' || phoneOpen || speechClock.current.elapsed >= readingTime) return
    const timer = window.setInterval(() => {
      if (document.hidden) return
      const next = Math.min(readingTime, speechClock.current.elapsed + 50)
      speechClock.current = { key: speechKey, elapsed: next }
      setSpeechProgress(speechClock.current)
      if (next >= readingTime) {
        window.clearInterval(timer)
        readKeys.current.add(speechKey)
      }
    }, 50)
    return () => window.clearInterval(timer)
  }, [speechKey, readingTime, phase, phoneOpen])

  useEffect(() => {
    if (phoneOpen) {
      returnFocusRef.current = true
      closeRef.current?.focus({ preventScroll: true })
    } else if (returnFocusRef.current) {
      returnFocusRef.current = false
      phoneRef.current?.focus({ preventScroll: true })
    }
  }, [phoneOpen])

  function goPrev() {
    if (prevPhase === 'intro') setIntroIndex((i) => i - 1)
    else if (prevPhase) setPhase(prevPhase)
  }

  // Next: move on from the current line (only offered once it has been read).
  function goNext() {
    if (!canNext) return
    /* Reading through the conversation was invisible: only the answers were
       reported, so there was no way to see how long a player spent on the
       setup or whether they stepped back and forth through it. The response
       names the line being left, which is what makes the trail followable. */
    track('experienced', assessment ? OBJ.posttest() : OBJ.pretest(), {
      node: assessment ? 'posttest' : 'pretest',
      response: `next;${phase}${phase === 'intro' ? `;${introIndex}` : ''}`,
    })
    if (assessment && onComplete && phase === 'endingFriend') {
      if (!completed.current) {
        completed.current = true
        onComplete(answers)
      }
      return
    }
    if (phase === 'intro') {
      if (introIndex < intro.length - 1) setIntroIndex((i) => i + 1)
      else setPhase('options')
    } else if (phase === 'opening') {
      if (needsPhoneView) return
      setPhase('options')
    } else if (phase === 'reply') {
      if (mastery) setPhase('response')
      else if (round === rounds.length - 1) setPhase('endingFriend')
      else if (p.responses[round]) setPhase('response')
      else {
        setRound((value) => value + 1)
        setPhase('options')
      }
    } else if (phase === 'response') {
      if (mastery && !assessment && !answer.correct) { setPrompt(line); setPhase('options') }
      else if (round === rounds.length - 1) { setPrompt(line); setPhase('endingFriend') }
      else if (followUp) setPhase('followUp') // the prompt becomes the follow-up question instead
      else {
        setPrompt(line)
        setRound((value) => value + 1)
        setPhase('options')
      }
    } else if (phase === 'followUp') {
      // The question stays up as the prompt over the next round's options.
      setPrompt(line)
      setRound((value) => value + 1)
      setPhase('options')
    } else if (phase === 'endingFriend' && p.endingYou) setPhase('endingYou')
  }

  return (
    <div className="scene pretest-scene">
      <div className="pretest-content" inert={phoneOpen ? '' : undefined}>
        <div className="pretest-art">
          <DialogScene scene={narrative.schoolScene} speaker={playerSpeaking ? 'player' : 'friend'} poses={posed ? poses : undefined} />
          {/* Darkens the scene while the player has to answer (below the phone). */}
          <div className={`pretest-shade ${asking || phonePortal ? 'is-on' : ''}`} aria-hidden="true" />
          {/* The friend holds the phone: it zooms with them while they talk. */}
          <FollowCharacter scene={narrative.schoolScene} role="friend" speaker={playerSpeaking ? 'player' : 'friend'} pose={poses.friend}>
            <button
              ref={phoneRef}
              type="button"
              className={`pretest-phone ${narrative.character === 'max' ? 'phone-mia' : ''} ${phoneClicked ? '' : 'is-unseen'} ${asking ? 'is-dimmed' : ''} ${poses.friend && !posePhone ? 'is-away' : ''} ${phonePortal ? 'is-portal' : ''} ${quietPhone ? 'is-quiet' : ''}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={phonePortal ? () => {
                if (!assessment && !completed.current) {
                  completed.current = true
                  const picked = chosenKeys.current.filter(Boolean)
                  const right = answers.filter((ok) => ok === true).length
                  track('answered', OBJ.pretest(), {
                    node: 'pretest',
                    // Readable per-item outcome: which answer, and was it right.
                    response: picked.map((a, i) => `${testItem(i).slug}=${a}:${answers[i] ? 1 : 0}`).join(';'),
                    success: right === rounds.length,
                    scaled: rounds.length ? right / rounds.length : 0,
                    completion: true,
                  })
                }
                phoneAction.onClick()
              } : () => {
                setPhoneClicked(true)
                setPhoneOpen(true)
                track('opened', OBJ.phone(), { node: assessment ? 'posttest' : 'pretest' })
              }}
              aria-label={phonePortal ? phoneAction.label : t('story.product.offerLabel')}
              title={phonePortal ? phoneAction.label : t('story.product.offerLabel')}
              aria-haspopup={phonePortal ? undefined : 'dialog'}
              style={posePhone?.style}
            >
              <svg className="pretest-phone-light" viewBox={posePhone ? posePhone.viewBox : narrative.character === 'max' ? '1008 418 96 108' : '648 496 108 100'} aria-hidden="true">
                {/* Trace only the exposed handset; the fingers stay unlit. */}
                <path d={posePhone ? posePhone.d : narrative.character === 'max'
                  ? 'M1017 434 Q1014 429 1022 428 L1058 425 Q1064 425 1067 432 L1085 479 C1074 478 1052 482 1037 486 L1036 482 L1053 473 Q1061 468 1058 464 Q1057 461 1053 463 C1045 464 1036 468 1029 471 Z M1041 498 C1057 493 1076 490 1086 488 L1089 493 C1072 493 1052 500 1041 504 Z M1048 518 C1062 510 1081 507 1093 502 L1095 507 Q1097 514 1090 515 L1080 515 L1075 513 C1065 513 1057 517 1048 518 Z'
                  : 'M676 548 L699 509 Q703 502 710 503 L742 505 Q750 506 747 514 L729 541 C721 538 710 533 704 535 Q698 536 699 542 Q699 547 706 550 L718 555 L718 560 C704 555 689 551 676 548 Z M666 560 C679 564 694 571 705 576 L702 578 C690 573 676 568 663 564 Z M657 575 C663 578 671 581 678 584 L660 582 Q654 581 655 577 Z'} />
              </svg>
            </button>
          </FollowCharacter>
        </div>

        {/* Keyed by speaker + text: a new line remounts (fades in); the same
            line flowing into the options stays mounted and just slides up. */}
        <div
          key={`${playerSpeaking}:${line}`}
          className={`pretest-speech ${miaSpeaking ? 'is-mia' : 'is-max'} ${asking ? 'is-asking' : ''} ${leaving ? 'is-leaving' : ''}`}
          style={askShift != null ? { '--ask-shift': `${askShift}px` } : undefined}
          aria-label={playerSpeaking ? t('story.you') : friend}
        >
          <div className="pretest-speech-name" data-text={playerSpeaking ? narrative.player : friend} aria-hidden="true">{playerSpeaking ? narrative.player : friend}</div>
          <p className="pretest-line" aria-label={line} aria-live="polite" aria-atomic="true">
            <span aria-hidden="true">
              <span className="pretest-line-visible">{line.slice(0, visibleLetters)}</span>
              <span className="pretest-line-pending">{line.slice(visibleLetters)}</span>
            </span>
          </p>
          {/* Bottom rule doubles as the reading-time line. */}
          <span className="pretest-reading-track" aria-hidden="true">
            <span className="pretest-reading-progress" style={{ width: `${speechReady ? 100 : Math.min(100, elapsed / readingTime * 100)}%` }} />
          </span>
          {!asking && !choosing && (
            <DialogNav canPrev={Boolean(prevPhase)} canNext={canNext} onPrev={goPrev} onNext={goNext} />
          )}
        </div>

        {showOptions && (
          <div ref={setChoicesEl} className={`pretest-choices is-${narrative.character} ${choosing ? 'is-leaving' : ''}`}>
            <div className="pretest-choices-tab">{t('story.respondPrompt', { friend })}</div>
            <div className="pretest-options">
              {rounds[round].options.map((option) => (
                <button
                  key={`${round}-${option.k}`}
                  type="button"
                  className={`pretest-option ${choosing === option ? 'is-chosen' : ''}`}
                  disabled={Boolean(choosing)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(option)}
                >
                  <span>{option.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {showActions && (
          <div ref={setChoicesEl} className="pretest-choices pretest-actions">
            {actions.map((action) => (
              <button key={action.label} className={`btn btn-${action.tone}`} onMouseDown={(event) => event.preventDefault()} onClick={() => action.onClick({ passed: passedPosttest(answers, rounds.length) })}>
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {phoneOpen && (
        <div
          className="pretest-phone-view"
          role="dialog"
          aria-modal="true"
          aria-label={t('story.product.offerLabel')}
          onKeyDown={(event) => {
            if (event.key === 'Escape') { event.stopPropagation(); closePhone() }
            if (event.key === 'Tab') { event.preventDefault(); closeRef.current?.focus({ preventScroll: true }) }
          }}
        >
          <PhoneAd variant="phone-with-ad" alt={t('story.product.offerLabel')} onLoad={() => setPhoneViewed(true)} />
          <CloseButton
            ref={closeRef}
            className="pretest-phone-close"
            onMouseDown={(event) => event.preventDefault()}
            onClick={closePhone}
          />
        </div>
      )}
    </div>
  )
}
