/* Structural data for the Ads Corridor posters.
   Shared between AdsCorridor.jsx (rendering and answer check) and
   i18n/roomText.js (building {ads_code}) so the wall order is defined once. */
export const ADS_POSTERS = [
  // Display order 2 · 1 · 4 · 3. `textIndex` points at this poster's i18n text.
  // `xapiName` is a stable English label for analytics: the poster's own copy
  // is localised, so it cannot name the activity.
  { id: 'prize', textIndex: 1, tint: 'gold', image: '2-get-gift.png', xapiName: 'Poster: Congratulations you won' },
  { id: 'trial', textIndex: 0, tint: 'blue', image: '1-get-offer.png', xapiName: 'Poster: Free 30-day trial' },
  { id: 'virus', textIndex: 3, tint: 'purple', image: '4-get-protection.png', xapiName: 'Poster: Virus detected' },
  { id: 'rich', textIndex: 2, tint: 'green', image: '3-get-rich.png', xapiName: 'Poster: Get rich quick' },
]
