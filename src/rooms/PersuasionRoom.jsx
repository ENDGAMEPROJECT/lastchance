import { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react'
import { useGame } from '../game/GameContext.jsx'
import { useT } from '../i18n/index.jsx'
import { bgUrl, assetUrl } from '../game/assets.js'
import { playSound, preloadSound } from '../game/sound.js'
import { useRoomProgress } from '../game/roomProgress.js'
import { track, OBJ } from '../game/xapi.js'
import { useRoomState } from '../game/useRoomState.js'
import RoomFrame from '../components/RoomFrame.jsx'
import CloseButton from '../components/CloseButton.jsx'
import { useStage } from '../components/Stage.jsx'
import { useMobileView } from '../game/device.js'
import './PersuasionRoom.css'

/* PUZZLE 4 — Persuasion Lab (free drag-and-drop scene).
   Poster wall on the LEFT, a computer/terminal on the RIGHT, and the
   labelled technique "frames" piled in the CENTRE — freely draggable
   with no gravity (they stay wherever you drop them, overlapping). Drag
   a frame onto the poster it matches: correct → the frame locks on and a
   circle is drawn around the poster's code letter (the first occurrence of
   the per-language letter set in i18n); wrong → the poster flashes red and the
   frame stays put. The circled letters, read left-to-right across the wall,
   spell the terminal password. */

/* Make a poster's words fit the poster.
 *
 * The copy is centred and the poster hides what overflows, so a headline too
 * long for the space loses its top lines — and with them the circled code
 * letter, which is the one thing a player came here to read. Shrinking beats
 * clipping: every word stays on the wall, just smaller.
 */
function useFitPosterText(refs, deps) {
  /* The wall is not on screen when this room mounts — the briefing is — so
     fitting once at mount measures posters that do not exist yet. The render
     calls back as each poster appears. */
  const fitterRef = useRef(null)
  useLayoutEffect(() => {
    const fit = (el) => {
      if (!el) return
      el.style.setProperty('--fit', '1')
      el.classList.remove('is-overflowing')
      /* Stepped, not solved: the text wraps, so height is not a smooth
         function of font size. */
      for (let scale = 1; scale >= 0.42; scale -= 0.06) {
        el.style.setProperty('--fit', String(scale))
        if (el.scrollHeight <= el.clientHeight) break
      }
      /* Copy long enough to beat the floor is pinned to the top rather than
         centred: centring hides the first lines, and the code letter is
         usually among them — losing the end of a sentence is survivable,
         losing the letter is not. */
      if (el.scrollHeight > el.clientHeight) el.classList.add('is-overflowing')
    }
    const fitAll = () => Object.values(refs.current || {}).forEach(fit)
    fitAll()
    /* Measured again once the layout has settled: on the first pass the
       poster can still be the wrong height, the display font may not have
       arrived, and everything "fits" because there is nothing to fit yet. */
    const again = requestAnimationFrame(fitAll)
    document.fonts?.ready?.then(fitAll).catch(() => {})
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(fitAll) : null
    Object.values(refs.current || {}).forEach((el) => el && observer?.observe(el))
    window.addEventListener('resize', fitAll)
    fitterRef.current = { fit, fitAll, observer }
    return () => {
      cancelAnimationFrame(again)
      observer?.disconnect()
      window.removeEventListener('resize', fitAll)
      fitterRef.current = null
    }
  }, deps)

  /* Called by the render when a poster element appears or changes. */
  return (el) => {
    if (!el || !fitterRef.current) return
    fitterRef.current.observer?.observe(el)
    requestAnimationFrame(() => fitterRef.current?.fit(el))
  }
}

const POSTERS = [
  { id: 'fomo', emoji: '⚡', tint: 'red' },
  { id: 'social', emoji: '🌟', tint: 'cyan' },
  { id: 'exagg', emoji: '🔥', tint: 'amber' },
  { id: 'influencer', emoji: '💄', tint: 'purple' },
  { id: 'emotional', emoji: '😢', tint: 'magenta' },
  { id: 'urgency', emoji: '⏰', tint: 'green' },
]

/* Wrap the first occurrence (case-insensitive) of `letter` in `text` with a
   circled-letter span. Used to ring the code letter inside a poster's copy. */
function circleLetter(text, letter) {
  if (!text || !letter) return text
  const idx = text.toLowerCase().indexOf(letter.toLowerCase())
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <span className="pl-circled">{text[idx]}</span>
      {text.slice(idx + 1)}
    </>
  )
}

