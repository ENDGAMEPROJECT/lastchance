# Content bundles

A folder served next to `index.html` that replaces the content this game was
built with, so the same build can run somebody else's room.

**Opt-in by presence.** With no `content/` folder — the published site, a local
`npm run dev` — nothing changes: the game runs on the data compiled into it. A
bundle that is missing, partial or malformed is ignored rather than fatal.

```
content/
  room.json              the room: languages, countdown, media base, xAPI namespace
  locales/<lang>.json    the whole dictionary — every string the player reads
  codes.json             the codes players type on the keypads
  test-items.json        the pre/post-test's analytics names and answer key
  credits.json           provenance for the images
```

`schema.json` here describes all of it — field by field, with the rules that
make a room playable. It is the contract the authoring tool reads.

## What is content and what is the game

Everything a player reads is in the dictionary: node titles, item names,
character names, hints, room copy, and the pre/post-test questions with the
`correct` flag that decides the answer. A bundle carries the whole dictionary
per language, not a patch — it comes from the same translation Sheet export
that `src/i18n/locales/*.js` is generated from, so a half-merge would mix two
versions of the same text.

What is *not* in the dictionary and still belongs to a room: the four puzzle
codes, the countdown, and the answer key mirrored for the LRS.

What is **not** content: keypad layouts, the node graph, the roulette geometry,
the character art boxes, the red-flag ids of the Link District. Those are how
the game works, not what it says, and a bundle cannot change them.

## Two codes are different in every language

Each locale writes its own poster copy and circles its own letters, so the Ads
Corridor wall spells `SAVE` in English, `CEBO` in Spanish, `ANSA` in Finnish
and `TRIK` in Serbian; the Persuasion Lab does the same. Those codes therefore
live in the dictionary (`rooms.ads.posters[].letter`,
`rooms.persuasion.posters[].letter`) and `codes.json` only carries the default
language's word. Editing a circled letter changes the code — and on Escapp,
the puzzle's solution has to be re-derived with it.

## The media is not in the bundle

The room needs about 40 MB of backgrounds, products and clips against a few
hundred kilobytes of code. An exported room does not carry a copy: `room.json`
names a `media.baseUrl` and the images, sounds and videos are loaded from a
site that already serves them, which is what makes an export small enough to
mail. Clear that setting and drop the media next to `index.html` to run with no
network at all.

## Deployment settings

`config.json`, beside `index.html`, is read at run time and is *not* content:
it holds the things an installation owns, so a room can be shared without them.

```json
{
  "platform": "standalone",
  "xapi": { "endpoint": "https://your-lrs/data/xAPI", "auth": "Basic …" }
}
```

Leave `xapi` out and the room reports nothing. Anything in this file is readable
by whoever opens the room, so use a write-only LRS key. There is no `router`
setting: the game is one page with no routing, so a bundle runs the same on a
plain file server as on a host that rewrites paths.

## Opening in a given language

`?locale=es` (or `?lang=es`) opens the room in that language, for a teacher
handing out a link and for a platform that embeds the room already knowing who
is playing. A language the room does not carry is ignored, and otherwise the
room opens in its `defaultLanguage`.
