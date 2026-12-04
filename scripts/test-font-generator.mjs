import assert from 'node:assert/strict';
import '../public/font-generator.js';

const F = globalThis.BriskReadFonts;
const all = F.convertAll('Hello World 2027');
assert.equal(all.length, F.STYLES.length);
assert.ok(F.STYLES.length >= 20);

assert.equal(F.convert('Abc 9', 'bold'), '𝐀𝐛𝐜 𝟗');
assert.equal(F.convert('ah', 'italic'), '𝑎ℎ', 'italic h lives in Letterlike Symbols');
assert.equal(F.convert('BEHgo', 'script'), 'ℬℰℋℊℴ', 'script holes filled');
assert.equal(F.convert('CHIRZ', 'fraktur'), 'ℭℌℑℜℨ');
assert.equal(F.convert('CNQ1', 'double-struck'), 'ℂℕℚ𝟙');
assert.equal(F.convert('ab 10', 'circled'), 'ⓐⓑ ①⓪');
assert.equal(F.convert('ab', 'squared'), '🄰🄱', 'squared letters are upper-case only');
assert.equal(F.convert('a b', 'fullwidth'), 'ａ　ｂ');
assert.equal(F.convert('Hey', 'small-caps'), 'ʜᴇʏ');
assert.equal(F.convert('hi!', 'upside-down'), '¡ᴉɥ');
assert.equal(F.convert('ab c', 'strike'), 'a̶b̶ c̶');
// Characters a style has no version of pass through unchanged.
assert.equal(F.convert('é-ü!', 'bold'), 'é-ü!');
assert.equal(F.convert('', 'bold'), '');
assert.equal(F.convert('x', 'no-such-style'), 'x');
// No style produces a lone surrogate (broken character).
for (const s of all) assert.ok(s.text.isWellFormed(), `${s.id} is well formed`);
// Every style changes the letters (otherwise it is not a font).
for (const s of all) assert.notEqual(s.text, 'Hello World 2027', `${s.id} changes the text`);

console.log('font-generator checks passed');
