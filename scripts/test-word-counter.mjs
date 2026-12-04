import assert from 'node:assert/strict';
import '../public/word-counter.js';

const { analyze, wordList, charCount, sentenceList, paragraphCount, keywords, minutesLabel } = globalThis.BriskReadWordCounter;

assert.equal(wordList('').length, 0);
assert.equal(wordList('  one   two\tthree\n').length, 3);
assert.equal(wordList('well-known e-mail').length, 2, 'hyphenated words count once');
assert.equal(wordList('wait — what').length, 2, 'a lone dash is not a word');
assert.equal(wordList("don't 2026 café").length, 3);

assert.equal(charCount('héllo'), 5);
assert.equal(charCount('👍🏽'), 2, 'counts code points');
assert.equal(charCount('a😀b'), 3, 'emoji counts once');

assert.equal(sentenceList('One. Two! Three?').length, 3);
assert.equal(sentenceList('Dr. Smith met Mr. Jones. They talked.').length, 2, 'abbreviations do not split');
assert.equal(sentenceList('He said "stop." Then left.').length, 2);
assert.equal(sentenceList('No ending punctuation').length, 1);
assert.equal(sentenceList('   ').length, 0);

assert.equal(paragraphCount('a\n\nb\n\n\n c'), 3);
assert.equal(paragraphCount('a\nb'), 1);

const kw = keywords('Reading fast is fun. Reading slowly is fine. Reading wins.', 3);
assert.equal(kw[0].word, 'reading');
assert.equal(kw[0].count, 3);
assert.equal(kw[0].density, 30, '3 of 10 words');
assert.ok(!kw.some((k) => k.word === 'is'), 'stop words skipped');

assert.equal(minutesLabel(0, 238), '0 sec');
assert.equal(minutesLabel(238, 238), '1 min');
assert.equal(minutesLabel(357, 238), '1 min 30 sec');

const r = analyze('Hello world. This is a test.\n\nSecond paragraph here!');
assert.equal(r.words, 9);
assert.equal(r.sentences, 3);
assert.equal(r.paragraphs, 2);
assert.equal(r.lines, 3);
assert.equal(r.characters, 52);
assert.equal(r.charactersNoSpaces, 43);
assert.equal(r.limits.find((l) => l.id === 'x').left, 228);

const empty = analyze('');
assert.equal(empty.words, 0);
assert.equal(empty.avgSentenceWords, 0);
assert.equal(empty.lines, 0);

console.log('word-counter checks passed');
