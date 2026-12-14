import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { CHALLENGES_DIR, CHALLENGE_SLUGS } from './src/game/challengeRoutes.js'

/* The challenges mode lives at <base>challenges/ and <base>challenges/<slug>/
   (see src/game/challengeRoutes.js). GitHub Pages only serves files that
   exist (there is no fallback to index.html), so after the build each of
   those addresses gets its own copy of index.html; the app reads the address
   to decide what to show. The copy's asset paths are absolute
   (/lastchance/assets/…), so it works from any folder. Its title and
   description are the challenges' own, for link previews; the game sets the
   localised title once it runs. Dev needs none of this: Vite's dev server
   already answers those addresses with index.html. */
function challengesPages() {
  let outDir
  return {
    name: 'challenges-pages',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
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
// On `vite build` (GitHub Pages) the app is served from
// https://<user>.github.io/lastchance/, so assets must be based there.
// Dev keeps the root base so http://localhost:5173/ works as before.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/lastchance/' : '/',
  plugins: [react(), challengesPages()],
  server: {
    port: 5173,
    open: true,
  },
}))
