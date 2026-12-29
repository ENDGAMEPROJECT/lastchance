// Validate DYNAMIC t(`...${id}...`) keys by importing the real id
// lists (gameData) and each room's fragment, then checking membership.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import dictionaries from '../src/i18n/dictionaries.js'
const { en } = dictionaries
import { NODES, ITEMS } from '../src/game/gameData.js'
import { ROULETTE_WHEELS, ROULETTE_SEGMENTS } from '../src/game/rouletteData.js'
import { keypadFor, toKeypadWord } from '../src/game/gameData.js'
import { TEST_ITEMS } from '../src/game/testItems.js'
import { CHALLENGE_SLUGS } from '../src/game/challengeRoutes.js'
import { roomVars } from '../src/i18n/roomText.js'

const problems = []
const ok = (cond, msg) => { if (!cond) problems.push(msg) }
const has = (obj, k) => obj != null && Object.prototype.hasOwnProperty.call(obj, k)

// --- Shell: nodes.<id>.{title,subtitle,blurb,kind} (GameMap + RoomFrame) ---
// 'start' and 'final-decision' are map-only stations (no NODES entry), but the
// map labels them through the same nodes.<id>.title lookup.
for (const id of ['start', ...NODES.map((n) => n.id), 'final-decision']) {
  const node = en.nodes[id]
  ok(node, `nodes.${id} missing`)
  for (const f of ['title', 'subtitle', 'blurb', 'kind']) ok(node && has(node, f), `nodes.${id}.${f} missing`)
}

// --- Shell: items.<id>.{name,desc} (HUD bag) ---
for (const id of Object.keys(ITEMS)) {
  const it = en.items[id]
  ok(it, `items.${id} missing`)
  for (const f of ['name', 'desc']) ok(it && has(it, f), `items.${id}.${f} missing`)
}

// --- Helper: pull single-quoted `id: '...'` values from a room file ---
const idsIn = (file) => {
  const src = readFileSync(file, 'utf8')
  const out = []
  const re = /\bid:\s*'([\w-]+)'/g
  let m
  while ((m = re.exec(src))) out.push(m[1])
  return [...new Set(out)]
}

// --- Room-by-room dynamic namespaces ---
const R = en.rooms

// link: flags.<id> (7) + rounds[] (3, each with a/b/c notes)
// Keep this list in sync with FLAG_IDS in rooms/LinkDistrict.jsx — only ids the
// quiz actually renders. ('looksReal' was a decoy that has since been dropped
// from FLAG_IDS and from the imported sheet, so it is no longer required.)
for (const id of ['suffix', 'httpNoS', 'weirdTld', 'homoglyph', 'typo', 'httpsGood', 'lock'])
  ok(has(R.link.flags, id), `rooms.link.flags.${id} missing`)
ok(Array.isArray(R.link.rounds) && R.link.rounds.length === 3, 'rooms.link.rounds should have 3 entries')
for (const [i, r] of (R.link.rounds || []).entries())
  for (const k of ['a', 'b', 'c']) ok(has(r.notes, k), `rooms.link.rounds[${i}].notes.${k} missing`)

// roulette: inspect the same wheel IDs used by the game. Only verdicts are chosen.
for (const wheel of ROULETTE_WHEELS) {
  const prefix = `rooms.roulette.investigation.wheels.${wheel.id}`
  const w = R.roulette.investigation?.wheels?.[wheel.id]
  for (const field of ['name', 'rules', 'feedback'])
    ok(typeof w?.[field] === 'string', `${prefix}.${field} missing`)
  ok(Array.isArray(w?.segments) && w.segments.length === ROULETTE_SEGMENTS, `${prefix}.segments must contain eight labels`)
}
for (const verdict of ['rigged', 'fair'])
  ok(typeof R.roulette.investigation?.verdicts?.[verdict] === 'string', `roulette verdict ${verdict} missing`)
for (const field of ['context', 'prompts', 'items'])
  ok(has(en.hints.room.rouletteInvestigation, field), `hints.room.rouletteInvestigation.${field} missing`)

// algorithm: tiles.<id>, rows.<id>.{slots,ad}
ok(R.algorithm.tiles && Object.keys(R.algorithm.tiles).length > 0, 'rooms.algorithm.tiles empty')
ok(R.algorithm.rows && Object.keys(R.algorithm.rows).length > 0, 'rooms.algorithm.rows empty')
for (const id of idsIn('src/rooms/AlgorithmRoom.jsx').filter((id) => /^r\d+$/.test(id))) {
  ok(typeof R.algorithm.rows?.[id]?.feedbackLesson === 'string', `rooms.algorithm.rows.${id}.feedbackLesson missing`)
}

// persuasion: techniques.<id> + posters[]
ok(R.persuasion.techniques && Object.keys(R.persuasion.techniques).length === 6, 'rooms.persuasion.techniques should have 6')
ok(Array.isArray(R.persuasion.posters) && R.persuasion.posters.length === 6, 'rooms.persuasion.posters should have 6')