/* The visible INK box of a single rendered letter, relative to its span's
   top-left (CSS px). The span's own box is the whole line box (same height for
   "l" and "o", plus leading), which makes rings too big; canvas text metrics
   give the glyph's real extents in the font actually in use. */
let inkCanvas
function glyphInk(mark) {
  const cs = getComputedStyle(mark)
  let ch = mark.textContent || ''
  if (cs.textTransform === 'uppercase') ch = ch.toUpperCase()
  else if (cs.textTransform === 'lowercase') ch = ch.toLowerCase()
  inkCanvas ||= document.createElement('canvas')
  const ctx = inkCanvas.getContext('2d')
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
  const m = ctx.measureText(ch)
  if (m.actualBoundingBoxAscent == null || m.fontBoundingBoxAscent == null) return null
  // Inline content is centred in the line box: half-leading above the font's
  // ascent puts the baseline here.
  const halfLeading = (mark.offsetHeight - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2
  const baseline = halfLeading + m.fontBoundingBoxAscent
  return {
    left: -m.actualBoundingBoxLeft,
    right: m.actualBoundingBoxRight,
    top: baseline - m.actualBoundingBoxAscent,
    bottom: baseline + m.actualBoundingBoxDescent,
    fontSize: parseFloat(cs.fontSize) || 16,
  }
}

const FRAME_ORDER = ['emotional', 'fomo', 'urgency', 'social', 'influencer', 'exagg']

/* Initial overlapping positions for the centre pile (scene-local px). */
const CENTER = { x: 590, y: 110 }
function initPositions() {
  const o = {}
  FRAME_ORDER.forEach((id, i) => {
    o[id] = { x: CENTER.x + i * 15, y: CENTER.y + i * 24 } // diagonal overlapping pile
  })
  return o
}
/* Mobile (≤1180px): the posters fill the left 70% of the scene, so the pile
   starts in the right 30% column instead (above the computer button). */
function mobilePositions(sceneWidth) {
  const o = {}
  const x0 = Math.round(sceneWidth * 0.7) + 24
  FRAME_ORDER.forEach((id, i) => {
    o[id] = { x: x0 + i * 15, y: 8 + i * 24 }
  })
  return o
}

/* Frames shrink as they move toward the right of the wall, matching the
   receding perspective plane (so a frame reads the same apparent size as the
   poster it's hovering). */
function getFrameScale(x) {
  const minX = 0
  const maxX = 760
  const t = (Math.min(Math.max(x, minX), maxX) - minX) / (maxX - minX)
  return 1 - t * 0.22
}

export default function PersuasionRoom({ node }) {
  const { completeRoom, addEvidence } = useGame()
  const t = useT()
  const { scale, toView, viewRect } = useStage()
  const mobile = useMobileView()
  const mobileRef = useRef(mobile)
  mobileRef.current = mobile

  const posterText = t('rooms.persuasion.posters')
  const posterIndex = POSTERS.reduce((m, p, i) => ((m[p.id] = i), m), {})
  // The terminal password is the circled letters read across the wall in poster
  // order — derived from i18n, so it follows whatever letters each language sets.
  const password = POSTERS.map((p) => posterText[posterIndex[p.id]]?.letter || '').join('')
  const techniqueLabel = (id) => t(`rooms.persuasion.techniques.${id}`)
  const frames = FRAME_ORDER.map((id) => ({ id, technique: techniqueLabel(id) }))

  /* Progress, not UI: which frame is on which poster. The pixel positions
     (pos / placedOrigin) are deliberately NOT stored — they are measured
     from the laid-out wall, and a desktop layout's coordinates would be
     wrong on a phone. They are re-derived from this below instead. */
  const [placement, setPlacement] = useRoomState('persuasion.placement', {}) // frameId -> posterId it's sitting on
  const [overPoster, setOverPoster] = useState(null)
  const [hint, setHint] = useState(t('rooms.persuasion.hints.start'))
  const [entry, setEntry] = useState('')
  const [pwError, setPwError] = useState(false)
  const [solved, setSolved] = useRoomState('persuasion.solved', false)
  const [computerOpen, setComputerOpen] = useState(false) // computer screen overlay
  const [bg, setBg] = useState(bgUrl('persuasion.png'))
  const [ending, setEnding] = useState(false) // playing the end animation
  const endTimer = useRef(null)

  // Free-drag state: each frame's position, stacking order, and active drag.
  const [pos, setPos] = useState(initPositions)
  const [zorder, setZorder] = useState(FRAME_ORDER)
  const [dragId, setDragId] = useState(null)

  const sceneRef = useRef(null)
  const posterRefs = useRef({})
  // Long copy shrinks rather than disappearing off the top of the poster.
  const fitPoster = useFitPosterText(posterRefs, [posterText, solved, computerOpen])
  const frameRefs = useRef({})
  const dragRef = useRef(null)
  const placementRef = useRef(placement)
  placementRef.current = placement

  // Ring position per poster: the code letter's centre, measured from the REAL
  // rendered poster in its own layout coords (x/y in border-box px within the
  // 164×190 poster, plus a diameter `d`). Intra-poster layout is unaffected by
  // the wall's rotateY, so this is exact; the frame reuses it to draw its ring
  // at the identical spot, so a frame dropped on its poster rings that letter.
  const [ringPos, setRingPos] = useState({})
  // The scene stays hidden until the posters' fonts have loaded and every ring is
  // measured with them — otherwise the rings visibly jump into place.
  const [sceneReady, setSceneReady] = useState(false)
  const measureRings = useCallback(() => {
    const next = {}
    for (const p of POSTERS) {
      const el = posterRefs.current[p.id]
      const mark = el?.querySelector('.pl-circled')
      if (!mark) continue
      const w = mark.offsetWidth, h = mark.offsetHeight
      if (!w && !h) continue // not laid out yet — don't record a bogus 0,0
      // An OVAL hugging the glyph's ink plus a small margin — narrow letters (i, l)
      // get a tall thin oval, wide ones (m, w) a wide one. Falls back to the
      // span's box if the browser lacks canvas text metrics.
      const ink = glyphInk(mark) || { left: 0, right: w, top: 0, bottom: h, fontSize: h }
      const padX = Math.max(3, ink.fontSize * 0.16)
      const padY = Math.max(2, ink.fontSize * 0.1)
      const rw = ink.right - ink.left + padX * 2
      const rh = ink.bottom - ink.top + padY * 2
      // offsetLeft/offsetTop are measured from the poster's PADDING edge (inside
      // its border); the frame ring is positioned from the frame's border-box
      // edge. Add the poster's border width (clientLeft/clientTop) so both use
      // the same origin.
      next[p.id] = {
        x: mark.offsetLeft + el.clientLeft + (ink.left + ink.right) / 2,
        y: mark.offsetTop + el.clientTop + (ink.top + ink.bottom) / 2,
        w: rw,
        h: rh,
      }
    }
    // Merge, never replace — a transient empty read must not wipe good values.
    if (Object.keys(next).length) setRingPos((prev) => ({ ...prev, ...next }))
  }, [])

  // Re-measure whenever a web font finishes loading (letter metrics shift) and on
  // window resize. Fonts load lazily — only once the posters' text first renders,
  // i.e. AFTER this room mounts — and the posters are fixed-size, so the wall's
  // ResizeObserver never sees that reflow; 'loadingdone' catches every late load.
  // Measurement is in design pixels, so the stage's scale transform is irrelevant.
  useEffect(() => {
    const fonts = document.fonts
    fonts?.addEventListener?.('loadingdone', measureRings)
    window.addEventListener('resize', measureRings)
    return () => {
      fonts?.removeEventListener?.('loadingdone', measureRings)
      window.removeEventListener('resize', measureRings)
    }
  }, [measureRings])

  // The poster copy changed (e.g. language switch) → the letter moved; re-measure
  // after the new text is laid out.
  const posterCopyKey = Array.isArray(posterText)
    ? posterText.map((p) => `${p?.headline}|${p?.sub}|${p?.letter}`).join('§')
    : ''
  useEffect(() => {
    const raf = requestAnimationFrame(() => measureRings())
    return () => cancelAnimationFrame(raf)
  }, [posterCopyKey, measureRings])

  // Callback ref on the poster wall. The wall is a RoomFrame child, mounted only
  // AFTER the player clicks "Begin" — so mount-time effects run too early. This
  // fires the instant the wall is actually in the DOM; a ResizeObserver then
  // keeps the rings measured across any later layout change.
  const wallObs = useRef(null)
  const wallElRef = useRef(null) // the .pl-posters element (for coplanar snapping)
  const attachWall = useCallback((el) => {
    if (wallObs.current) { wallObs.current.disconnect(); wallObs.current = null }
    wallElRef.current = el
    if (el) {
      // Mobile: move the starting pile into the right 30% column. The wall's
      // parent is the scene (sceneRef may not be attached yet at this point).
      if (mobileRef.current && el.parentElement) setPos(mobilePositions(el.parentElement.offsetWidth))
      const ro = new ResizeObserver(() => measureRings())
      ro.observe(el)
      wallObs.current = ro
      requestAnimationFrame(() => {
        measureRings()
        // Explicitly load every font the posters use (they only start loading
        // once rendered), measure with them, then reveal. Capped so a font that
        // never arrives can't keep the room hidden.
        const fontSpecs = new Set()
        el.querySelectorAll('.pl-poster-head, .pl-poster-sub').forEach((n) => {
          const cs = getComputedStyle(n)
          fontSpecs.add(`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`)
        })
        const loaded = document.fonts
          ? Promise.all([...fontSpecs].map((f) => document.fonts.load(f).catch(() => {})))
              .then(() => document.fonts.ready)
          : Promise.resolve()
        const cap = new Promise((resolve) => setTimeout(resolve, 2500))
        Promise.race([loaded, cap]).then(() => {
          measureRings()
          requestAnimationFrame(() => setSceneReady(true))
        })
      })
    }
  }, [measureRings])

  // Per-placed-frame rotateY axis: the transform-origin X (frame-local px) that
  // puts the frame's rotation axis on the WALL's centre axis, so a snapped frame
  // is coplanar with the tilted wall and its ring lands exactly on the letter.
  const [placedOrigin, setPlacedOrigin] = useState({}) // frameId -> originX (px)

  useEffect(() => { preloadSound('frame_snap.mp3'); preloadSound('twinkle.mp3') }, [])

  // Clean up the end-animation timer on unmount.
  useEffect(() => () => clearTimeout(endTimer.current), [])

  // Every poster now carries a frame (no right/wrong — the password is the check).
  const allPlaced = Object.keys(placement).length === POSTERS.length
  const allMatched = POSTERS.every((p) => placement[p.id] === p.id)
  useRoomProgress(POSTERS.filter((p) => placement[p.id] === p.id).length) // each frame on its poster


  // Convert a screen point into scene-local design pixels (undo stage scale,
  // and the phone-orientation rotation if any).
  const toLocal = (cx, cy) => {
    const r = viewRect(sceneRef.current.getBoundingClientRect())
    const p = toView(cx, cy)
    return { x: (p.x - r.left) / scale, y: (p.y - r.top) / scale }
  }
  // Which poster is under a screen point, if any — skipping ones that already
  // hold a (different) frame.
  const posterUnder = (cx, cy) => {
    const occupied = new Set(Object.values(placementRef.current))
    const dragging = dragRef.current?.id
    for (const p of POSTERS) {
      if (occupied.has(p.id) && placementRef.current[dragging] !== p.id) continue
      const el = posterRefs.current[p.id]
      if (!el) continue
      const r = el.getBoundingClientRect()
      if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) return p.id
    }
    return null
  }

  function onFrameDown(e, id) {
    if (e.button != null && e.button > 0) return
    e.preventDefault()
    track('selected', OBJ.frame(id, techniqueLabel(id)), { node: node.id })
    const p = toLocal(e.clientX, e.clientY)
    dragRef.current = { id, offX: p.x - pos[id].x, offY: p.y - pos[id].y }
    setDragId(id)
    setZorder((z) => [...z.filter((x) => x !== id), id]) // bring to front
  }

  // Sum offsetLeft/offsetTop up the offsetParent chain to `ancestor` → an
  // element's PRE-transform layout position in `ancestor`'s coordinate space
  // (unaffected by the wall's/ frame's rotateY, unlike getBoundingClientRect).
  function layoutPos(el, ancestor) {
    let x = 0, y = 0, node = el
    while (node && node !== ancestor) { x += node.offsetLeft; y += node.offsetTop; node = node.offsetParent }
    return { x, y }
  }

  // Snap a frame onto a poster so it's COPLANAR with the tilted wall. We place
  // the frame at the poster's exact layout position (same pre-transform box) and
  // set its rotateY origin onto the wall's centre axis — same axis, same angle,
  // same shared perspective ⇒ the frame overlays the poster 1:1 and its ring
  // sits exactly where the poster's letter is. No projected-rect nudging needed.
  /* A restored run comes back with placements but no coordinates, so each
     placed frame would sit in the tray while counting as placed. Re-snap
     them once the wall has been laid out — deriving the pixels from the
     current layout rather than trusting stored ones. Runs on sceneReady,
     which is also when the posters have been measured. */
  const restored = useRef(false)
  useEffect(() => {
    if (restored.current || !sceneReady) return
    const entries = Object.entries(placement)
    if (!entries.length) { restored.current = true; return }
    restored.current = true
    for (const [frameId, posterId] of entries) snapToPoster(frameId, posterId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneReady])

  function snapToPoster(frameId, posterId) {
    const posterEl = posterRefs.current[posterId]
    const wallEl = wallElRef.current
    const sceneEl = sceneRef.current
    if (!posterEl || !wallEl || !sceneEl) return
    const p = layoutPos(posterEl, sceneEl) // poster top-left in scene coords
    // The wall rotates around its LEFT edge (transform-origin: left center). The
    // frame sits at the poster's position (poster.offsetLeft to the right of the
    // wall's left edge), so to share that same axis its origin must be that far
    // to its LEFT: originX = -poster.offsetLeft.
    const originX = -posterEl.offsetLeft
    setPos((cur) => ({ ...cur, [frameId]: { x: p.x, y: p.y } }))
    setPlacedOrigin((cur) => ({ ...cur, [frameId]: originX }))
  }

  useEffect(() => {
    if (!dragId) return
    const move = (e) => {
      const d = dragRef.current
      if (!d) return
      const p = toLocal(e.clientX, e.clientY)
      setPos((cur) => ({ ...cur, [d.id]: { x: p.x - d.offX, y: p.y - d.offY } }))
      setOverPoster(posterUnder(e.clientX, e.clientY))
    }
    const up = (e) => {
      const d = dragRef.current
      const target = posterUnder(e.clientX, e.clientY)
      if (d && target) {
        // Just place it — no right/wrong feedback in the UI; the terminal is
        // the check. The statement still records whether the match was right.
        track('dropped', OBJ.frame(d.id, techniqueLabel(d.id)), {
          node: node.id, response: target, success: target === d.id, completion: true,
        })
        playSound('frame_snap.mp3')
        setPlacement((cur) => ({ ...cur, [d.id]: target }))
        snapToPoster(d.id, target)
      } else if (d) {
        // Dropped off the wall → it's no longer on any poster.
        if (placementRef.current[d.id]) {
          track('unselected', OBJ.frame(d.id, techniqueLabel(d.id)), {
            node: node.id, response: placementRef.current[d.id],
          })
        }
        setPlacement((cur) => { const n = { ...cur }; delete n[d.id]; return n })
      }
      setDragId(null)
      dragRef.current = null
      setOverPoster(null)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragId, scale])

  function submitPassword(e) {
    e.preventDefault()
    const right = entry.trim().toUpperCase() === password.toUpperCase()
    track('submitted', OBJ.password(), {
      node: node.id,
      response: entry.trim().toUpperCase(),
      success: right,
      completion: right,
      ...(right ? { scaled: 1 } : {}),
    })
    if (right) {
      // The password lands, then a 5.1s animation plays before the room clears,
      // so this chime is what tells the player they got it.
      playSound('twinkle.mp3')
      addEvidence({ id: 'ev-persuasion', label: t('rooms.persuasion.evidence') })
      // Close the computer close-up, play the ending animation over the whole
      // scene for 5.1s, then settle on the end frame and reveal the cleared bar.
      setComputerOpen(false)
      setEnding(true)
      setBg(bgUrl('persuasion_animation.gif')) // preloaded → plays instantly from frame 1
      clearTimeout(endTimer.current)
      endTimer.current = window.setTimeout(() => {
        setBg(bgUrl('persuasion_end.png'))
        setSolved(true)
      }, 5100)
    } else {
      playSound('wrong.mp3')
      setPwError(true)
      window.setTimeout(() => setPwError(false), 500)
    }
  }

  return (
    <RoomFrame
      node={node}
      bgImage={bg}
      intro={t('rooms.persuasion.intro')}
      solved={solved}
      solvedTitle={t('rooms.persuasion.solvedTitle')}
      solvedText={t('rooms.persuasion.solvedText')}
      onContinue={() => completeRoom(node.id)}
    >
      {/* Mobile: the instructions sit at the top, like every other game. */}
      {/* Hidden while the computer close-up is open, so the screen gets the room. */}
      {mobile && !ending && !computerOpen && <p className="game-prompt pl-hint-top">{hint}</p>}
      <div className={`pl-scene2 ${sceneReady ? 'fade-in' : 'pl-loading'}`} ref={sceneRef}>
        {/* Hide the puzzle during the end animation so the background clip
            plays cleanly; the cleared bar appears once it settles. */}
        {!ending && (<>
        {/* ---- LEFT: the poster wall ---- */}
        <div className="pl-posters" ref={attachWall}>
          {POSTERS.map((p) => {
            const over = overPoster === p.id
            const copy = posterText[posterIndex[p.id]]
            const letter = copy.letter
            // Wrap the code letter so we can MEASURE it (the ring itself is
            // hidden on the poster — no right/wrong feedback; the frame carries
            // the visible ring). Prefer the headline, fall back to the sub.
            const inHead = !!letter && copy.headline?.toLowerCase().includes(letter.toLowerCase())
            return (
              <div
                key={p.id}
                ref={(el) => { posterRefs.current[p.id] = el; fitPoster(el) }}
                className={`pl-poster pl-${p.id} tint-${p.tint} ${over ? 'is-over' : ''}`}
                /* Each poster is a picture with its copy over it. The art has
                   been in public/persuasion-lab since the room was drawn, and
                   nothing ever asked for it — six posters of text on a dark
                   panel. */
                style={{ '--poster-art': `url(${assetUrl(`persuasion-lab/${p.id}.png`)})` }}
              >
                <div className="pl-poster-head">{inHead ? circleLetter(copy.headline, letter) : copy.headline}</div>
                <div className="pl-poster-sub">{inHead ? copy.sub : circleLetter(copy.sub, letter)}</div>
              </div>
            )
          })}
        </div>

        {/* ---- RIGHT: the computer in the scene — click it to open its screen ---- */}
        <button
          type="button"
          className={`pl-computer-hotspot ${allMatched && !computerOpen && !dragId ? 'ready' : ''}`}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => { track('opened', OBJ.computer(), { node: node.id }); setComputerOpen(true) }}
          aria-label={t('rooms.persuasion.openComputer')}
        >
          <svg className="pl-computer-outline" viewBox="0 0 300 340" aria-hidden="true">
            <path d="M 82 126 L 265 108 Q 271 108 271 115 L 271 263 Q 271 270 265 270 L 82 254 Q 76 254 76 248 L 76 133 Q 76 127 82 126 Z" />
          </svg>
          <span className="pl-hotspot-tag mono">{t('rooms.persuasion.openComputer')}</span>
        </button>

        {/* floating status hint */}
        {!mobile && <p className="game-prompt pl-hint">{hint}</p>}

        {/* ---- CENTRE: free-floating draggable frames ----
            Every frame is always present and carries its own red circle from the
            start. The circle is auto-positioned by rendering this poster's copy
            (transparent — text hidden, only the ring shows) and ringing the first
            occurrence of its letter, so when the frame is dropped onto a poster
            the ring lands exactly on that poster's matching letter. */}
        {frames.map((f) => {
          // A placed frame must be FULL SIZE so its ring maps 1:1 onto the
          // poster's letter. Only the free-floating pile fakes recession with
          // getFrameScale — keeping that scale on a snapped frame shrinks it
          // relative to the full-size poster and drags the ring off the letter.
          const placed = !!placement[f.id]
          const fScale = placed ? 1 : getFrameScale(pos[f.id].x)
          // Placed → rotate around the wall's centre axis (coplanar with the
          // wall). Free → rotate around the frame's own left edge for the pile.
          const originX = placed && placedOrigin[f.id] != null ? placedOrigin[f.id] : null
          const ring = ringPos[f.id] // {x,y,d} measured from the matching poster
          return (
            <div
              key={f.id}
              ref={(el) => (frameRefs.current[f.id] = el)}
              className={`pl-freeframe ${dragId === f.id ? 'dragging' : ''}`}
              style={{
                left: pos[f.id].x,
                top: pos[f.id].y,
                transform: `rotateY(10deg) scale(${fScale})`,
                transformOrigin: originX != null ? `${originX}px center` : 'left center',
                zIndex: dragId === f.id ? 999 : 20 + zorder.indexOf(f.id),
              }}
              onPointerDown={(e) => onFrameDown(e, f.id)}
            >
              <span className="pl-frame">
                <span className="pl-frame-corner tl" />
                <span className="pl-frame-corner tr" />
                <span className="pl-frame-corner bl" />
                <span className="pl-frame-corner br" />
                <span className="pl-frame-label">{f.technique}</span>
              </span>
              {/* The code-letter ring, drawn at the letter's exact spot inside
                  the matching poster — present from the start. */}
              {ring && (
                <span
                  className="pl-frame-ring"
                  style={{ left: ring.x, top: ring.y, width: ring.w, height: ring.h }}
                  aria-hidden
                />
              )}
            </div>
          )
        })}

        {/* ---- COMPUTER SCREEN: opens when you click the computer ---- */}
        {computerOpen && (
          <div className="pl-screen" style={{ backgroundImage: `url(${bgUrl('computer.png')})` }}>
            <CloseButton
              className="pl-screen-close"
              onClick={() => { track('closed', OBJ.computer(), { node: node.id }); setComputerOpen(false) }}
              aria-label={t('rooms.persuasion.closeComputer')}
              title={t('rooms.persuasion.closeComputer')}
            />
            <form
              className={`pl-terminal ${allPlaced ? 'on' : 'locked'} ${pwError ? 'shake' : ''}`}
              onSubmit={submitPassword}
            >
              <div className="pl-term-bar mono">
                <span className="pl-term-dot" />
                {t('rooms.persuasion.termBar')}
              </div>
              <div className="pl-term-body">
                {/*<div className="pl-term-letters">
                  {POSTERS.map((p) => (
                    <span key={p.id} className={`pl-letter-tile small ${placed[p.id] ? 'lit' : ''}`}>
                      {placed[p.id] ? p.letter : '_'}
                    </span>
                  ))}
                </div>*/}

                {allPlaced ? (
                  <>
                   {/*<p className="pl-term-prompt mono">{t('rooms.persuasion.termPrompt')}</p>*/}
                    <div className="pl-term-input row">
                      <span className="pl-term-caret mono">&gt;</span>
                      <input
                        className="field"
                        value={entry}
                        onChange={(e) => setEntry(e.target.value)}
                        placeholder={t('rooms.persuasion.termPlaceholder')}
                        maxLength={12}
                        // Phone: no autofocus — the on-screen keyboard would pop
                        // up at once and hide the computer screen.
                        autoFocus={!mobile}
                        aria-label={t('rooms.persuasion.termInputLabel')}
                      />
                      <button className="btn btn-magenta " type="submit">{t('rooms.persuasion.unlock')}</button>
                    </div>
                  </>
                ) : (
                  <p className="pl-term-locked mono">🔒 {t('rooms.persuasion.termLocked')}</p>
                )}

                {pwError && <div className="banner wrong">{t('rooms.persuasion.pwError')}</div>}
              </div>
            </form>
          </div>
        )}
        </>)}
      </div>
    </RoomFrame>
  )
}
