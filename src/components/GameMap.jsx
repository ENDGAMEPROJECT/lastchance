import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useGame } from '../game/GameContext.jsx'
import { useT } from '../i18n/index.jsx'
import { track, OBJ } from '../game/xapi.js'
import { DEBUG } from '../game/settings.js'
import { bgUrl } from '../game/assets.js'
import { useMobileView } from '../game/device.js'
import SurveyButton from './SurveyButton.jsx'
import DebugPosttestButtons from './DebugPosttestButtons.jsx'
import DebugPortalButton from './DebugPortalButton.jsx'
import DebugEvidenceButton from './DebugEvidenceButton.jsx'
import { DebugReturnButtons } from './DebugPosttestButtons.jsx'
import { useStage } from './Stage.jsx'
import './GameMap.css'

/* Art key per node id — the file-name stem under public/bg/map, which holds a
   lit `-color` and a powered-down `-gray` render of every station. */
const ART = {
  'link-district': 'link',
  'roulette-corridor': 'roulette',
  'influencer-avenue': 'influencer',
  'algorithm-room': 'algorithm',
  'ads-corridor': 'ads',
  'persuasion-room': 'persuasion',
}

const artUrl = (art, locked) => bgUrl(`map/node-${art}-${locked ? 'gray' : 'color'}.png`)

/* The generated art is not consistently framed: inside the same 512px box the
   podiums range 359–490px wide, their bases sit anywhere from 89% to 98% down,
   and the artwork starts anywhere from 4% to 30% down — the console in the
   Algorithm Control Room has a third of its frame empty above it, the phone in
   Influencer Avenue almost none. All three are measured from the PNG alpha (the
   gray renders match their colour twins exactly):
     s    scale, evening the podiums to a common width
     dy   nudge in % of the frame, dropping every base onto one line
     top  where the artwork actually begins, as a fraction of the frame, so the
          label can hang off the art instead of off the empty box */
const ART_FIT = {
  start: { s: 0.981, dy: 0.6, top: 0.057 },
  link: { s: 0.996, dy: 1.4, top: 0.158 },
  roulette: { s: 1.031, dy: 0.7, top: 0.059 },
  influencer: { s: 1.295, dy: 8.9, top: 0.123 },
  algorithm: { s: 0.983, dy: -2.9, top: 0.301 },
  ads: { s: 1.013, dy: 0.4, top: 0.068 },
  persuasion: { s: 1.006, dy: -0.1, top: 0.074 },
  final: { s: 0.949, dy: -3.5, top: 0.041 },
}

/* ---- Composite stations: one shared stand, with a prop standing on it ----
   Instead of a single baked render, these draw `stand.png` and seat a prop
   image on its upper surface. Every number below is a fraction of that image's
   own canvas, measured from its alpha, so the values survive the PNGs being
   resized. Listing a station in PROPS is all it takes to switch it over. */
const STAND = {
  aspect: 1024 / 682, // canvas proportions
  cx: 0.498, // centre of the podium across the canvas
  bottom: 0.807, // its lowest opaque row
  surface: 0.639, // the upper face, where a prop's feet land
  width: 0.455, // share of the canvas width the podium spans
}

/* cx/top/bottom/height are fractions of the prop's own canvas, from its alpha.
   `scale` is an optional per-prop tweak against PROP_HEIGHT, for art whose
   subject reads bigger or smaller than the rest at the same measured height. */
const PROPS = {
  start: { aspect: 1, cx: 0.493, top: 0.09, bottom: 0.887, height: 0.799 },
  link: { aspect: 1, cx: 0.5, top: 0.145, bottom: 0.852, height: 0.709 },
  roulette: { aspect: 1, cx: 0.495, top: 0.057, bottom: 0.953, height: 0.898 },
  influencer: { aspect: 1, cx: 0.51, top: 0.076, bottom: 0.926, height: 0.852 },
  algorithm: { aspect: 1, cx: 0.492, top: 0.072, bottom: 0.895, height: 0.824 },
  ads: { aspect: 1, cx: 0.498, top: 0.037, bottom: 0.947, height: 0.912 },
  persuasion: { aspect: 1, cx: 0.498, top: 0.066, bottom: 0.949, height: 0.885 },
  final: { aspect: 1, cx: 0.503, top: 0.037, bottom: 0.893, height: 0.857 },
}