// influencer: posts[], products[], classify.<value>
ok(Array.isArray(R.influencer.posts) && R.influencer.posts.length === 3, 'rooms.influencer.posts should have 3')
ok(Array.isArray(R.influencer.products) && R.influencer.products.length === 3, 'rooms.influencer.products should have 3')
ok(R.influencer.classify && Object.keys(R.influencer.classify).length >= 3, 'rooms.influencer.classify looks empty')

// ads: posters[]
ok(Array.isArray(R.ads.posters) && R.ads.posters.length >= 2, 'rooms.ads.posters should have >=2')

// --- Challenges mode: challenges.rooms.<id>.{about,steps,summary,learned} ---
// Each challenge's briefing and conclusion (components/ChallengeGuide.jsx), from
// the Sheet tab "Minigames". Checked in every language, since a translation can
// add rows of its own. A {variable} that nothing fills would show as typed:
// there the player is Mia (ChallengesContext), so the friend is Max and his
// declined forms come from names.max.<form>.
for (const [lang, dict] of Object.entries(dictionaries)) {
  const filled = new Set(['friend', 'player', 'product',
    ...Object.keys(roomVars(dict, en)),
    ...Object.keys(dict.names?.max || {}).map((form) => `friend_${form}`)])
  for (const id of Object.keys(CHALLENGE_SLUGS)) {
    const prefix = `${lang}: challenges.rooms.${id}`
    const guide = dict.challenges?.rooms?.[id]
    for (const f of ['about', 'summary']) ok(typeof guide?.[f] === 'string', `${prefix}.${f} missing`)
    for (const f of ['steps', 'learned'])
      ok(Array.isArray(guide?.[f]) && guide[f].length > 0 && guide[f].every((s) => typeof s === 'string'),
        `${prefix}.${f} should be a list of texts (${f}.0, ${f}.1…)`)
    const texts = [guide?.about, guide?.summary, ...[].concat(guide?.steps, guide?.learned)]
    for (const text of texts.filter((x) => typeof x === 'string'))
      for (const [, name] of text.matchAll(/\{(\w+)\}/g))
        ok(filled.has(name), `${prefix} uses {${name}}, which nothing fills`)
  }
}

// --- xAPI test-item slugs must track story.rounds (game/testItems.js) ---
// These name the pre/post-test questions and answers in the LRS, in English.
// If a question or option is added, reordered or removed in the sheet without
// updating testItems.js, statements would be filed under the wrong item.
ok(TEST_ITEMS.length === en.story.rounds.length,
  `testItems.js has ${TEST_ITEMS.length} items but story.rounds has ${en.story.rounds.length}`)
for (const [i, round] of en.story.rounds.entries()) {
  const item = TEST_ITEMS[i]
  if (!item) continue
  ok(item.slug && item.name, `testItems[${i}] needs a slug and a name`)
  for (const option of round.options)
    ok(has(item.options, option.k),
      `testItems[${i}] (${item.slug}) has no slug for option ${option.k}`)
  const correct = round.options.filter((o) => o.correct === true)
  ok(correct.length === 1, `story.rounds[${i}] should have exactly one correct option, has ${correct.length}`)
}

/* WHICH option is correct, declared in testItems.js and checked in EVERY
   language. The sheet lives outside this repo, and a November 2026 rewrite of
   it moved the answers on items 1 and 3. Nothing failed, so the option slugs
   went on naming the old reasoning and every answer reached the LRS under the
   wrong label. Checking the declaration against all four locales also catches
   a half-finished re-import, where one language disagrees with the rest. */
for (const [code, dict] of Object.entries(dictionaries)) {
  const rounds = dict.story?.rounds
  ok(Array.isArray(rounds) && rounds.length === TEST_ITEMS.length,
    `${code}: story.rounds has ${rounds?.length} round(s), testItems.js has ${TEST_ITEMS.length}`)
  TEST_ITEMS.forEach((item, i) => {
    const round = rounds?.[i]
    if (!round) return
    ok(has(item, 'correct'), `testItems[${i}] (${item.slug}) must declare which option is correct`)
    const marked = round.options.filter((o) => o.correct === true).map((o) => o.k)
    ok(marked.length === 1 && marked[0] === item.correct,
      `${code}: story.rounds[${i}] (${item.slug}) marks ${marked.join('+') || 'nothing'} correct, but `
      + `testItems.js declares ${item.correct}. If the sheet changed the answer, the option slugs `
      + `almost certainly need rewriting too — they name the reasoning, not the letter.`)
  })
}
/* The WORDING those slugs were written against. The check above catches the
   answer moving between options; it is blind to an option reworded in place,
   which keeps its key and its tick while its slug goes on naming reasoning
   the option no longer expresses. That is how the November drift stayed
   invisible. Fingerprint the English title and options, and any rewording
   fails here once — deliberately noisy: the fix is to re-read the options,
   confirm each slug still describes one, and paste the new hash in. */
