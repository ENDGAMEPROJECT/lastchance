import { useEffect, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useGame, formatTime } from '../game/GameContext.jsx'
import { useT, useI18n, localeName } from '../i18n/index.jsx'
import { bgUrl } from '../game/assets.js'
import { DEBUG, settings } from '../game/settings.js'
import { isMuted, setMuted, playSound, preloadSound } from '../game/sound.js'
import { getHintContext } from '../game/hints.js'
import { track, OBJ, setActorLang } from '../game/xapi.js'
import { useStage } from './Stage.jsx'
import { useRoomState } from '../game/useRoomState.js'
import Modal from './Modal.jsx'
import DataReport from './DataReport.jsx'
import './HUD.css'
import './ChallengesHUD.css'

const MOBILE_QUERY = `(max-width: ${settings.mobile.breakpoint}px)`
// On mobile a first tap only unfolds a HUD button's label; it isn't "opening" it.
// (With a pop-over already open the buttons act on the first tap — see navTap.)
const unfoldTap = (target) => Boolean(target.closest('.hud-m-nav:not(.is-expanded)')) && !document.querySelector('.modal-backdrop')

/* Flags shown beside each language's name in the language picker. */
const FLAGS = { en: '🇬🇧', es: '🇪🇸', fi: '🇫🇮', sr: '🇷🇸' }

/* The "back to the challenges" button's icon: the hub's grid of six. */
function HubIcon() {
  return (
    <svg className="hud-hub-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="4" width="7" height="6" rx="1.5" />
      <rect x="14" y="4" width="7" height="6" rx="1.5" />
      <rect x="3" y="14" width="7" height="6" rx="1.5" />
      <rect x="14" y="14" width="7" height="6" rx="1.5" />
    </svg>
  )
}

/* Desktop-only pointer under a lit-up Bag button: two chevrons bobbing
   up towards it. Colour follows the button's reminder class (see HUD.css). */
function ReminderArrow() {
  return (
    <span className="hud-reminder-arrow" aria-hidden="true">
      <span className="hud-reminder-chevron" />
      <span className="hud-reminder-chevron" />
    </span>
  )
}

/* The challenges mode's top bar (the escape room has its own, HUD.jsx, with
   the timer, map and evidence): hints, the Bag, the way back to the
   challenge panel, the language picker, sound and fullscreen. Same look and
   the same mobile behaviour as HUD.jsx, whose styles it reuses. */