/* How the pair is laid out, in fractions of the (square) art box. */
const STAND_WIDTH = 0.91 // podium width against the box
const STAND_FOOT = 0.96 // where the podium's lowest pixel sits
const PROP_HEIGHT = 0.63 // prop height against the box

function composite(name) {
  const p = PROPS[name]
  const sw = STAND_WIDTH / STAND.width
  const sh = sw / STAND.aspect
  const stand = { w: sw, left: 0.5 - STAND.cx * sw, top: STAND_FOOT - STAND.bottom * sh }
  const surface = stand.top + STAND.surface * sh
  const ph = (PROP_HEIGHT * (p.scale ?? 1)) / p.height
  const pw = ph * p.aspect
  const prop = { w: pw, left: 0.5 - p.cx * pw, top: surface - p.bottom * ph }
  return { stand, prop, artTop: prop.top + p.top * ph }
}

/* A composite layer's placement, as inline style. (Not named `pct` — GameMap
   already has a local of that name for the progress percentage.) */
const layer = ({ w, left, top }) => ({
  width: `${(w * 100).toFixed(2)}%`,
  left: `${(left * 100).toFixed(2)}%`,
  top: `${(top * 100).toFixed(2)}%`,
})

const LABEL_GAP = 12 // px of clear air between a label pill and the art below it

/* Where the label's lower edge sits, measured up from the bottom of the art
   box: the artwork's own top, less the gap. */
function labelBottom(art) {
  let artTop
  if (PROPS[art]) artTop = composite(art).artTop
  else {
    const { s, dy, top } = ART_FIT[art]
    artTop = 1 - s * (1 - top) + dy / 100
  }
  return `calc(${((1 - artTop) * 100).toFixed(1)}% + ${LABEL_GAP}px)`
}

/* Where a label hung BELOW its stop starts, measured down from the top of the
   art box: the podium's lowest pixel, plus the same clear air.

   The stops form a ring, and a label above the art points into the middle of
   it. For the lower half of the board that reads as a row of captions floating
   in the hollow centre, each nearer the stop on the far side of the ring than
   the one it names — and the Final Decision's sat directly under Start's
   podium. Captions for the lower half therefore hang underneath, so every
   name sits on the OUTSIDE of the loop, beside the stop it belongs to. */
function labelTop(art) {
  return `calc(${((PROPS[art] ? STAND_FOOT : 1) * 100).toFixed(1)}% + ${LABEL_GAP}px)`
}

/* Station centres as fractions of the node field, in travel order — the board
   shape is authored in normalized coordinates so it can be retuned without
   touching any pixel maths. */
const PLACES = [
  [0.18, 0.10], // Start
  [0.35, -0.08], // Link District
  [0.55, -0.08], // Roulette Corridor
  [0.74, 0.10], // Influencer Avenue
  [0.74, 0.65], // Algorithm Control Room
  [0.55, 0.83], // Ads Corridor
  [0.35, 0.83], // Persuasion Lab
  [0.18, 0.66], // Final Decision
]

const BOARD = { w: 1180, h: 510 }
/* PLACES are resolved against this field. Its size sets how far apart the
   stations sit; its origin is tuned so the cluster lands centred on the board,
   which is what keeps the top row clear of the header.
   To re-centre after moving stations, with nx/ny the smallest and largest
   fractions used above (currently 0.18–0.74 across, -0.08–0.83 down):
     x = 590 - (nxMin + nxMax) / 2 * w
     y = 255 - ((nyMin * h - 96) + (nyMax * h + 76)) / 2
   The 96 and 76 are how far a station reaches above (art + label pill) and
   below (art) its centre. */
const FIELD = { x: 139, y: 140, w: 980, h: 330 }

/* The board above is drawn for the whole route: Start, six districts, Final
   Decision. A room may have fewer districts (gameData nodes()), and a map with
   gaps in it would read as a room full of locked doors rather than a shorter
   journey — so the remaining stations are spread along the SAME ring instead,
   evenly between Start and the Final Decision, which keep their places.

   Six districts give back exactly the hand-placed board above; anything else is
   sampled from the path those places describe, so a three-station room still
   drives round the same loop. */