const norm = (text) => String(text).replace(/\s+/g, ' ').trim()
const itemHash = (round) => createHash('sha1')
  .update([norm(round.title), ...round.options.map((o) => norm(o.text))].join(' ~ '))
  .digest('hex').slice(0, 10)

for (const [i, round] of en.story.rounds.entries()) {
  const item = TEST_ITEMS[i]
  if (!item) continue
  ok(has(item, 'textHash'), `testItems[${i}] (${item.slug}) needs a textHash — see itemHash()`)
  const actual = itemHash(round)
  if (item.textHash && item.textHash !== actual) {
    const shown = round.options
      .map((o) => `        ${o.k} ${String(item.options[o.k]).padEnd(32)} "${norm(o.text)}"`)
      .join('\n')
    ok(false, `story.rounds[${i}] (${item.slug}) has been reworded since its slugs were written.\n`
      + `      Re-read the options against their slugs; update any that no longer fit, then set\n`
      + `      textHash: '${actual}' (was '${item.textHash}').\n${shown}`)
  }
}

/* ---- Every language must be able to SOLVE the three code puzzles ----

   These are the two places where a translation can lock a player out with
   nothing on screen to say why, so they are checked in all four languages
   rather than trusted.

   1. The Influencer Avenue keypad spells the post's label in the player's
      language, on that language's emoji keypad (KEYPADS). toKeypadWord folds
      away accents the keypad has no key for and maps the stroke letters by
      hand, but it cannot invent a key: a Cyrillic
      label folds to nothing, leaving a stage whose answer is the empty string
      and which therefore can never be completed.
   2. The Ads Corridor and the Persuasion Lab build their exit code from one
      highlighted letter per poster, set per language. If a poster's letter
      does not occur in that poster's own copy there is nothing to highlight,
      so the code can never be read off the wall. */
for (const [code, dict] of Object.entries(dictionaries)) {
  const labels = dict.rooms?.influencer?.labels || {}
  const keypad = keypadFor(code)
  const KEYPAD = new Set(keypad.map(([, letter]) => letter))
  for (const [id, label] of Object.entries(labels)) {
    const word = toKeypadWord(label, keypad)
    ok(word.length > 0,
      `${code}: rooms.influencer.labels.${id} ("${label}") has no letter the emoji keypad can spell, `
      + 'so that post could never be decoded. The label must use the Latin alphabet.')
    // A letter the fold threw away, rather than folded — see STROKE_LETTERS.
    for (const ch of String(label)) {
      if (/\p{L}/u.test(ch) && toKeypadWord(ch, keypad) === '') {
        ok(false, `${code}: rooms.influencer.labels.${id} ("${label}") loses "${ch}" on the way to the `
          + 'keypad. Add it to STROKE_LETTERS in gameData.js, or pick a label without it.')
      }
    }
    for (const ch of word) {
      ok(KEYPAD.has(ch), `${code}: rooms.influencer.labels.${id} needs the letter "${ch}", `
        + `which no emoji on the ${code} keypad (KEYPADS in gameData.js) stands for.`)
    }
  }

  for (const room of ['ads', 'persuasion']) {
    const posters = dict.rooms?.[room]?.posters
    if (!Array.isArray(posters)) continue
    posters.forEach((poster, i) => {
      const letter = poster?.letter
      if (letter === undefined) return
      ok(/^[A-Za-z]$/.test(String(letter)),
        `${code}: rooms.${room}.posters[${i}].letter is "${letter}" — it must be a single A–Z letter, `
        + 'because the player types the finished code on a keyboard.')
      /* Everything the poster SAYS, which is where the letter has to be
         hiding. `letter` itself is excluded: it is a string on the same
         object, so including it made this test pass on its own answer. */
      const copy = Object.entries(poster)
        .filter(([k, v]) => k !== 'letter' && typeof v === 'string')
        .map(([, v]) => v).join(' ').toUpperCase()
      ok(copy.includes(String(letter).toUpperCase()),
        `${code}: rooms.${room}.posters[${i}] has to hide the letter "${letter}", but that letter does `
        + 'not appear anywhere in its text, so there is nothing to highlight and the code cannot be read.')
    })
  }
}

const slugs = TEST_ITEMS.map((t) => t.slug)
ok(new Set(slugs).size === slugs.length, 'testItems.js slugs must be unique')
for (const [i, item] of TEST_ITEMS.entries()) {
  const vals = Object.values(item.options || {})
  ok(new Set(vals).size === vals.length, `testItems[${i}] (${item.slug}) has duplicate option slugs`)
}

if (problems.length) {
  console.log(`❌ ${problems.length} dynamic-key problems:`)
  for (const p of problems) console.log('  - ' + p)
  process.exit(1)
} else {
  console.log('✅ Dynamic i18n namespaces (nodes, items, and all room collections) look consistent.')
}
