import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
/* A RELATIVE base by default, so a build runs from wherever it is served: a
   subdirectory, a USB stick, or a platform that mounts it at a path it
   chooses. An absolute base is baked into the bundle — every asset URL — so a
   build made for one path renders a blank page anywhere else.

   `npm run build:gh-pages` still sets VITE_BASE_PATH=/lastchance/, which keeps
   https://endgameproject.github.io/lastchance/ exactly as it was. */
export default defineConfig(() => ({
  base: process.env.VITE_BASE_PATH || './',
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
}))
