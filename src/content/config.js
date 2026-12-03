/* ============================================================
   DEPLOYMENT CONFIG — settings that belong to an installation.

   Where the room reports to, and how it is served. Not content: a room can be
   shared without sharing these, and whoever deploys it fills them in.

   Read from `config.json` next to index.html, falling back to the VITE_
   variables the build was made with. Reading it at run time is what lets one
   build be deployed twice with different analytics — and what lets a teacher
   point an exported room at their own LRS without rebuilding anything.
   ============================================================ */

const BASE = import.meta.env?.BASE_URL || '/'
let config = null

/** Load config.json if it is there. Call once, before anything reads. */
export async function initConfig() {
  try {
    const res = await fetch(`${BASE}config.json`, { cache: 'no-cache' })
    config = res.ok ? await res.json() : {}
  } catch {
    config = {}
  }
  return config
}

const at = (path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), config)

/**
 * The LRS to report to, or an empty string for no reporting. config.json wins;
 * otherwise whatever the build carries.
 */
export const xapiEndpoint = () => at('xapi.endpoint') || import.meta.env?.VITE_XAPI_ENDPOINT || ''
export const xapiAuth = () => at('xapi.auth') || import.meta.env?.VITE_XAPI_AUTH || ''

/** 'standalone' or 'escapp' — which platform owns identity and verification. */
export const platform = () => at('platform') || 'standalone'
