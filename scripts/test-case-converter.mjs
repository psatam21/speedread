import assert from 'node:assert/strict';
import '../public/case-converter.js';

const C = globalThis.BriskReadCaseConverter;

assert.equal(C.upper('Hello world'), 'HELLO WORLD');
assert.equal(C.lower('Hello WORLD'), 'hello world');
assert.equal(C.sentence('HELLO THERE. HOW ARE YOU? fine! ok'), 'Hello there. How are you? Fine! Ok');
assert.equal(C.sentence('i think i\'m right. yes'), "I think I'm right. Yes");
assert.equal(C.sentence('use it, i.e. now, i said'), 'Use it, i.e. now, I said');
assert.equal(C.sentence('first para.\n\nsecond para'), 'First para.\n\nSecond para');
assert.equal(C.capitalized("don't stop me now"), "Don't Stop Me Now");
assert.equal(C.title('the lord of the rings'), 'The Lord of the Rings');
assert.equal(C.title('a tale of two cities'), 'A Tale of Two Cities');
assert.equal(C.title('what are you looking at'), 'What Are You Looking At', 'last word always capitalized');
assert.equal(C.title('state-of-the-art tools'), 'State-Of-The-Art Tools');
assert.equal(C.title('line one\nline two'), 'Line One\nLine Two');
assert.equal(C.alternating('hello world'), 'hElLo WoRlD');
assert.equal(C.inverse('Hello'), 'hELLO');

assert.equal(C.camel('Hello big world'), 'helloBigWorld');
assert.equal(C.pascal('hello big world'), 'HelloBigWorld');
assert.equal(C.snake('helloBigWorld'), 'hello_big_world');
assert.equal(C.kebab('Hello, Big World!'), 'hello-big-world');
assert.equal(C.constant('parseHTTPResponse code'), 'PARSE_HTTP_RESPONSE_CODE');
assert.equal(C.snake('one two\nthree four'), 'one_two\nthree_four', 'per line');

assert.equal(C.collapseSpaces('  a   b \t c  \n  d  '), 'a b c\nd');
assert.equal(C.removeLineBreaks('one\ntwo\n\nthree\nfour'), 'one two\n\nthree four');
assert.equal(C.removeEmptyLines('a\n\n \nb'), 'a\nb');
assert.equal(C.removeDuplicateLines('a\nb\na\n\n\nb'), 'a\nb\n\n');
assert.equal(C.sortLines('b\nA\nc\n10\n2'), '2\n10\nA\nb\nc');
assert.equal(C.straightQuotes('“Hi” it’s'), '"Hi" it\'s');
assert.equal(C.stripHtml('<p>Hello <b>you</b></p><script>x()</script>&amp; me'), 'Hello you\n& me');
assert.equal(C.removeInvisible('a​b c'), 'ab c');

for (const c of [...C.CASES, ...C.CLEANERS]) {
  assert.equal(c.fn(''), '', `${c.id} handles empty input`);
  assert.equal(typeof c.fn(null), 'string', `${c.id} handles null`);
}

console.log('case-converter checks passed');
