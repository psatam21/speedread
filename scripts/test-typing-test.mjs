import assert from 'node:assert/strict';
import '../public/typing-test.js';

const T = globalThis.BriskReadTypingTest;

assert.equal(new Set(T.WORDS).size > 300, true, 'word list is large enough');
assert.ok(T.WORDS.every((w) => /^[a-z]+$/.test(w)), 'words are plain lower-case');

// Same seed, same text; different seed, different text.
assert.equal(T.makeText('common', 42), T.makeText('common', 42));
assert.notEqual(T.makeText('common', 42), T.makeText('common', 43));
assert.ok(T.makeText('common', 7, 150).split(' ').length >= 150);
assert.ok(T.makeText('easy', 7).split(' ').every((w) => T.EASY.includes(w)));
assert.ok(T.makeText('sentences', 3, 60).split(' ').length >= 60);
assert.ok(!/ {2}/.test(T.makeText('sentences', 3)), 'no double spaces');
const common = T.makeText('common', 9).split(' ');
assert.ok(common.every((w, i) => i === 0 || w !== common[i - 1]), 'no word repeated back to back');

assert.deepEqual(T.compare('hello world', 'hello'), { typed: 5, correct: 5, errors: 0 });
assert.deepEqual(T.compare('hello world', 'hxllo'), { typed: 5, correct: 4, errors: 1 });
assert.deepEqual(T.compare('abc', ''), { typed: 0, correct: 0, errors: 0 });

assert.equal(T.correctWords('one two three', 'one two '), 2);
assert.equal(T.correctWords('one two three', 'one twx '), 1);
assert.equal(T.correctWords('one two three', 'one two thr'), 2, 'unfinished word not counted');
assert.equal(T.correctWords('one two', 'one two'), 2, 'last word counts at the end of the text');

// 300 correct characters in 60 s = 60 WPM.
const target = 'a'.repeat(400);
const s = T.score({ target, typed: 'a'.repeat(300), seconds: 60, keystrokes: 300, wrongKeystrokes: 0 });
assert.equal(s.wpm, 60);
assert.equal(s.rawWpm, 60);
assert.equal(s.accuracy, 100);
assert.equal(s.cpm, 300);

// Errors lower net WPM but not raw; backspaced errors still cut accuracy.
const s2 = T.score({ target, typed: 'a'.repeat(250) + 'b'.repeat(50), seconds: 60, keystrokes: 320, wrongKeystrokes: 70 });
assert.equal(s2.wpm, 50);
assert.equal(s2.rawWpm, 60);
assert.equal(s2.errors, 50);
assert.equal(s2.accuracy, 78.1);

// 30-second test doubles the per-minute rate.
assert.equal(T.score({ target, typed: 'a'.repeat(150), seconds: 30 }).wpm, 60);
assert.equal(T.score({ target, typed: '', seconds: 0 }).accuracy, 100);

assert.equal(T.band(0).label, 'Getting started');
assert.equal(T.band(40).label, 'Average');
assert.equal(T.band(120).label, 'Very fast');

console.log('typing-test checks passed');
