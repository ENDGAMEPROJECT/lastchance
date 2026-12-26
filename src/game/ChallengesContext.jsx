/* ============================================================
   ChallengesContext — the session of the challenges mode: the six
   puzzles played on their own, from <base>challenges/ (see
   challengeRoutes.js). The escape room at the site root does not use it.

   It fills the same GameContext as the escape room's GameProvider, so the
   rooms, RoomFrame and anything else calling useGame() run unchanged. Only
   what the challenges need is real: which challenge is open (kept in step
   with the address bar), which ones are completed, the hint step, and the
   Bag, which holds every tool from the start. The story's run state (timer,
   map progress, evidence, rewards) has no place here: addEvidence and
   addItem do nothing, and `mode: 'challenges'` lets the shared components
   tell the two apart where they differ (RoomFrame, a few room texts).
   ============================================================ */

import { useReducer, useEffect, useCallback, useMemo, useRef } from 'react'
import { GameContext } from './GameContext.jsx'
import { NarrativeContext } from './NarrativeContext.jsx'
import { getNarrative } from './characters.js'
import { nodes, ITEMS } from './gameData.js'
import { loadChallenges, saveChallenges, clearRoomValues } from './session.js'
import { preloadSound } from './sound.js'
import { challengeFromLocation, challengeUrl } from './mode.js'
import { useI18n } from '../i18n/index.jsx'
import { track, OBJ, initActor, getActor, markRoomStart, roomDuration } from './xapi.js'

export const CHALLENGES_MODE = 'challenges'

/* No character choice: the player is Mia and the friend is Max, the escape
   room's default. A few puzzles still mention the friend by name. */
const CHARACTER = 'mia'

/* Every tool from the start: the challenges can be played in any order, so
   none can depend on another handing a tool over. Picking the right one is
   still part of the puzzle (the Bag refuses a tool in the wrong room). */
const INVENTORY = Object.values(ITEMS)

/* The prefix of each room's useRoomState keys. Cleared when the challenge is
   completed, so playing it again starts from the beginning. */
const ROOM_STATE_PREFIX = {
  'link-district': 'link.',
  'roulette-corridor': 'roulette.',
  'influencer-avenue': 'influencer.',
  'algorithm-room': 'algorithm.',
  'ads-corridor': 'ads.',
  'persuasion-room': 'persuasion.',
}

/* Only the districts this room has: a link to one it left out opens the panel
   rather than a challenge that is not part of it (gameData nodes()). */
const isNode = (id) => nodes().some((node) => node.id === id)
const ignore = () => {}

function initialState() {
  const { nodeId: asked } = challengeFromLocation()
  /* A link to a district this room does not have — a shorter room, or a slug
     from teaching materials written for the full one — opens the panel, which
     lists what the room does have, rather than an empty challenge. */
  const nodeId = asked && isNode(asked) ? asked : null
  return {
    screen: nodeId ? 'room' : 'hub', // 'hub' | 'room'
    // The challenge that is open, or was left half-played for the panel
    // (it stays mounted, hidden, so the panel can offer to continue it).
    activeNodeId: nodeId,
    roomStarted: false,
    hintStep: null,
    completed: (loadChallenges()?.completed || []).filter(isNode),
    reducedMotion: false,
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'OPEN_NODE': {
      if (!isNode(action.id)) return state
      const returning = state.activeNodeId === action.id
      return {
        ...state,
        screen: 'room',
        activeNodeId: action.id,
        roomStarted: returning ? state.roomStarted : false,
        hintStep: returning ? state.hintStep : null,
      }
    }
    case 'GO_HUB':
      return state.screen === 'hub' ? state : { ...state, screen: 'hub' }
    case 'START_ROOM':
      return { ...state, roomStarted: true }
    case 'SET_HINT_STEP':
      return { ...state, hintStep: action.step }
    case 'COMPLETE_NODE':
      if (!isNode(action.id)) return state
      return {
        ...state,
        screen: 'hub',
        activeNodeId: null,
        roomStarted: false,
        hintStep: null,
        completed: state.completed.includes(action.id) ? state.completed : [...state.completed, action.id],
      }
    case 'TOGGLE_MOTION':
      return { ...state, reducedMotion: !state.reducedMotion }
    default:
      return state
  }
}

