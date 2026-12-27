# Last Chance to Escape — The Physical Internet

An educational escape room about how online **advertising, scams and fraudulent
websites** actually work. The player has forty minutes to cross a cyberpunk
"physical internet", gather evidence, and talk a friend out of a
too-good-to-be-true viral deal.

**[Play it](https://endgameproject.github.io/lastchance/)** · four languages
(English, Spanish, Finnish, Serbian) · about 45 minutes · built for secondary
classrooms.

The countdown is part of the lesson rather than a fail state: when the fake
"today only" timer expires the outcome is sealed, but the player carries on
through the remaining districts and still faces the conversation.

---

## The game

1. **Welcome** — pick an alias, age, language and character. The two characters
   are named per language (Mia/Max, María/Marcos, Minna/Markku, Mila/Marko);
   art and dialogue are keyed by id, so a rename touches only the copy.
2. **Pre-test** — a chat with the friend, who shows a flash-sale post with a
   spoofed URL and a ticking timer. Three claims, exactly one true each.
   Answers are recorded without feedback; the same three return at the end,
   which is what makes the pair comparable.
3. **The map** — four districts and two corridors under a forty-minute clock,
   with a bag of tools and evidence.
4. **Post-test** — the finale: use the evidence to change the friend's mind.
   The clock stops here, retries included, so a wrong answer is never confused
   with running out of time to think.

| # | District | Teaches |
|---|----------|---------|
| 1 | **Link District** | Spotting fraudulent look-alike URLs — typosquatting, homoglyphs, http vs https, odd TLDs. Reward: the *Emoji Decoding Card*. |
| 2 | **Roulette Corridor** | Rigged prize wheels. Both are rigged, in the two opposite ways the lesson needs: one always lands on the same token coupon, the other never lands on a prize at all. |
| 3 | **Influencer Avenue** | Sponsorship labels — decode the emoji notes, then place each on the post it describes. Then a simulated reverse-image search for fake and AI-generated products. Reward: the *Data Report*. |
| 4 | **Algorithm Control Room** | How targeting equations use demographics, follows and insecurities. Opened with a code from the Data Report. Reward: the *Truth Flashlight*. |
| 5 | **Ads Corridor** | A cursor-tracked flashlight burns away the gloss to reveal the fine print — and a hidden exit code. |
| 6 | **Persuasion Lab** | Name the technique on each poster (FOMO, social proof, urgency…), then type the revealed password. No right/wrong feedback on placement, on purpose: it keeps the player reasoning rather than brute-forcing. |

Each puzzle grants the tool the next one needs — Emoji Card → Data Report →
Truth Flashlight — so the chain itself carries the player forward.

The whole game runs inside a fixed 1280×720 stage, scaled as one unit and
letterboxed, so the layout never reflows.

## Run it

Node 20.19+ (or 22.12+) and npm 9+.

```bash
git clone https://github.com/ENDGAMEPROJECT/lastchance
cd lastchance
npm install
npm run dev
```

| Command | What it does |
|---------|--------------|
| `npm run dev` | Development server |
| `npm run dev:debug` | Development server with debug mode on |
| `npm run build` | Production build, relative base — runs from any path |
| `npm run build:gh-pages` | Build pinned to `/lastchance/` for GitHub Pages |
| `npm run check:all` | Every check below, then a build |
| `npm run i18n:import` | Rebuild the translations from the master Sheet |
| `npm run i18n:export` | Mirror the translations to CSV for review |

The checks are worth knowing about, because they catch the things that only
surface in front of a class: `check:i18n` that every key resolves and every
language marks the same test answers correct, `check:xapi` that the statement
catalogue matches the call sites, and `check:assets` that every catalogued
image exists and every referenced one is catalogued.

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

Those copies are written only by a build with an **absolute** base
(`npm run build:gh-pages`), which is what the workflow runs. A relatively based
`npm run build` — a room exported to run from any path — ships the escape room
alone: a `./` base gives neither working asset paths at `challenges/<slug>/` nor
anything for the route parser to measure a pathname against.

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

`npm run dev:debug`, or `?debug` on any build, unlocks every district and drops
you on the map. `?screen=<name>` jumps straight to a screen — `pretest`,
`posttest`, `enter`, `win`, `lose` — and `?character=max` starts as Max.

## Changing the content

**The translation Sheet** is the source of truth here.
`npm run i18n:import` regenerates `src/i18n/locales/{en,es,fi,sr}.js`, which
carry a "do not edit by hand" banner: an edit there survives until the next
import and then vanishes.

Interpolation uses `{name}` placeholders, and **a variable name must never be
translated** — `interpolate()` substitutes by exact name, so a Serbian
`{okrug}` where the code passes `{district}` ships literal braces to the
player. Finnish and Serbian also inflect names, so a `names.<character>.<form>`
row becomes `{friend_<form>}`; one string then serves both characters.

**A content bundle** lets someone run a different room on this same build
without touching the code. If a `content/` folder is served next to
`index.html`, the dictionaries, the four puzzle codes, the pre/post-test answer
key and the countdown come from there — which is what the [authoring
tool](https://endgameproject.github.io/authoring-tool/) produces.

It is opt-in by presence: with no such folder, nothing changes, and a bundle
that is missing or malformed is ignored. See
[`content/README.md`](content/README.md) for the layout and
`content/schema.json` for the contract.

Two of the codes are genuinely **different in every language**: each locale
circles its own letters, so the Ads Corridor wall spells SAVE, CEBO, ANSA or
TRIK. They live in the dictionary, not in the code.

## Media, and why a bundle does not carry it

The room needs about 40 MB of backgrounds, products and clips against a few
hundred kilobytes of code. A bundle therefore names a `media.baseUrl` and the
images, sounds and videos load from a site that already serves them — which is
what makes an exported room small enough to email. Clear that setting and drop
the media next to `index.html` to run with no network at all.

Every image has a lighter `.webp` copy made by `scripts/optimize-images.mjs`;
code names the original and the copy is swapped in when one exists.

## Configuring a deployment

`config.json`, beside `index.html`, is read at run time and holds what an
installation owns rather than what a room is:

```json
{ "platform": "standalone", "xapi": { "endpoint": "https://your-lrs/data/xAPI", "auth": "Basic …" } }
```

Leave `xapi` out and the room reports nothing. Anything in this file is
readable by whoever opens the room, so use a write-only LRS key. There is no
`router` setting: the game is one page, so it runs the same on a plain file
server as on a host that rewrites paths.

`?locale=es` opens the room in a language it carries, for a link handed to a
class.

## Deploying

`npm run build` produces a **relative** base, so the result runs from wherever
it is served. `npm run build:gh-pages` pins `/lastchance/`, which is what the
Actions workflow runs on a push to `main` before publishing to `gh-pages`.

Vite inlines `VITE_`-prefixed variables at build time, so the deployed build
takes its xAPI credentials from repository Actions secrets
(`VITE_XAPI_ENDPOINT`, `VITE_XAPI_AUTH`). Without them the build still
succeeds and tracking is simply off — silently, which is the trap. Prefer
`config.json` for anything you publish.

## Learning analytics

The app emits xAPI statements for the events that matter pedagogically: the run
starting and ending, each district entered and cleared, right and wrong
answers, hints consulted, tools used, and both tests item by item. The
statement catalogue is `src/game/xapi.js`, one `track()` call per row of the
project's xAPI sheet. Without an endpoint configured, nothing is sent and the
game plays normally.

## How it is built

React 18 + Vite. Every interactive element is hand-built with HTML, CSS and
SVG — no game engine, no UI library — and all copy runs through a small
in-house i18n layer.

```text
src/
  main.jsx              Boot: content bundle, config, providers
  App.jsx               Screen router, room registry, staged asset preload
  content/              Optional content bundle and deployment config
  game/                 Node graph, run state, settings, sound, assets, xAPI
  i18n/                 useT(), interpolation, dictionaries, generated locales
  components/           Stage, HUD, map, room chrome, drag-and-drop, screens
  rooms/                One component per district and corridor
content/
  schema.json           The content-bundle contract
  README.md             What a bundle holds and what it cannot change
```

A run is saved as it goes, so a reload resumes rather than restarts.

## Funding & credits

<img src="docs/eu-cofunded-readme.png" alt="Co-funded by the European Union" height="60">

Produced within the **ENDGAME** project — *Escaping New Disinformation through
Gamified cross-border Media literacy Education* — at
<https://endgameproject.github.io/>.

Funded by the European Union. Views and opinions expressed are however those of
the author(s) only and do not necessarily reflect those of the European Union
or the European Education and Culture Executive Agency (EACEA). Neither the
European Union nor EACEA can be held responsible for them.

The emblem above is the officially-issued horizontal RGB *white* variant on a
dark panel, so it stays legible on either README background. The welcome screen
carries the same two logos, one EU file per language under
`public/logos/eu-cofunded-<locale>.png`; a locale with no file falls back to
English.

## Licence

Two licences, because this repository is a program and a set of teaching
materials in one:

| | Covers | Licence |
|---|---|---|
| **Code** | `src/`, `scripts/`, the build config | [EUPL-1.2](LICENSE) — the European Union Public Licence |
| **Content** | the game's text and translations, and the art, sound and video under `public/` | [CC BY-NC-SA 4.0](LICENSE-CONTENT) |

**EUPL-1.2** for the code: it is the EU's own licence, OSI-approved, published in
all 24 official languages with every version equally authentic, and it carries a
compatibility clause so EUPL code can be combined with GPL, AGPL, MPL, EPL and
CC BY-SA work.

**CC BY-NC-SA 4.0** for the content: reuse, translate and remix it for teaching,
with attribution, non-commercially, sharing derivatives under the same terms.

> Last Chance to Escape — The Physical Internet, by the ENDGAME project.
> Code under EUPL-1.2, content under CC BY-NC-SA 4.0.

All brands, products and events in the room are fictional. Third-party media
keeps its own licence.
