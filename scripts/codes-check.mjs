#!/usr/bin/env node
/**
 * A door code belongs to the room, not to the text.
 *
 * The keypad reads the code from room.json; a line that spells the number out
 * reads whatever a translator typed. Change the code and only one of them
 * moves — the hint then hands players last term's number and the door refuses
 * it. That reached a classroom once.
 *
 * The fix was {code_algorithmRoom}, which the room fills in. This check exists
 * because the dictionaries are rewritten wholesale by `npm run i18n:import`:
 * the first import after the fix put the literal straight back.
 *
 * Only codes that are one value in every language are checked. The Ads
 * Corridor and Persuasion Lab words are spelled from letters each locale
 * circles for itself, so their text names its own word on purpose.
 *
 * Run: npm run check:codes
 */
import { CODES } from '../src/game/gameData.js';

const LANGS = ['en', 'es', 'fi', 'sr'];
const PER_LANGUAGE = new Set(['adsCorridor', 'persuasion']);
const problems = [];

for (const lang of LANGS) {
  const mod = await import(`../src/i18n/locales/${lang}.js`);
  const dict = mod[lang] ?? mod.default;
  const walk = (node, trail) => {
    if (typeof node === 'string') {
      for (const [id, value] of Object.entries(CODES)) {
        if (PER_LANGUAGE.has(id) || !value) continue;
        if (!node.includes(String(value))) continue;
        problems.push(`${lang}: "${trail}" writes the ${id} code out ("${value}"). `
          + `Use {code_${id}} — the room fills in whatever the teacher set.`);
      }
      return;
    }
    if (Array.isArray(node)) return node.forEach((v, i) => walk(v, `${trail}.${i}`));
    if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) walk(v, trail ? `${trail}.${k}` : k);
    }
  };
  walk(dict, '');
}

if (problems.length) {
  console.error(`✗ ${problems.length} line(s) spell a door code out:\n`);
  for (const p of problems) console.error(`  - ${p}`);
  console.error('\nThe dictionaries are rewritten by `npm run i18n:import`, so fix the');
  console.error('translation Sheet too — otherwise the next import brings it back.');
  process.exit(1);
}
console.log(`✅ no line spells a door code out (checked ${LANGS.length} dictionaries).`);
