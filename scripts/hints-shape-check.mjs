#!/usr/bin/env node
/**
 * Every hint step a room can be in has to have hints the panel will show.
 *
 * The Influencer Avenue door had exactly one hint, written as a plain string
 * rather than a one-row list — and the panel asked "is this a list?", decided
 * no, and fell back to a set with no items. A player at that door opened an
 * empty Hints window.
 *
 * The panel accepts a single string now, and this keeps the two in step:
 * every step a room reports must resolve to at least one hint, in every
 * language, whichever shape the Sheet gave it.
 *
 * Run: npm run check:hint-shapes
 */
const LANGS = ['en', 'es', 'fi', 'sr'];
const asList = (value) => (Array.isArray(value) ? value : typeof value === 'string' && value.trim() ? [value] : []);
const problems = [];

for (const lang of LANGS) {
  const mod = await import(`../src/i18n/locales/${lang}.js`);
  const dict = mod[lang] ?? mod.default;
  const rooms = dict?.hints?.room ?? {};
  for (const [room, set] of Object.entries(rooms)) {
    for (const [step, body] of Object.entries(set?.steps ?? {})) {
      const items = asList(body?.items);
      const prompts = asList(body?.prompts);
      if (!items.length) problems.push(`${lang}: hints.room.${room}.steps.${step} has no hint the panel can show`);
      else if (prompts.length !== items.length) {
        problems.push(`${lang}: hints.room.${room}.steps.${step} has ${prompts.length} prompt(s) for ${items.length} hint(s) — each prompt opens the hint in the same position`);
      }
    }
  }
}

if (problems.length) {
  console.error(`✗ ${problems.length} hint step(s) a player could open and find empty:\n`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`✅ every hint step has at least one hint, with a prompt each (${LANGS.length} languages).`);
