import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { CHALLENGES_DIR, CHALLENGE_SLUGS } from './src/game/challengeRoutes.js'

/* The challenges mode lives at <base>challenges/ and <base>challenges/<slug>/
   (see src/game/challengeRoutes.js). GitHub Pages only serves files that
   exist (there is no fallback to index.html), so after the build each of
   those addresses gets its own copy of index.html; the app reads the address
   to decide what to show. Its title and description are the challenges' own,
   for link previews; the game sets the localised title once it runs. Dev needs
   none of this: Vite's dev server already answers those addresses with
   index.html.

   Only for an ABSOLUTE base (`npm run build:gh-pages`, VITE_BASE_PATH): the
   copy's asset paths are absolute too, so it works from any folder, and
   parseChallengesPath can tell where the site root ends and the route begins.
   A relatively based build — what an exported room is, so that it runs from
   wherever a teacher serves it — can do neither: `./assets/…` read from
   challenges/<slug>/ would look inside that folder, and a base of `./` leaves
   the parser nothing to measure the path against. So those builds get no
   challenge pages rather than pages that load into a blank screen. The
   escape room itself, which is what an exported room is for, is unaffected. */
function challengesPages() {
  let outDir
  let absoluteBase
  return {
    name: 'challenges-pages',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
      absoluteBase = config.base.startsWith('/')
    },
    closeBundle() {
      if (!absoluteBase) return
      const source = join(outDir, 'index.html')
      if (!existsSync(source)) return // the build failed; nothing to copy
      const html = readFileSync(source, 'utf8')
        .replace(/<title>[^<]*<\/title>/, '<title>Last Chance to Escape · Challenges</title>')
        .replace(/(<meta name="description" content=")[^"]*(")/,
          '$1Six challenges about ads, scams and fraudulent websites, from the educational escape room Last Chance to Escape.$2')
      for (const slug of ['', ...Object.values(CHALLENGE_SLUGS)]) {
        const dir = join(outDir, CHALLENGES_DIR, slug)
        mkdirSync(dir, { recursive: true })
        writeFileSync(join(dir, 'index.html'), html)
      }
    },
  }
}

// https://vite.dev/config/
/* A RELATIVE base by default, so a build runs from wherever it is served: a
   subdirectory, a USB stick, or a platform that mounts it at a path it
   chooses. An absolute base is baked into the bundle — every asset URL — so a
   build made for one path renders a blank page anywhere else.

   `npm run build:gh-pages` still sets VITE_BASE_PATH=/lastchance/, which keeps
   https://endgameproject.github.io/lastchance/ exactly as it was. */
export default defineConfig(() => ({
  base: process.env.VITE_BASE_PATH || './',
  plugins: [react(), challengesPages()],
  server: {
    port: 5173,
    open: true,
  },
}))