export function ChallengesProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const { locale } = useI18n()
  const narrative = useMemo(() => getNarrative(CHARACTER), [])

  /* An anonymous player per tab (there is no welcome form). A refresh keeps
     the one xapi.js restored from sessionStorage. Every statement carries
     the mode, so the LRS can tell these apart from escape-room runs. */
  useEffect(() => {
    if (getActor()) return
    const actor = initActor({ character: CHARACTER, lang: locale, mode: CHALLENGES_MODE })
    track('started', OBJ.game(), { node: 'challenges', actor })
  }, [])

  useEffect(() => { preloadSound('wrong.mp3') }, []) // every puzzle's wrong-answer sound

  useEffect(() => { saveChallenges({ completed: state.completed }) }, [state.completed])

  /* The address bar follows the screen: the panel at challenges/, each
     challenge at challenges/<slug>/. The first sync only tidies the address
     the page was opened at (an unknown slug, a missing slash); after that
     each change is a history entry, so Back returns to the panel. */
  const url = challengeUrl(state.screen === 'room' ? state.activeNodeId : null)
  const synced = useRef(false)
  useEffect(() => {
    const first = !synced.current
    synced.current = true
    if (window.location.pathname === url) return
    const next = url + window.location.search + window.location.hash
    if (first) window.history.replaceState(null, '', next)
    else window.history.pushState(null, '', next)
  }, [url])

  // Back / Forward: the screen follows the address bar.
  useEffect(() => {
    const onPop = () => {
      const { nodeId } = challengeFromLocation()
      dispatch(nodeId ? { type: 'OPEN_NODE', id: nodeId } : { type: 'GO_HUB' })
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // Opening a challenge, whichever way: a card, its own address, Back/Forward.
  useEffect(() => {
    if (state.screen === 'room' && state.activeNodeId) {
      track('launched', OBJ.room(state.activeNodeId), { node: 'challenges' })
    }
  }, [state.screen, state.activeNodeId])

  const openNode = useCallback((id) => dispatch({ type: 'OPEN_NODE', id }), [])
  const goHub = useCallback(() => dispatch({ type: 'GO_HUB' }), [])
  const startRoom = useCallback((nodeId) => {
    if (nodeId) markRoomStart(nodeId)
    dispatch({ type: 'START_ROOM' })
  }, [])
  const setHintStep = useCallback((step) => dispatch({ type: 'SET_HINT_STEP', step }), [])
  const completeRoom = useCallback((id) => {
    track('completed', OBJ.room(id), { node: id, success: true, completion: true, ...roomDuration(id) })
    if (ROOM_STATE_PREFIX[id]) clearRoomValues(ROOM_STATE_PREFIX[id])
    dispatch({ type: 'COMPLETE_NODE', id })
  }, [])
  const hasItem = useCallback((id) => INVENTORY.some((item) => item.id === id), [])
  const toggleMotion = useCallback(() => dispatch({ type: 'TOGGLE_MOTION' }), [])

  const value = {
    mode: CHALLENGES_MODE,
    ...state,
    narrative,
    NODES: nodes(),
    ITEMS,
    inventory: INVENTORY,
    activeNode: nodes().find((node) => node.id === state.activeNodeId) || null,
    openNode,
    goHub,
    startRoom,
    setHintStep,
    completeRoom,
    hasItem,
    addItem: ignore,
    addEvidence: ignore,
    toggleMotion,
  }

  return (
    <GameContext.Provider value={value}>
      <NarrativeContext.Provider value={narrative}>{children}</NarrativeContext.Provider>
    </GameContext.Provider>
  )
}
