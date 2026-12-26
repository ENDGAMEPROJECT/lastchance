import { useEffect } from 'react'
import { useGame } from './game/GameContext.jsx'
import { preloadGameAssets } from './game/preloadAssets.js'
import { useI18n, useT } from './i18n/index.jsx'
import Stage from './components/Stage.jsx'
import { DndProvider } from './components/dnd/Dnd.jsx'
import ChallengesHUD from './components/ChallengesHUD.jsx'
import ChallengesHub from './components/ChallengesHub.jsx'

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

/* The challenges mode (<base>challenges/, see game/challengeRoutes.js): the
   six puzzles played on their own, from a panel, in any order. No story,
   timer, map or tests. Rendered instead of App.jsx when the page is opened
   at one of those addresses (see main.jsx); session state comes from
   ChallengesProvider. */
export default function ChallengesApp() {
  const { screen, activeNode, reducedMotion } = useGame()
  const { locale } = useI18n()
  const t = useT()
  const nodeId = activeNode?.id

  useEffect(() => {
    document.body.classList.toggle('reduced-motion', reducedMotion)
  }, [reducedMotion])

  useEffect(() => {
    preloadGameAssets({ screen: screen === 'room' ? 'challenge' : 'challenges', locale, nodeId })
  }, [screen, locale, nodeId])

  // The tab title names the open challenge, so history and bookmarks do too.
  useEffect(() => {
    document.title = screen === 'room' && nodeId
      ? `${t(`nodes.${nodeId}.title`)} · ${t('challenges.pageTitle')}`
      : t('challenges.pageTitle')
  }, [screen, nodeId, t])

  const RoomComp = activeNode ? ROOMS[activeNode.component] : null

  return (
    <Stage>
      <DndProvider>
        <div className="stage">
          <ChallengesHUD />
          {/* Remounts when a different challenge opens, so the enter
              animation and veil replay (feels like a doorway). Keyed on the
              open challenge rather than the screen, as in App.jsx: stepping
              out to the panel must not remount, and so reset, the
              half-played challenge kept below. */}
          <div className="stage-swap" key={nodeId ? `node:${nodeId}` : screen}>
            {/* A challenge left half-played stays mounted, hidden, while the
                panel is up, so continuing it picks up where it was. */}
            {RoomComp && (
              <div
                className={`room-preserved ${screen === 'room' ? 'is-active' : ''}`}
                aria-hidden={screen === 'room' ? undefined : 'true'}
              >
                <RoomComp node={activeNode} />
              </div>
            )}
            {screen !== 'room' && <ChallengesHub />}
            <div className="transition-veil" aria-hidden />
          </div>
        </div>
      </DndProvider>
    </Stage>
  )
}
