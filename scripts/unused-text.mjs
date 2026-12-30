#!/usr/bin/env node
/**
 * Which lines of the dictionary does the game never ask for?
 *
 * A classroom pass found teachers translating text no player can reach. This
 * lists it, conservatively: a line counts as used when the code names it, or
 * names anything above it (plenty of screens ask for a whole branch and index
 * into it), or when it sits under a prefix the code builds at run time
 * (`nodes.${id}.title`, `challenges.rooms.${id}.about`).
 *
 * It prints rather than fails: deciding what to delete is a person's job, and
 * a key may be waiting for a feature rather than left over from one.
 *
 * Run: npm run list:unused-text
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dict = (await import(path.join(ROOT, 'src/i18n/locales/en.js'))).default;

/* Every leaf path in the dictionary. */
const leaves = [];
const walk = (node, trail) => {
  if (node == null) return;
  if (typeof node !== 'object') { leaves.push(trail); return; }
  if (Array.isArray(node)) return node.forEach((v, i) => walk(v, `${trail}.${i}`));
  for (const [k, v] of Object.entries(node)) walk(v, trail ? `${trail}.${k}` : k);
};
walk(dict, '');

/* Every source file's text, so a key can be looked for as it is written. */
const sources = [];
const collect = (dir) => {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) { if (name !== 'locales') collect(full); continue; }
    if (/\.(js|jsx)$/.test(name)) sources.push(readFileSync(full, 'utf8'));
  }
};
collect(path.join(ROOT, 'src'));
const code = sources.join('\n');

/* Prefixes the code builds at run time: t(`nodes.${id}.title`) and friends. */
const dynamic = [...code.matchAll(/t\(`([\w.]*)\$\{/g)].map((m) => m[1]).filter(Boolean);

const used = (leafPath) => {
  const parts = leafPath.split('.');
  for (let i = parts.length; i > 0; i--) {
    const ancestor = parts.slice(0, i).join('.');
    if (code.includes(`'${ancestor}'`) || code.includes(`"${ancestor}"`) || code.includes(`\`${ancestor}`)) return true;
  }
  return dynamic.some((prefix) => leafPath.startsWith(prefix));
};

const unused = leaves.filter((l) => !used(l));

/* A stricter reading: nothing names this exact line. It overcounts, because
   a screen that asks for a whole branch and walks it names only the branch —
   but it shows where the dead weight would be if there is any. */
const namedExactly = (leafPath) =>
  code.includes(`'${leafPath}'`) || code.includes(`"${leafPath}"`) || code.includes(`\`${leafPath}`)
  || dynamic.some((prefix) => leafPath.startsWith(prefix));
const strict = leaves.filter((l) => !namedExactly(l));
const strictBySection = new Map();
for (const leaf of strict) {
  const section = leaf.split('.').slice(0, 2).join('.');
  strictBySection.set(section, (strictBySection.get(section) ?? 0) + 1);
}
const bySection = new Map();
for (const leaf of unused) {
  const section = leaf.split('.').slice(0, 2).join('.');
  bySection.set(section, (bySection.get(section) ?? 0) + 1);
}

console.log(`  ${leaves.length} lines in the dictionary, ${unused.length} that nothing asks for\n`);
for (const [section, count] of [...bySection].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${String(count).padStart(4)}  ${section}`);
}
console.log('\n  a sample:');
for (const leaf of unused.slice(0, 12)) console.log(`    ${leaf}`);

console.log(`\n  Read strictly — nothing names the line itself, even if a screen`);
console.log(`  asks for the branch it sits in — that is ${strict.length} lines:\n`);
for (const [section, count] of [...strictBySection].sort((a, b) => b[1] - a[1]).slice(0, 12)) {
  console.log(`  ${String(count).padStart(4)}  ${section}`);
}
