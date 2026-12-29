import { useEffect } from 'react'
import { useGame } from './game/GameContext.jsx'
import { preloadGameAssets } from './game/preloadAssets.js'
import { useI18n } from './i18n/index.jsx'
import { roomDefaultLanguage, roomSetting } from './content/external.js'
import Stage from './components/Stage.jsx'
import { IS_PHONE } from './game/device.js'
import { setAmbience } from './game/sound.js'
import { DndProvider } from './components/dnd/Dnd.jsx'
import HUD from './components/HUD.jsx'
import SessionDialog from './components/SessionDialog.jsx'
import GameMap from './components/GameMap.jsx'
import RoomReview from './components/RoomReview.jsx'
import WelcomeScreen from './components/screens/WelcomeScreen.jsx'
import PretestScreen from './components/screens/PretestScreen.jsx'
import EnterScreen from './components/screens/EnterScreen.jsx'
import ReturnScreen from './components/screens/ReturnScreen.jsx'
import FinalDecision from './rooms/FinalDecision.jsx'
import { WinScreen, LoseScreen } from './components/screens/EndScreens.jsx'

// Districts & corridors
import LinkDistrict from './rooms/LinkDistrict.jsx'
import RouletteCorridor from './rooms/RouletteCorridor.jsx'
import InfluencerAvenue from './rooms/InfluencerAvenue.jsx'
import AlgorithmRoom from './rooms/AlgorithmRoom.jsx'
import AdsCorridor from './rooms/AdsCorridor.jsx'
import PersuasionRoom from './rooms/PersuasionRoom.jsx'

const ROOMS = {
  LinkDistrict,
  RouletteCorridor,
  InfluencerAvenue,
  AlgorithmRoom,
  AdsCorridor,
  PersuasionRoom,
}

export default function App() {
  const { screen, activeNode, reviewNodeId, reducedMotion, posttestSession, posttestEntry, narrative, progress, NODES } = useGame()
  const { locale } = useI18n()
  const nodeId = screen === 'review' ? reviewNodeId : activeNode?.id
  const nextNodeId = screen === 'room'
    ? NODES[NODES.findIndex((node) => node.id === nodeId) + 1]?.id
    : NODES.find((node) => progress[node.id] !== 'done')?.id

  useEffect(() => {
    document.body.classList.toggle('reduced-motion', reducedMotion)
  }, [reducedMotion])

  useEffect(() => {
    const raw = roomSetting('title', null)
    if (!raw) return
    const fallback = roomDefaultLanguage('en')
    const title = typeof raw === 'string'
      ? raw
      : (raw[locale] || raw[fallback] || Object.values(raw).find(Boolean) || '')
    if (title) document.title = title
  }, [locale])

  // Background sound: the Physical Internet's hum on the map and in the rooms,
  // the school's ambience in the pre-test and post-test, nothing on the
  // welcome and end screens. The arrival and the return talk switch it
  // themselves (the hum starts after the tunnel in and stops at the tunnel out).
  useEffect(() => {
    if (screen === 'map' || screen === 'room' || screen === 'review') setAmbience('internet')
    else if (screen === 'pretest' || screen === 'posttest') setAmbience('school')
    else if (screen !== 'enter' && screen !== 'return') setAmbience(null)
  }, [screen])

  // WelcomeScreen owns its draft character selection. Later stages prepare
  // only the current destination and the next room in the route.
  useEffect(() => {
    if (screen !== 'welcome') {
      preloadGameAssets({ screen, character: narrative.character, locale, nodeId, nextNodeId })
    }
  }, [screen, narrative.character, locale, nodeId, nextNodeId])

  const roomContent = activeNode
    ? (() => {
      const RoomComp = ROOMS[activeNode.component]
      return RoomComp ? <RoomComp node={activeNode} /> : null
    })()
    : null

  let content
  if (screen === 'welcome') content = <WelcomeScreen />
  else if (screen === 'pretest') content = <PretestScreen />
  else if (screen === 'enter') content = <EnterScreen />
  else if (screen === 'return') content = <ReturnScreen />
  else if (screen === 'posttest') content = <FinalDecision key={posttestSession} />
  else if (screen === 'win') content = <WinScreen />
  else if (screen === 'lose') content = <LoseScreen />
  else if (screen === 'review') content = <RoomReview />
  else if (screen === 'map') content = <GameMap />
  else content = roomContent ? null : <GameMap />

  // A key that changes on every navigation, so the swap remounts and its
  // enter animation + veil replay (map ↔ room feels like a doorway).
  const transitionKey = activeNode ? `node:${activeNode.id}` : screen

  return (
    // Phones: the welcome screen is laid out (and held) in portrait; the rest
    // of the game stays landscape however the phone is turned.
    <Stage portrait={IS_PHONE && screen === 'welcome'}>
      <DndProvider>
        <div className="stage">
          {/* The end screens show only the outcome: no HUD bar. */}
          {screen !== 'win' && screen !== 'lose' && <HUD />}
          {/* Over everything: a saved run is waiting on a resume-or-restart
              choice, and nothing else should be interactive until it is made. */}
          <SessionDialog />
          <div className="stage-swap" key={transitionKey}>
            {activeNode && (
              <div
                className={`room-preserved ${screen === 'room' ? 'is-active' : ''}`}
                aria-hidden={screen === 'room' ? undefined : 'true'}
              >
                {roomContent}
              </div>
            )}
            {content}
            <div className="transition-veil" aria-hidden />
            {/* Out of the return portal: the post-test scene fades in from white. */}
            {screen === 'posttest' && posttestEntry === 'white' && <div className="white-arrival" aria-hidden />}
          </div>
        </div>
      </DndProvider>
    </Stage>
  )
}