function placesFor(districtCount) {
  if (districtCount === PLACES.length - 2) return PLACES
  const first = PLACES[0]
  const last = PLACES[PLACES.length - 1]
  const authored = PLACES.slice(1, -1)
  if (districtCount >= authored.length) return PLACES
  if (districtCount <= 0) return [first, last]

  /* Keep the stops where they were drawn.
   *
   * Sampling evenly ALONG the path put them at equal distances in the ring's
   * own coordinates — but the board is drawn in perspective, so the right-hand
   * leg is foreshortened and three stops sampled there land on top of each
   * other: a classroom saw Influencer Avenue, the Algorithm Control Room and
   * the Ads Corridor as one pile of padlocks.
   *
   * The six authored positions do not collide, because somebody placed them.
   * A shorter room uses a spread of those instead of inventing new ones. */
  /* Spread around the LOOP, and sit the spread in the MIDDLE of it.
     These places form a ring that closes through Start and the Final
     Decision, so the list's two ends are both neighbours of Start. Spacing
     from index 0 therefore always claimed the spot on Start's shoulder: a
     two-district room drew Start, a stop beside it, then one long diagonal
     to the far corner — a lopsided triangle rather than a loop.
     Offsetting by half a step centres the stops between Start and the Final
     Decision, which is what makes the legs of the route come out even. */
  const picked = []
  for (let i = 0; i < districtCount; i++) {
    const index = Math.round(((i + 0.5) * authored.length) / districtCount - 0.5)
    if (!picked.includes(index)) picked.push(index)
  }
  /* Rounding can land twice on the same stop; fill from the unused ones so the
     room always gets as many places as it has districts. */
  for (let i = 0; picked.length < districtCount && i < authored.length; i++) {
    if (!picked.includes(i)) picked.push(i)
  }
  picked.sort((a, b) => a - b)
  return [first, ...picked.map((i) => authored[i]), last]
}


const stationsFor = (districtCount) => placesFor(districtCount).map(([nx, ny]) => ({
  x: FIELD.x + nx * FIELD.w,
  y: FIELD.y + ny * FIELD.h,
}))

/* ---- The road ------------------------------------------------------------
   A neon road running Start → Link → Roulette → Influencer → Algorithm → Ads →
   Persuasion → Final, closing the ring the stations sit on. It is a filled
   ribbon rather than a stroked line so each side can carry its own lit kerb.
   The width is the same all the way round: a true ground plane would compress
   the width of a road running away from the viewer, but that makes the side
   legs read as fatter than the top and bottom ones, which is not how the
   reference ribbon behaves. It sits at ground level, behind the podiums. */
const ROAD_DY = 50 // node centre → the ground the podium stands on
const ROAD_W = 24 // width of the road, uniform along its length

/* Extra curve on a leg whose two stations sit at the same x: it would run dead
   straight down the side of the board otherwise. Measured rather than listed by
   index, so it still finds the right legs when a shorter room moves them. */
const BOW_PX = 60
const bowFor = (a, b) => (Math.abs(a.x - b.x) < 2 ? BOW_PX : 0)

