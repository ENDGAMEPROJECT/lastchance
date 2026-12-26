# The Physical Internet — Educational Escape Room

An interactive, cyberpunk-styled escape room that teaches young people how online
**advertising, scams and fraudulent websites** actually work. The player has 40 minutes
to travel a "physical internet" city, gather evidence, and convince their friend — whichever
of the two characters they did not pick — not to buy a too-good-to-be-true viral deal. The
fake "today only" countdown does not end the run when it expires: the outcome is sealed, but
the player carries on through the remaining districts and still faces the conversation.

Built with **React 18 + Vite**. All interactive elements are hand-built with HTML/CSS/SVG
(no game engine, no external UI libraries — zero runtime UI dependencies). All copy runs
through a lightweight in-house i18n layer.

## Run it

```bash
npm install       # installs into ./node_modules only
npm run dev        # dev server at http://localhost:5173
npm run dev:debug  # dev server with debug mode on (all nodes unlocked, jump buttons)
npm run build      # production build into ./dist (base path /lastchance/)
npm run preview    # preview the production build
npm run check:i18n   # every referenced i18n key exists (static + dynamic)
npm run check:xapi   # every track() call names a real verb, object and parent
npm run check:assets # every catalogued image exists, every used image is catalogued
npm run check:all    # all three, then a production build
npm run i18n:import  # pull translations from the Google Sheet into src/i18n/locales
npm run i18n:export  # mirror the Sheet to docs/translations/*.csv, validating placeholders
```

Run `npm run check:all` before pushing: the three checks catch the mistakes a build
cannot see — a missing translation key, a `track()` call naming a verb that does not
exist, an image the preloader promises but nobody shipped.

`check:i18n` also guards what the Sheet can break from outside the repo: which pre/post-test
option is correct (in all four locales), whether an item has been reworded since its xAPI
slugs were written, and whether every language can still spell the Influencer keypad word and
find its corridor code letters. All three have gone wrong at least once.

## The game

The whole game runs inside a fixed **1280×720 (16:9) stage** that is scaled as a single unit
to fit the window and letterboxed (`components/Stage.jsx`), so the layout never reflows.

Flow of screens (see the `screen` state in `GameContext`, routed in `App.jsx`):

