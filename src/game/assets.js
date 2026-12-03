/* Resolve a public asset path against the media base so images load both in
   dev (base '/') and in production, wherever the app is served from.

   Normally that is the app's own Vite base URL, which always ends in a slash.
   A room published from a content bundle may instead name a site to load its
   media from (room.json media.baseUrl), because the pictures are a hundred
   times heavier than the code: an exported room is a few hundred kilobytes
   that streams the backgrounds from the site already serving them, rather
   than a 40 MB download. See content/external.js mediaBase(). */
import { WEBP } from './webpAssets.js'
import { mediaBase, bundlePath } from '../content/external.js'

/* Every image has a lighter .webp copy, resized to what the stage can show
   (made by scripts/optimize-images.mjs — re-run it after adding or replacing an
   image). Code keeps naming the original file; this swaps in the copy when
   one exists, so a new image without a copy still loads, just heavier. */
const optimised = (rel) => WEBP[rel] || rel

/* URL for an image in public/bg, or a public subfolder such as link-district. */
export const bgUrl = (name) => {
  /* An image the room's author uploaded lives inside the content bundle, not
     with the build's own pictures and not on the media site. */
  const inBundle = bundlePath(name)
  if (inBundle) return inBundle
  /* A missing name used to throw, and because these are called during render
     one absent image took the whole game down to a white screen — which is a
     wildly disproportionate failure for a picture that did not load. An
     empty src shows a broken image in one place instead. */
  if (typeof name !== 'string' || !name) return ''
  return (name.startsWith('link-district/') || name.startsWith('objects/') || name.startsWith('influencers/') || name.startsWith('algorithm-room/') || name.startsWith('characters/'))
    ? `${mediaBase()}${optimised(name)}` : `${mediaBase()}${optimised(`bg/${name}`)}`
}

/* URL for any file in public/ by its full sub-path (e.g. 'ads-corridor/x.png',
   'persuasion-lab/fomo.png') — no implied 'bg/' prefix. */
export const assetUrl = (path) => {
  if (typeof path !== 'string' || !path) return ''
  return bundlePath(path) ?? `${mediaBase()}${optimised(path)}`
}