const roadFor = (STATIONS) => (() => {
  const mid = { x: BOARD.w / 2, y: BOARD.h / 2 + ROAD_DY }
  const pts = []
  STATIONS.forEach((s, i) => {
    pts.push({ x: s.x, y: s.y + ROAD_DY })
    const next = STATIONS[i + 1]
    const bow = next ? bowFor(s, next) : 0
    if (!bow || !next) return
    const mx = (s.x + next.x) / 2
    const my = (s.y + next.y) / 2 + ROAD_DY
    const len = Math.hypot(mx - mid.x, my - mid.y) || 1
    pts.push({ x: mx + ((mx - mid.x) / len) * bow, y: my + ((my - mid.y) / len) * bow })
  })

  // Catmull-Rom through the stations, sampled into a dense polyline
  const line = []
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] || p2
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 }
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 }
    for (let k = i === 0 ? 0 : 1; k <= 40; k++) {
      const t = k / 40
      const u = 1 - t
      const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]
      line.push({
        x: w[0] * p1.x + w[1] * c1.x + w[2] * c2.x + w[3] * p2.x,
        y: w[0] * p1.y + w[1] * c1.y + w[2] * c2.y + w[3] * p2.y,
      })
    }
  }

  // kerbs: the centre line offset to either side along its normal
  const left = []
  const right = []
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)]
    const b = line[Math.min(line.length - 1, i + 1)]
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const nx = (-(b.y - a.y) / len) * (ROAD_W / 2)
    const ny = ((b.x - a.x) / len) * (ROAD_W / 2)
    left.push({ x: line[i].x + nx, y: line[i].y + ny })
    right.push({ x: line[i].x - nx, y: line[i].y - ny })
  }

  const d = (ps) => ps.map((p, i) => `${i ? 'L' : 'M'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
  return {
    surface: `${d(left)} ${d([...right].reverse()).replace('M', 'L')} Z`,
    left: d(left),
    right: d(right),
  }
})()

/* Both are pure functions of how many districts the room has, and the board is
   redrawn on every render — so they are worked out once per count and kept. */
const boards = new Map()
function boardFor(districtCount) {
  if (!boards.has(districtCount)) {
    const stations = stationsFor(districtCount)
    boards.set(districtCount, { stations, road: roadFor(stations) })
  }
  return boards.get(districtCount)
}

/* Phone: a wrapped label keeps its max-width even when both lines are shorter,
   leaving empty pill either side (CSS can't shrink-wrap wrapped text). Measure
   the text itself — its range spans the widest line, or an unbreakable word
   spilling past the box — and set the pill's width to exactly that. Rects are
   in screen px, so the label's own rect/offsetWidth ratio undoes the stage scale.
   Never more than two lines: if the CSS max-width leaves three, widen the cap
   step by step until the name fits on two — and check again after fitting,
   since a pill shrunk to its text can push the last word down. Lines are
   counted from the label's height in layout px (unaffected by the stage scale
   or rotation, and by accented letters drawn from a fallback font). */
const LABEL_MAX_LINES = 2
function lineCount(label) {
  const cs = getComputedStyle(label)
  const lineHeight = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.15
  const content = label.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
  return Math.round(content / lineHeight)
}
function fitLabels(el, viewRect, mobile) {
  for (const label of el.querySelectorAll('.mnode-label')) {
    label.style.width = ''
    label.style.maxWidth = ''
    if (!mobile) continue
    if (!label.offsetWidth) continue
    for (let cap = label.offsetWidth; lineCount(label) > LABEL_MAX_LINES && cap < 1000; ) {
      cap += 8
      label.style.maxWidth = `${cap}px`
    }
    const range = document.createRange()
    range.selectNodeContents(label)
    const box = viewRect(label.getBoundingClientRect())
    const text = viewRect(range.getBoundingClientRect())
    const scale = box.width / label.offsetWidth
    let width = Math.ceil(label.offsetWidth + (text.width - box.width) / scale + 1)
    label.style.width = `${width}px`
    while (lineCount(label) > LABEL_MAX_LINES && width < 1000) {
      width += 2
      label.style.width = `${width}px`
      label.style.maxWidth = `${width}px` // the CSS cap would hold it back
    }
  }
}

/* Centre the stations horizontally by what is actually on screen, not by their
   coordinates. The art is symmetric about the board's middle, but the label
   pills are not — a long one ("Algorithm Control Room") reaches further out
   than a short one ("Final Decision"), which drags the visual centre sideways.
   Label widths depend on the text, so they change with every translation; this
   measures the rendered span and nudges the whole cluster to balance it.
   The correction is applied on top of the current shift, so the second pass
   settles at zero and it does not loop. */
function useCentred(ref, mobile, deps) {
  const [shift, setShift] = useState(0)
  const [tick, setTick] = useState(0)
  const { viewRect } = useStage() // undoes a phone-orientation rotation, if any

  // Late webfont swaps change label widths without re-rendering — re-measure,
  // also for a font that only starts loading once the map is up.
  useEffect(() => {
    const fonts = document.fonts
    if (!fonts) return
    const remeasure = () => setTick((n) => n + 1)
    fonts.ready.then(remeasure)
    fonts.addEventListener?.('loadingdone', remeasure)
    return () => fonts.removeEventListener?.('loadingdone', remeasure)
  }, [])

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    fitLabels(el, viewRect, mobile) // label widths first — the centring measures them
    const board = viewRect(el.getBoundingClientRect())
    if (!board.width) return
    let min = Infinity
    let max = -Infinity
    for (const part of el.querySelectorAll('.mnode, .mnode-label')) {
      const r = viewRect(part.getBoundingClientRect())
      if (!r.width) continue
      min = Math.min(min, r.left)
      max = Math.max(max, r.right)
    }
    if (min === Infinity) return
    // rects come back in screen pixels, so undo the stage's scale
    const scale = board.width / BOARD.w
    const off = ((board.left + board.right) / 2 - (min + max) / 2) / scale
    if (Math.abs(off) > 0.5) setShift((s) => s + off)
  }, [ref, shift, tick, viewRect, mobile, ...deps])

  return shift
}

export default function GameMap() {
  const { NODES, progress, openNode, reviewNode, gotoScreen, narrative, returnTalked, reducedMotion, timedOut } = useGame()
  /* The board this room's route needs: the authored one for the whole route,
     a redrawn one when it has fewer districts. */
  const { stations: STATIONS, road: ROAD } = boardFor(NODES.length)
  /* Halfway down the board, where the captions flip to the outside (labelTop). */
  const midY = (Math.min(...STATIONS.map((p) => p.y)) + Math.max(...STATIONS.map((p) => p.y))) / 2
  const t = useT()
  const vars = { friend: narrative.friend }
  const boardRef = useRef(null)
  const mobile = useMobileView()
  const shift = useCentred(boardRef, mobile, [t])

  // Arriving on the map (from the portal, or back out of any district).
  useEffect(() => { track('opened', OBJ.map(), { node: 'map' }) }, [])

  const doneCount = NODES.filter((n) => progress[n.id] === 'done').length
  const pct = Math.round((doneCount / NODES.length) * 100)
  const allDone = doneCount === NODES.length

  /* The six playable districts, book-ended by the two story stations. "Start"
     is a signpost only — the pre-test's exit restarts the countdown, so it must
     not be re-openable mid-run. The Final Decision lights up (and pulses white)
     once the last district is cleared and the Physical Internet exchange has
     played; it then opens the portal back to the real world → post-test. */
  const stations = [
    { id: 'start', art: 'start', kind: 'gate', accent: 'cyan', status: 'done' },
    ...NODES.map((n) => ({
      id: n.id,
      art: ART[n.id],
      kind: n.kind,
      accent: n.accent,
      status: progress[n.id],
      onOpen: () => {
        // A cleared district is revisited, not replayed.
        const done = progress[n.id] === 'done'
        track(done ? 'viewed' : 'launched', OBJ.room(n.id), { node: 'map', response: n.id })
        return done ? reviewNode(n.id) : openNode(n.id)
      },
    })),
    {
      id: 'final-decision',
      art: 'final',
      kind: 'gate',
      accent: 'magenta',
      // timedOut opens it too: once the clock is gone the player may finish the
      // districts first, but must always be able to end the run when they want.
      status: (allDone && returnTalked) || timedOut || DEBUG ? 'available' : 'locked',
      calling: (allDone && returnTalked) || timedOut,
      onOpen: () => {
        track('launched', OBJ.finalPortal(), { node: 'map' })
        return gotoScreen(returnTalked && !reducedMotion ? 'return' : 'posttest')
      },
    },
  ]

  return (
    <div className="stage-scroll map-scroll">
      <div className="bg-slot" style={{ backgroundImage: `url(${bgUrl('map/map-bg.png')})` }} />

      <div className="map-head fade-in">
        <div className="eyebrow">{t('map.eyebrow')}</div>
        <h2>{t('map.titleLead')} <span style={{ color: 'var(--cyan)' }}>{t('map.titleAccent')}</span></h2>
        <div className="map-progress">
          <div className="map-progress-bar"><span style={{ width: `${pct}%` }} /></div>
          <span className="mono t-sm">{doneCount}/{NODES.length} · {pct}%</span>
        </div>
        {/* Once the clock has gone the run can end at any moment — the player
            may do one more district, or simply stop — so the survey is offered
            from here rather than waiting for an ending they might never reach.
            The map is where the timeout nudge already sends them, and where
            the Final Decision station has just unlocked, so it is the one
            screen they are certain to pass through. Disappears once answered;
            the end screen then thanks them instead of asking again. */}
        {timedOut && <SurveyButton className="btn btn-magenta btn-sm map-survey" />}
        {DEBUG && (
          <div className="map-debug">
            <span className="chip bad">🐞 DEBUG · jump to</span>
            <button className="btn btn-sm btn-ghost" onClick={() => gotoScreen('pretest')}>Pre-test</button>
            <DebugPortalButton />
            <DebugEvidenceButton />
            <DebugReturnButtons />
            <DebugPosttestButtons />
            <button className="btn btn-sm btn-ghost" onClick={() => gotoScreen('win')}>Win</button>
            {/* the two ways to lose: out of time before gathering the evidence, or the post-test clock ran out */}
            <button className="btn btn-sm btn-ghost" onClick={() => gotoScreen('lose', null, 'notEnoughEvidenceConvincing')}>Lost · no evidence</button>
            <button className="btn btn-sm btn-ghost" onClick={() => gotoScreen('lose', null, 'timeUp')}>Lost · posttest</button>
          </div>
        )}
      </div>

      <div className="map-board" ref={boardRef} style={{ width: BOARD.w, height: BOARD.h }}>
        <div className="map-nodes" style={{ transform: `translateX(${shift.toFixed(1)}px)` }}>
        {/* road surface with a lit kerb down each side */}
        <svg className="mroad" viewBox={`0 0 ${BOARD.w} ${BOARD.h}`} aria-hidden>
          <path className="mroad-surface" d={ROAD.surface} />
          <path className="mroad-kerb" d={ROAD.left} />
          <path className="mroad-kerb" d={ROAD.right} />
        </svg>
        {stations.map((s, i) => {
          const locked = s.status === 'locked'
          const { x, y } = STATIONS[i]
          const below = y > midY // a stop on the near side of the ring captions underneath
          const title = t(`nodes.${s.id}.title`, vars)
          const view = PROPS[s.art] ? composite(s.art) : null
          return (
            <button
              key={s.id}
              className={`mnode accent-${s.accent} ${s.status} ${s.kind} ${s.calling ? 'is-calling' : ''}`}
              /* stack by depth: a station lower on the board is nearer the
                 viewer, so it overlaps the ones behind it */
              style={{ left: `${x}px`, top: `${y}px`, zIndex: Math.round(y) }}
              disabled={locked || !s.onOpen}
              onClick={s.onOpen}
              onMouseDown={(e) => e.preventDefault()} /* don't take focus — it scrolls the stage */
              title={locked ? t('map.lockedTip') : title}
            >
              <span
                className="mnode-label"
                style={below ? { bottom: 'auto', top: labelTop(s.art) } : { bottom: labelBottom(s.art) }}
              >{title}</span>
              <span className="mnode-glow" />
              <span className="mnode-art">
                {view ? (
                  <>
                    <img className="mnode-stand" style={layer(view.stand)} src={bgUrl('map/stand.png')} alt="" draggable={false} />
                    <img className="mnode-prop" style={layer(view.prop)} src={bgUrl(`map/${s.art}.png`)} alt="" draggable={false} />
                  </>
                ) : (
                  <img
                    className="mnode-img"
                    style={{ transform: `translateY(${ART_FIT[s.art].dy}%) scale(${ART_FIT[s.art].s})` }}
                    src={artUrl(s.art, locked)}
                    alt=""
                    draggable={false}
                  />
                )}
                {locked && <img className="mnode-lock" src={bgUrl('map/lock-closed.png')} alt="" draggable={false} />}
              </span>
              {s.status === 'done' && <span className="mnode-check" aria-label={t('common.cleared')}>✓</span>}
            </button>
          )
        })}
        </div>
      </div>
    </div>
  )
}