1. **Welcome** — pick an alias, age, language, and character. Each helps the other spot the NovaPad scam. **The two characters are named per language** (`names.<id>.nominative` in the Sheet): Mia/Max in English, María/Marcos in Spanish, Minna/Markku in Finnish, Mila/Marko in Serbian. Art, gender and the per-friend copy are keyed by ID, so a rename touches only the dialogue. This choice controls the speakers, hints, data report and ending throughout the run. The Algorithm Control Room displays the friend's figure: `max-figure-nobg.png` when playing Mia, `mia-figure-nobg.png` when playing Max.
2. **Pre-test chat** — a messaging-app conversation with the friend, who shows a viral
   flash-sale post (a live phone **Product Preview** with a spoofed URL and a ticking "today
   only" timer) and asks whether to buy. Three items, each a claim about the deal of which
   exactly one is true. Answers are recorded with no feedback — the same three return at the
   end — which is what makes the pair comparable.
3. **The Map** — four puzzle districts + two corridors on an oval "racetrack" progress map,
   under a 40-minute countdown, with an inventory **Bag** (tools + evidence).
4. **Post-test chat** — the finale: the player returns to the conversation and must use the
   evidence to talk the friend out of the purchase. **The clock stops here**, retries
   included, so a wrong answer is never confounded with running out of time to think.
5. **Win / Lose** — all three right and the countdown never expired during the puzzles, and
   the friend is convinced. If it did expire, the friend buys whatever is argued.

| # | Node | Type | Teaches |
|---|------|------|---------|
| 1 | **Link District** | Puzzle | Spot & block fraudulent look-alike URLs (typosquatting, homoglyphs, http vs https, odd TLDs). Doors open to reveal the site; order is shuffled. Reward: *Emoji Decoding Card*. |
| 2 | **Roulette Corridor** | Corridor | Spin two rigged wheels at least twice each and choose Rigged or Not rigged. Both are rigged, in the two opposite ways the lesson needs: one always lands on the same token coupon, the other never lands on a prize at all and nudges you to spin again. Icons accompany the translated labels; there are no extra reasoning choices. |
| 3 | **Influencer Avenue** | Puzzle | An explainer defines the three labels, then the player decodes the emoji notes with the *Emoji Card* **and drags each onto the post it describes**. Decoding gives the vocabulary; placing it needs the post's tell-tale sign. Then a simulated reverse-image-search to spot fake/AI products. Reward: *Data Report*. |
| 4 | **Algorithm Control Room** | Puzzle | How personalization equations target ads using your demographics, follows & insecurities. Reward: *Truth Flashlight*. |
| 5 | **Ads Corridor** | Corridor | A cursor-tracked "Truth Flashlight" (carried in from the Algorithm Room) burns away the gloss to reveal the fine print + a hidden exit code. |
| 6 | **Persuasion Lab** | Puzzle | Name the persuasion technique on each poster (FOMO, social proof, urgency…) by dragging frames onto them, then type the revealed password into the computer's terminal. No right/wrong feedback on placement, on purpose: it keeps the player reasoning rather than brute-forcing. The HUD carries a **Persuasion techniques** button in this room only. |

The finale is the **Post-test** conversation (there is no separate "Final Decision" node).

**Reward chain.** Solving a puzzle grants the tool the next one needs, revealed on the "cleared"
bar (`RoomFrame`'s `reward` prop): Link District → 🔑 *Emoji Card* (Influencer Avenue) →
📄 *Data Report* (opens the Algorithm Room) → 🔦 *Truth Flashlight* (Ads Corridor). Items live in
`ITEMS` (`gameData.js`); their names/descriptions are i18n'd under `items.*`.

## Challenges mode (the puzzles on their own)

The six puzzles can also be played on their own, without the story, timer, map or tests, from
addresses that nothing in the game links to (they are meant for teaching materials):

| Address | Opens |
|---|---|
| `https://endgameproject.github.io/lastchance/challenges/` | the challenge panel: six cards, any order, replayable |
| `…/challenges/link-district/` | Link District |
| `…/challenges/roulette-corridor/` | Roulette Corridor |
| `…/challenges/influencer-avenue/` | Influencer Avenue |
| `…/challenges/algorithm-control-room/` | Algorithm Control Room |
| `…/challenges/ads-corridor/` | Ads Corridor |
| `…/challenges/persuasion-lab/` | Persuasion Lab |

Add `?lang=es` (or `en`, `fi`, `sr`) to any of them to open it in that language. The site root
is still the escape room, unchanged.

Without the story around them, the challenges explain themselves. Each opens on a briefing:
what it is about (the Algorithm Control Room introduces Max, the teenager whose ad profile the
player watches being built) and how to play, step by step. Each ends with a conclusion: a
summary and a short list of what the player learned, in place of the story's "cleared" text.
The steps can be re-read under Hints.

In this mode the HUD has Hints, the Bag (all three tools from the start, since there is no reward
chain), a **Challenges** button back to the panel and a **language** picker. Completed challenges
get a ✓ for the rest of the tab's session. xAPI statements carry the extension
`…/ext/mode = challenges`, from an anonymous actor of their own.

How it works: `game/challengeRoutes.js` holds the slugs; `main.jsx` renders `ChallengesApp` +
`ChallengesProvider` instead of `App` + `GameProvider` when the page is opened under
`challenges/`. The provider fills the same `GameContext`, so the rooms are shared, not copied.
GitHub Pages has no fallback to `index.html`, so the build writes a copy of it into
`dist/challenges/` and each `dist/challenges/<slug>/` (plugin in `vite.config.js`). In dev,
open `http://localhost:5173/challenges/`.

Its copy is in the translation Sheet, tab **Minigames** (keys `challenges.*`; a snapshot is
`docs/translations/Minigames.csv`). Per challenge, `challenges.rooms.<node id>` holds `about`,
`steps.0…`, `summary` and `learned.0…`; the briefing and conclusion are drawn by
`components/ChallengeGuide.jsx`, which `RoomFrame` uses only in this mode. Rows can be added to
`steps` or `learned` freely. `npm run check:i18n` checks that every challenge has all four in
every language and that no `{variable}` in them goes unfilled.

## Reading waits, and the experiment on them

Most feedback in the room is held before the player can move on: a continue
button fills over the time its text takes to read (`game/readingGate.js`), and a
narrated line holds after it has finished typing (`settings.typewriter.holdMs`).
Both exist to stop a class clicking through the explanation that carries the
lesson — and both cost time a lesson may not have.

Whether they earn that cost is an open question, so the room alternates:

| day of the month | behaviour |
|------------------|-----------|
| **odd** | no wait at all |
| **even** | the usual wait |

By day rather than by player: a class shares a lesson, so a room that waited for
one pupil and not the next would be noise in the data and confusion in the room
— and over a term the two arms land on roughly equal numbers of groups.

The arm is decided on a tab's first load and then kept in `sessionStorage` for
as long as that tab lives, so a run started at 23:58 and refreshed at 00:01
finishes in the arm it began in rather than belonging to neither. It expires
with the tab, like the saved run and the actor, so the next class on a shared
machine gets its own day's arm.

`?forcewait=1` always waits and `?forcewait=0` never does, whatever the date,
for showing both in one sitting. [Debug mode](#debug-mode) never waits either;
`?forcewait=1` overrides that, so the waits themselves can still be debugged.

Every run records which arm it was in as the xAPI extension `ext/readingWaits` —
`on` or `off` when the calendar chose, `forced-on` or `forced-off` when a person
did, by parameter or by debug — so demonstration runs can be left out of the
comparison and never counted as a day's own data.

Only the *waiting* is switched off. Lines still type at their normal speed: a
line cannot be read before it has been typed, so shortening that would cut into
reading rather than into waiting.

The switch is `game/readingWait.js`, read once per page load.

## Debug mode

Handy for jumping straight to a screen or unlocking every node while building.

- Turn on with `npm run dev:debug`, or append **`?debug`** to the URL (`localhost:5173/?debug`).
- **`?screen=<name>`** jumps straight to a screen (implies debug): `pretest`, `enter` (portal arrival, intro skipped), `posttest`, `win`, `lose`. The **Skip intro → Portal** button (welcome/pre-test HUD and the map jump bar) does the same.
- **`?screen=posttest&scenario=inTime`**: all puzzles completed, 5 minutes left.
- **`?screen=posttest&scenario=timeout`**: time expired before all puzzles were completed; the post-test runs without a countdown.
- Debug buttons **Test · 5:00** and **Test · 0:00** on the Map and post-test/end-screen HUD restart either case with fresh answers.
- When on, the Map shows all nodes unlocked plus "jump to" buttons for the test/end screens.
- Flags live in `src/game/settings.js` (`DEBUG`, `DEBUG_SCREEN`).

## Project structure

```
src/
  main.jsx                 App bootstrap (wraps I18nProvider + GameProvider)
  App.jsx                  Screen router + ROOMS registry + staged asset preload
  game/
    gameData.js            Node graph, items, codes, emoji key, narrative (structure)
    GameContext.jsx        Run state: screen, progress, inventory, evidence, timer
    settings.js            Tunables (timer, typewriter pacing, reminders) + DEBUG flags
    session.js             Run persistence: save/restore a run, the survey flag, the locale
    xapi.js                Learning-analytics statements: verb/object catalogue + track()
    assets.js              bgUrl() — resolves public asset paths against the base URL
    preloadAssets.js       Preloads the current screen and its next destination
    sound.js               playSound()/preloadSound()/stopSound() + global mute (persisted); base-URL aware
  i18n/
    index.jsx              useT()/useI18n() hooks, provider, {var} interpolation, locale registry
    characterText.js       interpolate() + the character variables, incl. declined names
    dictionaries.js        Merges the generated locales with the local UI-copy files
    locales/
      en|es|fi|sr.js       Generated from the translation Sheet — do not edit by hand
      session.js           Resume-dialog copy, preserved across an import
      fullscreen.js        Fullscreen/timer button labels, preserved across an import
      orientation.js       "Turn your phone" copy, preserved across an import
  components/
    Stage.jsx              Fixed 1280×720 stage, scaled to fit (exposes useStage().scale)
    HUD.jsx                Top bar: countdown, Bag, Map, sound on/off toggle
    GameMap.jsx            Serpentine district map / progress tracker (3D station art)
    RoomFrame.jsx          Shared room chrome (briefing gate, bg slot, dim overlay, reward reveal, "cleared" bar)
    RoomNav.jsx            In-room viewpoint navigator (◀ ▶ stations, e.g. Algorithm Room)
    Conversation.jsx       Messaging-app chat UI (typewriter, online/typing status) for the tests
    ProductPreview.jsx     Phone flash-sale post: spoofed non-clickable URL + live countdown
    Modal.jsx              Reusable neon modal
    SessionDialog.jsx      Resume-or-restart choice when a saved run is found
    SurveyModal.jsx        End-of-run feedback survey (sections driven by the Sheet)
    screens/LandingCredits.jsx  EU funding + ENDGAME logos on the welcome screen
    dnd/Dnd.jsx            Pointer-based drag-and-drop primitive (scale-aware, tap-to-place)
    screens/               Welcome, Intro, Pretest, Posttest, EndScreens (Win/Lose)
  rooms/                   One component per district/corridor (+ co-located CSS)
  styles/global.css        Cyberpunk design system (tokens + utilities)
```

## Backgrounds & images

Every room is rendered inside `RoomFrame`, which accepts a `bgImage` prop and paints it
behind the interactive layer via the `.bg-slot` style (see `global.css`). Screens paint
their own `.bg-slot` directly.

**Important — use `bgUrl()` for every image path.** In production the app is served under
`/lastchance/`, so bare `/bg/...` paths 404. `src/game/assets.js` exposes `bgUrl(name)`,
which prefixes Vite's `import.meta.env.BASE_URL` (i.e. `/` in dev, `/lastchance/` in prod).

1. Put an image in `public/bg/` (e.g. `public/bg/influencer.png`).
2. In that room's component: `import { bgUrl } from '../game/assets.js'` and pass
   `<RoomFrame node={node} bgImage={bgUrl('influencer.png')} …>`.
3. For a raw CSS background, use ``style={{ backgroundImage: `url(${bgUrl('map.png')})` }}``.
4. Add the file name to the appropriate room/screen group in `src/game/preloadAssets.js`.
   `GAME_IMAGES` collects those groups; it is never downloaded as one batch.
   `npm run check:assets` enforces both directions — a catalogue entry naming a file that is
   not there (which fails silently at runtime, by design, and shows up as a blank frame), and
   an image the source uses that the catalogue never mentions (which then downloads
   mid-scene, the exact stutter the preloader exists to prevent). Paths built from data at
   runtime cannot be read statically, so the check lists them for a human instead.
5. Tune opacity/blend in `.bg-slot` (global.css) if the image competes with the UI.

**Map station art** lives in `public/bg/map/` — `map-bg.png` (the city backdrop, no path baked in;
the neon trail is SVG drawn in `GameMap.jsx`), plus a `node-<key>-color.png` / `node-<key>-gray.png`
pair per station (`start, link, roulette, influencer, algorithm, ads, persuasion, final`) and
`lock-closed.png`. The node art is transparent 512×512 PNGs of an icon on a podium; the color and
gray renders must stay pixel-aligned, since the map swaps one file name for the other. Reference
them as `bgUrl('map/node-link-color.png')` — the folder is part of the name.

Notes: PNGs render best around **1376×768**; animated **GIFs** are supported (browsers clamp
very short frame delays, so encode e.g. 50 frames × 20 ms to play a 1 s loop). Prompt files
for generating these backgrounds live in `junk/bg_prompts/` (gitignored).

**Staged preloading.** Welcome loads its background, then prepares only the selected
character's pre-test images. During the pre-test, the shared portal video, arrival art and
map warm up. The arrival prepares the first room; the map prepares the next uncleared
node; each room prepares its successor (or the post-test after the last room).
Influencer images use the selected language, and reports/profile art use the friend's
character. At most three preload requests run together, with the current screen first.
Navigation replaces pending work, already loaded files are reused, and failed/stalled
requests do not block the queue. Screens still render immediately.

## Sound

Sound effects live in `public/sounds/` and play through `src/game/sound.js`:

- `playSound(name, volume?, startAt?)` — best-effort play (autoplay/missing-file errors are
  swallowed); `preloadSound(name)` warms a clip on room entry; `stopSound(name)` halts a long
  clip (e.g. the roulette spin whir). Paths resolve via `soundUrl()` against `BASE_URL`, so
  they work under `/lastchance/` in production — the same base-path rule as images.
- **Global mute** — `isMuted()/setMuted()` back the 🔊/🔇 toggle in the HUD; the choice is
  persisted to `localStorage` and `playSound` short-circuits when muted.
- Wired in for tactile feedback: door open/close/blocked/rotate (Link District), roulette
  spin + win, a "correct" twinkle and a shared `wrong.mp3` on any incorrect answer, and an
  inventory chime fired centrally from `GameContext` whenever a new item is earned.
- **Background ambience** — one looped bed at a time, named by the screen with
  `setAmbience('internet' | 'school' | null)` and cross-faded over `settings.ambience.fadeMs`.
  The tracks and their volumes are config (`settings.ambience.tracks`), so the school hum sits
  far quieter than the Physical Internet's. Muting pauses the bed and unmuting brings it back,
  rather than restarting it.

To add a sound: drop the file in `public/sounds/`, then `playSound('file.mp3')` (and optionally
`preloadSound('file.mp3')` on mount).

## Resuming a run

A refresh used to cost the whole run. The reducer state is plain JSON, so it is saved to
`sessionStorage` on every change and offered back on the next load: `SessionDialog` names
what is at stake — districts cleared, time left, where the run stands, what it is carrying
— and the player chooses **Resume**, **the survey**, or **Start over** (which then asks for
confirmation). Nothing is restored silently, which would strand someone who wanted a fresh
start on a stranger's half-finished game.

`sessionStorage` rather than `localStorage` on purpose, matching where the xAPI actor is
kept: on a shared classroom machine the next student starts their own run instead of
inheriting the previous one under a stale identity. One marked line in `session.js` switches
it. The clock does not advance while the page is closed, so a refresh costs no time — and
gives nobody a reason to refresh for more. Persistence is off in debug mode.

**Known limit:** rooms keep their puzzle state in their own components (blocked doors,
framed posters, a typed code), none of which is saved. A refresh mid-puzzle returns the
player to the district with the puzzle restarted. Lifting that state into the reducer would
make resuming seamless; it would touch all six rooms.

## Feedback survey

A short survey (`SurveyModal`), modelled on the one in the ECHO escape room so results from
the two rooms line up. Offered on both endings, from the resume dialog for any saved run, and
in the map header once the countdown has expired — a class period ends when it ends, and a run
that stopped early is the one whose feedback is worth having. All three go through
`SurveyButton`. Four sections — a 1–5 opinion, two 1–7 blocks,
and free text — are config rather than markup, so the item count is whatever the Sheet
holds, in every language: adding a question is a row, not a code change. Ratings are
required, the comment box is not. It is asked once per run (`session.js`), so answering it
anywhere satisfies the end screen too — it shows its thanks line instead of asking again.
Submitting opens the end options: restart, or the ENDGAME project site.

**Restarting asks first**, both from the endings and from the resume dialog: `reset()` drops
the saved run, the evidence and the survey ask, and it is reachable from exactly one button.

## Learning analytics (xAPI)

`src/game/xapi.js` sends statements to an LRS. Configure it in `.env` (gitignored; see
`.env.example`) with `VITE_XAPI_ENDPOINT` and `VITE_XAPI_AUTH` — and as Actions secrets for
the deployed build (see **Deploying**). With either missing, tracking is silently disabled
and the game plays normally: no statement ever blocks or breaks gameplay.

Because failure is silent by design, **nothing is logged unless debug mode is on** — append
`?debug` to diagnose a deployed build. Verbs, objects and parent activities live in one
catalogue, and `npm run check:xapi` verifies every `track()` call names entries that exist,
which a build cannot see (most calls live in handlers that never run during a render).

**An activity must mean the same thing in every language.** Nothing localisable enters an id
or a name: the characters are renamed per language, so the algorithmic profile is named by the
friend's gender and the character choice records the pairing, not the name. The pre/post-test
items carry stable English slugs in `game/testItems.js`, naming the reasoning an option
represents rather than its letter. Numbered ids (`objects/posts/<n>`) are declared on the
item, never derived from array position, so a reorder cannot silently re-point them.

## Editing text / adding a language

**A translation Google Sheet is the single source of truth.** `src/i18n/locales/{en,es,fi,sr}.js`
are generated from it and carry a "do not edit by hand" banner — an edit there survives until
the next import and then vanishes. The game ships in English, Spanish, Finnish and Serbian.

- **Edit copy**: change the cell in the Sheet, then `npm run i18n:import`. The tabs it reads are
  listed in `TABS` (import and export scripts). Google answers a request for a missing tab with
  the first tab instead of an error, so both scripts stop if a listed tab isn't in the Sheet
  rather than import the wrong one.
- **Review copy**: `npm run i18n:export` mirrors every tab to `docs/translations/<Tab>.csv`,
  which is readable, diffable and easy to bulk-edit before pasting back.
- **Validate**: `npm run check:i18n`, and the export reports any placeholder problem.

Interpolation uses `{name}` placeholders, e.g. `t('intro.hook')` with `{friend}`.

**Never translate a variable name.** `interpolate()` substitutes by exact name and leaves
anything else in the string, so a Serbian `{okrug}` where the call site passes `{district}`
ships literal braces to the player. The export repairs the cases it can prove and fails
loudly on the rest.

**Declined names.** `{friend}` only works as a subject. Finnish and Serbian inflect the name
itself, so a `names.<character>.<form>` row in the Sheet becomes the variable
`{friend_<form>}` — `names.mia.genitive` makes `{friend_genitive}` render "Minnan" in Finnish
and "Mile" in Serbian. One string then serves both characters, and a translator can add or
fix a case without a code change.

**The nominative comes from the Sheet too**, so a language can rename the characters outright:
`names.<id>.nominative` feeds `{friend}`, `{player}` and `{friend_nominative}` alike. Two
consequences: never compare the display name to decide who is speaking (use the character ID),
and a string that spells a name out instead of interpolating it will keep the old one.

**UI copy that must survive an import** — the resume dialog, the fullscreen and rotate
prompts — lives in small local files (`src/i18n/locales/session.js`, `fullscreen.js`,
`orientation.js`) merged in `dictionaries.js`. A Sheet value of the same key takes priority.

**Adding a language**: add a column to the Sheet, register the code in
`scripts/i18n-import.mjs` (`LANGS`) and in `src/i18n/index.jsx` (`LOCALE_NAMES`), and drop
an EU funding logo at `public/logos/eu-cofunded-<code>.png`. The Welcome picker populates
itself from `AVAILABLE_LOCALES`.

## Deploying

`npm run build` sets the base path to `/lastchance/`. On push to `main`, a GitHub Actions
workflow (`.github/workflows/deploy.yml`) rebuilds and publishes `dist/` to the `gh-pages`
branch. Because of the base path, always reference assets through `bgUrl()` (above) — bare
absolute paths work in dev but break on the deployed site.

Vite inlines `VITE_`-prefixed variables at build time, so the deployed build needs the xAPI
credentials in the workflow's environment: they are repository **Actions secrets** named
`VITE_XAPI_ENDPOINT` and `VITE_XAPI_AUTH`, read by the build step. Without them the build
still succeeds and tracking is simply off — silently, which is the trap. After a deploy,
hard-reload before concluding anything is broken: the hashed bundle is new but a cached
`index.html` can still point at the old one.

## Funding & credits

<img src="docs/eu-cofunded-readme.png" alt="Co-funded by the European Union" height="60">

Produced within the **ENDGAME** project — *Escaping New Disinformation through Gamified
cross-border Media literacy Education* — at <https://endgameproject.github.io/>.

Funded by the European Union. Views and opinions expressed are however those of the
author(s) only and do not necessarily reflect those of the European Union or the European
Education and Culture Executive Agency (EACEA). Neither the European Union nor EACEA can be
held responsible for them.

The emblem above sits on a dark panel because the file is the *WHITE* variant — white
artwork, which would be invisible on a light README background. The welcome screen carries
the same two logos (`components/screens/LandingCredits.jsx`). The
EU emblem ships as one officially-issued file per language —
`public/logos/eu-cofunded-<locale>.png`, the horizontal RGB *WHITE* variants from the
Commission's co-funded logo packs, white artwork on transparent for a dark background. A
locale with no file falls back to English, so adding a language is a new file.
