import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import '../public/word-unscrambler.js';

const U = globalThis.BriskReadUnscrambler;
const dict = U.parseDictionary('listen\nsilent\nenlist\ntinsel\nlist\nslit\nsit\nits\ntin\nin\nis\nquiz\nzoo\nLISTS\n\ncan\'t\n');

assert.ok(!dict.includes("can't") && dict.includes('lists'), 'dictionary keeps plain lower-case words only');
assert.deepEqual(U.parseLetters('L i s-t E n'), { letters: 'listen', blanks: 0 });
assert.deepEqual(U.parseLetters('ab?*'), { letters: 'ab', blanks: 2 });
assert.equal(U.parseLetters('a'.repeat(30)).letters.length, U.MAX_LETTERS);

// Anagrams use every letter.
assert.deepEqual(U.solve(dict, 'listen', { exact: true, sort: 'az' }).map((r) => r.word), ['enlist', 'listen', 'silent', 'tinsel']);
// Unscramble finds shorter words too, longest first, and never reuses a letter.
const all = U.solve(dict, 'listen').map((r) => r.word);
assert.equal(all[0].length, 6);
assert.ok(all.includes('list') && all.includes('sit') && all.includes('in'));
assert.ok(!all.includes('lists'), 'needs two s tiles');
// A blank tile stands for any letter and scores nothing.
const q = U.solve(dict, 'qui?', { exact: true });
assert.deepEqual(q.map((r) => r.word), ['quiz']);
assert.equal(q[0].points, 12); // q10 + u1 + i1, the blank z scores 0
assert.deepEqual(q[0].blankAt, [3]);
// Filters.
assert.deepEqual(U.solve(dict, 'listen', { startsWith: 'si' }).map((r) => r.word).sort(), ['silent', 'sit']);
assert.deepEqual(U.solve(dict, 'listen', { endsWith: 'el' }).map((r) => r.word), ['tinsel']);
assert.deepEqual(U.solve(dict, 'listen', { length: 3, sort: 'az' }).map((r) => r.word), ['its', 'sit', 'tin']);
assert.ok(U.solve(dict, 'listen', { minLength: 4 }).every((r) => r.length >= 4));
assert.deepEqual(U.solve(dict, ''), []);
// Grouping: longest group first.
const groups = U.groupByLength(U.solve(dict, 'listen'));
assert.ok(groups[0].length > groups[groups.length - 1].length);
assert.equal(U.score('quiz'), 22);

// The shipped word list, when present, must be clean and large.
const listPath = new URL('../public/data/words.txt', import.meta.url);
if (existsSync(listPath)) {
  const full = U.parseDictionary(readFileSync(listPath, 'utf8'));
  assert.ok(full.length > 100000, 'word list is large');
  assert.ok(U.solve(full, 'listen', { exact: true }).length >= 4);
}

console.log('word-unscrambler checks passed');