export default function ChallengesHUD() {
  const { screen, activeNodeId, roomStarted, hintStep, inventory, goHub, narrative } = useGame()
  const t = useT()
  const { locale, setLocale, locales } = useI18n()
  const inRoom = screen === 'room'
  const [bagOpen, setBagOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  // Debug (phone): the red corner dot hides/shows every debug control. The
  // class lives on <body> so in-room debug buttons follow it too.
  const [debugHidden, setDebugHidden] = useState(false)
  useEffect(() => {
    document.body.classList.toggle('debug-hidden', debugHidden)
  }, [debugHidden])
  const [bagReminder, setBagReminder] = useState(false)
  const neededItem = { 'influencer-avenue': 'emojiCard', 'algorithm-room': 'dataReport', 'ads-corridor': 'truthLight' }[activeNodeId]
  const needsBag = inRoom && roomStarted && Boolean(neededItem)

  useEffect(() => {
    setBagReminder(false)
    if (!needsBag) return
    let clicks = 0
    let elapsed = false
    let consulted = false
    const remind = () => {
      if (!consulted && elapsed && clicks >= settings.bagReminder.clicks) setBagReminder(true)
    }
    const onClick = (event) => {
      if (event.target.closest('[data-nav="bag"]')) {
        if (unfoldTap(event.target)) return
        consulted = true
        setBagReminder(false)
      } else if (event.target.closest('.room-body') && !event.target.closest('.room-cleared-overlay')) {
        clicks += 1
        remind()
      }
    }
    const timer = window.setTimeout(() => { elapsed = true; remind() }, settings.bagReminder.delayMs)
    document.addEventListener('click', onClick, true)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('click', onClick, true)
    }
  }, [needsBag, activeNodeId])
  const [reportOpen, setReportOpen] = useState(false)
  const [deniedItem, setDeniedItem] = useState(null)
  const [hintsOpen, setHintsOpen] = useState(false)
  const [muted, setMutedState] = useState(isMuted())
  const toggleMute = () => setMutedState(setMuted(!muted))
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement))
  const [fullscreenError, setFullscreenError] = useState(false)

  useEffect(() => {
    const syncFullscreen = () => {
      setFullscreen(Boolean(document.fullscreenElement))
      setFullscreenError(false)
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  const toggleFullscreen = async () => {
    setFullscreenError(false)
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setFullscreenError(true)
    }
  }

  // Hints only help inside a challenge; the panel has no puzzle to hint.
  const hintContext = inRoom ? getHintContext('room', activeNodeId) : null
  const showHints = Boolean(hintContext)

  // Rooms with several stages report the one the player is on (hintStep), and
  // get that stage's hints (hints.room.<room>.steps.<step>). If a stage has no
  // hints in the dictionary yet, the room's general hints are used instead.
  const asList = (key) => {
    const value = t(key)
    if (Array.isArray(value)) return value
    return typeof value === 'string' && value && value !== key ? [value] : []
  }
  const stepSetKey = hintContext && hintStep ? `hints.${hintContext}.steps.${hintStep}` : null
  const hintSetKey = stepSetKey && asList(`${stepSetKey}.items`).length > 0 ? stepSetKey : `hints.${hintContext}`
  // The challenge's steps from its briefing, so they can be re-read in play.
  const howToPlay = inRoom ? asList(`challenges.rooms.${activeNodeId}.steps`) : []
  const hints = hintContext ? asList(`${hintSetKey}.items`) : []
  const hintPrompts = hintContext ? asList(`${hintSetKey}.prompts`) : []

  // Hints open in order, one at a time: each next hint unlocks
  // settings.hints.unlockDelayMs after the previous one was read. Kept per
  // room step (and across a refresh), so leaving and coming back does not
  // reset the wait.
  const [hintLog, setHintLog] = useRoomState('hud.hints', {})
  const hintSeq = `${activeNodeId || screen}|${hintSetKey}`
  const hintEntry = hintLog[hintSeq] || { read: 0, readyAt: 0 }
  const [now, setNow] = useState(() => Date.now())
  // Debug mode skips the wait so every hint can be checked straight away.
  const nextLocked = !DEBUG && hintEntry.read < hints.length && now < hintEntry.readyAt
  useEffect(() => {
    if (!hintsOpen || !nextLocked) return
    setNow(Date.now())
    const tick = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(tick)
  }, [hintsOpen, nextLocked])
  // Which read hints are folded closed. Transient: they reopen with the panel.
  const [foldedHints, setFoldedHints] = useState([])
  useEffect(() => { setFoldedHints([]) }, [hintsOpen, hintSeq])

  const openHint = (index) => {
    if (index < hintEntry.read) {
      // Already read: just fold or unfold it. Not a new event.
      setFoldedHints((current) => (current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index]))
      return
    }
    if (!DEBUG && (index !== hintEntry.read || Date.now() < hintEntry.readyAt)) return
    // Keyed on the node, like every other statement's parent, so hint use
    // joins to the rest of a challenge's activity.
    track('asked', OBJ.hint(xapiNode, index + 1), { node: xapiNode, response: index + 1 })
    setHintLog((log) => ({
      ...log,
      [hintSeq]: { read: Math.max(log[hintSeq]?.read ?? 0, index + 1), readyAt: Date.now() + settings.hints.unlockDelayMs },
    }))
  }

  /* ---- xAPI: HUD panels and settings.
     Driven off state rather than the buttons, because every panel has a
     desktop bar control, a mobile round button AND closePanels() — one effect
     per panel covers all three without triple-reporting. ---- */
  const xapiNode = inRoom ? activeNodeId : 'challenges'
  const hudInit = useRef({ bag: true, hints: true, mute: true, full: true })
  useEffect(() => { preloadSound('bag_open.mp3') }, [])

  useEffect(() => {
    if (hudInit.current.bag) { hudInit.current.bag = false; return }
    // The zipper on the way in only: it is a one-second sound and the bag is
    // opened often, so playing it on close as well would wear thin fast.
    if (bagOpen) playSound('bag_open.mp3')
    track(bagOpen ? 'opened' : 'closed', OBJ.bag(), { node: xapiNode })
  }, [bagOpen])

  useEffect(() => {
    if (hudInit.current.hints) { hudInit.current.hints = false; return }
    track(hintsOpen ? 'opened' : 'closed', OBJ.hints(), { node: xapiNode })
  }, [hintsOpen])

  // No statement for the report modal opening: useItem() already reports
  // `used` for the very same click, so tracking both double-counts one gesture.

  useEffect(() => {
    if (hudInit.current.mute) { hudInit.current.mute = false; return }
    track('updated', OBJ.sound(), { node: xapiNode, response: muted ? 'off' : 'on' })
  }, [muted])

  useEffect(() => {
    if (hudInit.current.full) { hudInit.current.full = false; return }
    track('updated', OBJ.fullscreen(), { node: xapiNode, response: fullscreen ? 'on' : 'off' })
  }, [fullscreen])

  // The game deciding the player looks stuck and lighting up the Bag.
  useEffect(() => {
    if (bagReminder) track('experienced', OBJ.nudge(), { node: xapiNode, response: 'bag' })
  }, [bagReminder])

  const chooseLocale = (code) => {
    setLangOpen(false)
    if (code === locale) return
    setLocale(code)
    setActorLang(code)
    track('selected', OBJ.language(), { node: xapiNode, response: code })
  }

  const itemRoom = { emojiCard: 'influencer-avenue', dataReport: 'algorithm-room', truthLight: 'ads-corridor' }
  const useItem = (item) => {
    if (!inRoom || itemRoom[item.id] !== activeNodeId) {
      // Reaching for a tool where it does not apply: logged as an
      // unsuccessful use, which is more informative than silence.
      track('used', OBJ.reward(item.id), {
        node: xapiNode, response: `${item.id};${xapiNode}`, success: false,
      })
      setDeniedItem(item.id)
      window.setTimeout(() => setDeniedItem(null), 700)
      return
    }
    track('used', OBJ.reward(item.id), { node: activeNodeId, success: true })
    setBagOpen(false)
    if (item.id === 'dataReport') setReportOpen(true)
    else window.dispatchEvent(new CustomEvent('lastchance:use-item', { detail: { id: item.id } }))
  }

  // Mobile (≤ settings.mobile.breakpoint): the top bar is replaced by floating
  // round buttons. Desktop rendering is untouched.
  const { viewportEl } = useStage()
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches)
  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY)
    const sync = () => setMobile(query.matches)
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])
  // On mobile, the right-hand buttons are icon-only: tapping any of them
  // unfolds all of them to show their labels, and a second tap on one opens it.
  // Tapping anywhere else folds them back.
  const [expanded, setExpanded] = useState(false)
  useEffect(() => { setExpanded(false) }, [screen, activeNodeId, mobile])
  useEffect(() => {
    if (!expanded) return
    const fold = (event) => {
      if (!event.target.closest('[data-nav]')) setExpanded(false)
    }
    document.addEventListener('pointerdown', fold, true)
    return () => document.removeEventListener('pointerdown', fold, true)
  }, [expanded])
  // With a pop-over open (e.g. the Bag), a tap acts at once: the buttons are
  // already in view and the player is switching panels.
  const panelOpen = hintsOpen || bagOpen || reportOpen || langOpen
  const navTap = (action) => () => {
    if (!expanded && !panelOpen) return setExpanded(true)
    setExpanded(false)
    action?.()
  }
  // Only one pop-over at a time: opening one closes the others.
  const closePanels = () => { setHintsOpen(false); setBagOpen(false); setReportOpen(false); setLangOpen(false) }
  const openHints = () => { closePanels(); setHintsOpen(true) }
  const openBag = () => { closePanels(); setBagOpen(true) }
  const openLanguages = () => { closePanels(); setLangOpen(true) }
  const backToHub = () => { closePanels(); goHub() }

  const languageLabel = `${t('challenges.language')}: ${localeName(locale)}`

  const mobileHud = (
    <div className="hud-m">
      {/* The side columns are pinned to the screen edges, not the scaled game
          box, so they're portalled out of the stage (into the viewport, which
          a phone may have turned to keep the game landscape): on a long, short phone
          they sit in the letterbox; on a squarer one they overlap the game. */}
      {createPortal(<div className="hud-m-edges is-challenges">
      <div className="hud-m-col hud-m-left">
        {document.fullscreenEnabled && (
          <button
            type="button"
            className="btn btn-ghost hud-m-btn"
            onMouseDown={(event) => event.preventDefault()}
            onClick={toggleFullscreen}
            aria-label={fullscreen ? t('hud.exitFullscreen') : t('hud.enterFullscreen')}
            title={fullscreen ? t('hud.exitFullscreen') : t('hud.enterFullscreen')}
            aria-pressed={fullscreen}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d={fullscreen
                ? 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6'
                : 'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6'} />
            </svg>
          </button>
        )}
        <button
          type="button"
          className="btn btn-ghost hud-m-btn"
          onMouseDown={(event) => event.preventDefault()}
          onClick={toggleMute}
          aria-label={muted ? t('hud.unmuteSound') : t('hud.muteSound')}
          title={muted ? t('hud.unmuteSound') : t('hud.muteSound')}
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <button
          type="button"
          className="btn btn-ghost hud-m-btn hud-m-lang"
          onMouseDown={(event) => event.preventDefault()}
          onClick={openLanguages}
          aria-label={languageLabel}
          title={languageLabel}
        >
          <span className="hud-m-lang-code mono">{locale.toUpperCase()}</span>
        </button>
        {fullscreenError && <span role="alert" className="t-xs hud-m-alert">{t('hud.fullscreenError')}</span>}
      </div>

      <div className="hud-m-col hud-m-right">
        {showHints && (
          <button
            type="button"
            data-nav="hints"
            className={`btn btn-amber hud-hints hud-m-btn hud-m-nav ${expanded ? 'is-expanded' : ''}`}
            onMouseDown={(event) => event.preventDefault()}
            onClick={navTap(openHints)}
            aria-label={t('hud.hints')}
            aria-expanded={expanded}
          >
            {expanded ? t('hud.hints') : '💡'}
          </button>
        )}
        {inRoom && (
          <button
            type="button"
            data-nav="hub"
            className={`btn btn-cyan hud-m-btn hud-m-nav ${expanded ? 'is-expanded' : ''}`}
            onMouseDown={(event) => event.preventDefault()}
            onClick={navTap(backToHub)}
            aria-label={t('challenges.hub')}
            aria-expanded={expanded}
          >
            {expanded ? t('challenges.hub') : <HubIcon />}
          </button>
        )}
        <button
          type="button"
          data-nav="bag"
          className={`btn btn-purple hud-m-btn hud-m-nav ${expanded ? 'is-expanded' : ''} ${bagReminder && !bagOpen ? 'hud-bag-reminder' : ''}`}
          onMouseDown={(event) => event.preventDefault()}
          onClick={navTap(openBag)}
          aria-label={t('hud.bag')}
          aria-expanded={expanded}
        >
          {expanded ? t('hud.bag') : '🎒'}
        </button>
      </div>
      </div>, viewportEl || document.body)}
    </div>
  )

  return (
    <>
      {/* Debug on/off dot (desktop + mobile), pinned to the screen corner. */}
      {DEBUG && createPortal(
        <button type="button" className="hud-m-debug-toggle"
          title={debugHidden ? 'Debug: show debug buttons' : 'Debug: hide debug buttons'}
          aria-pressed={!debugHidden}
          onMouseDown={(event) => event.preventDefault()} onClick={() => setDebugHidden((h) => !h)} />,
        document.body,
      )}
      {mobile ? mobileHud : <header className="hud">
        <div className="hud-left">
          <span className="hud-logo" aria-label={t('hud.logo')}>◉</span>
        </div>

        <div className="hud-right">
          {document.fullscreenEnabled && (
            <button
              type="button"
              className="btn btn-ghost btn-sm hud-fullscreen"
              onMouseDown={(event) => event.preventDefault()}
              onClick={toggleFullscreen}
              aria-label={fullscreen ? t('hud.exitFullscreen') : t('hud.enterFullscreen')}
              title={fullscreen ? t('hud.exitFullscreen') : t('hud.enterFullscreen')}
              aria-pressed={fullscreen}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d={fullscreen
                  ? 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6'
                  : 'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6'} />
              </svg>
            </button>
          )}
          {fullscreenError && <span role="alert" className="t-xs">{t('hud.fullscreenError')}</span>}
          {DEBUG && (
            <span className="hud-debug-group">
              <span className="chip bad hud-debug">🐞 DEBUG</span>
            </span>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm hud-lang"
            onMouseDown={(event) => event.preventDefault()}
            onClick={openLanguages}
            aria-label={languageLabel}
            title={languageLabel}
          >
            <span aria-hidden="true">🌐</span>
            <span className="mono">{locale.toUpperCase()}</span>
          </button>
          {showHints && (
            <button
              className="btn btn-amber btn-sm hud-hints"
              onClick={openHints}
              aria-label={t('hud.hints')}
              title={t('hud.hints')}
            >
              {t('hud.hints')}
            </button>
          )}
          <button
            className="btn btn-ghost btn-sm hud-mute"
            onClick={toggleMute}
            aria-label={muted ? t('hud.unmuteSound') : t('hud.muteSound')}
            title={muted ? t('hud.unmuteSound') : t('hud.muteSound')}
          >
            {muted ? '🔇' : '🔊'}
          </button>
          {inRoom && (
            <button className="btn btn-cyan btn-sm hud-hub" data-nav="hub"
              onClick={backToHub}
              onMouseDown={(event) => event.preventDefault()}>
              <HubIcon />
              {t('challenges.hub')}
            </button>
          )}
          <button className={`btn btn-purple btn-sm ${bagReminder && !bagOpen ? 'hud-bag-reminder' : ''}`} data-nav="bag"
            onClick={openBag}>
            {t('hud.bag')}
            {bagReminder && !bagOpen && <ReminderArrow />}
          </button>
        </div>
      </header>}

      <Modal open={hintsOpen} onClose={() => setHintsOpen(false)} title={t('hints.title')} accent="amber" width={620} className="hud-modal">
        {howToPlay.length > 0 && (
          <div className="hint-instructions panel">
            <div className="eyebrow" style={{ color: 'var(--amber)' }}>{t('challenges.howToPlay')}</div>
            <ol className="hud-steps">
              {howToPlay.map((step, index) => <li key={index}>{step}</li>)}
            </ol>
          </div>
        )}

        {activeNodeId && (
          <div className="hint-target panel">
            <div className="eyebrow" style={{ color: 'var(--cyan)' }}>{t('hints.targetLabel')}</div>
            <h4>{t(`nodes.${activeNodeId}.title`)}</h4>
            <p>{t(`nodes.${activeNodeId}.blurb`)}</p>
          </div>
        )}

        {hintContext && <p className="muted t-sm hints-context">{t(`hints.${hintContext}.context`)}</p>}
        <div className="hints-list">
          {hints.map((hint, index) => {
            const isRead = index < hintEntry.read
            const isOpen = isRead && !foldedHints.includes(index)
            const isNext = index === hintEntry.read
            const isLocked = !DEBUG && !isRead && (!isNext || nextLocked)
            const prompt = hintPrompts[index] || t('hints.defaultPrompt', { number: index + 1 })
            return (
              <div className={`hint-disclosure ${isOpen ? 'is-open' : ''} ${isLocked ? 'is-locked' : ''}`} key={`${hintSeq}-${index}`}>
                <button type="button" className="hint-trigger" onClick={() => openHint(index)}
                  aria-expanded={isOpen} aria-disabled={isLocked || undefined}>
                  <span className="hint-number">{index + 1}</span>
                  <span>{prompt}</span>
                  {isLocked ? (
                    <span className="hint-lock mono" aria-hidden>
                      🔒{isNext && <> {formatTime(Math.ceil((hintEntry.readyAt - now) / 1000))}</>}
                    </span>
                  ) : (
                    <span className="hint-chevron" aria-hidden>{isOpen ? '−' : '+'}</span>
                  )}
                </button>
                {isOpen && <div className="hint-answer">{hint}</div>}
              </div>
            )
          })}
        </div>

      </Modal>

      <Modal open={bagOpen} onClose={() => setBagOpen(false)} title={t('challenges.bagTitle')} accent="purple" width={620} className="hud-modal">
        <p className="muted t-sm bag-hint">{t('challenges.bagHint')}</p>
        <div className="bag-grid">
          {inventory.map((it) => (
            <button
              key={it.id}
              type="button"
              className={`bag-item panel ${it.id === 'dataReport' ? 'bag-item-report' : ''} ${deniedItem === it.id ? 'bag-item-denied' : ''}`}
              onClick={() => useItem(it)}
            >
              <div><img className="bag-icon" src={bgUrl(it.id === 'dataReport' ? narrative.reportImage : it.image)} alt="" /></div>
              <div>
                <div className="bag-name">{t(`items.${it.id}.name`, { friend: narrative.friend })}</div>
                <div className="bag-desc muted t-sm">{t(`items.${it.id}.desc`, { friend: narrative.friend })}</div>
              </div>
            </button>
          ))}
        </div>
      </Modal>

      <Modal open={langOpen} onClose={() => setLangOpen(false)} title={t('challenges.language')} accent="cyan" width={420} className="hud-modal">
        <div className="hud-lang-list">
          {locales.map((code) => (
            <button
              type="button"
              key={code}
              lang={code}
              className={`hud-lang-option ${code === locale ? 'is-current' : ''}`}
              aria-pressed={code === locale}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => chooseLocale(code)}
            >
              <span className="hud-lang-flag" aria-hidden="true">{FLAGS[code]}</span>
              <span className="hud-lang-name">{localeName(code)}</span>
              <span className="hud-lang-code mono" aria-hidden="true">{code.toUpperCase()}</span>
            </button>
          ))}
        </div>
      </Modal>

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title={t('rooms.algorithm.report.modalTitle')} accent="amber" width={960} className="report-modal">
        <DataReport />
      </Modal>
    </>
  )
}
