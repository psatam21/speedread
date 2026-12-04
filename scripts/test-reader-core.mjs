import assert from 'node:assert/strict';
import '../public/reader-core.js';

const {
  getOrpIndex,
  getPhraseParts,
  getFlowContext,
  clampReaderIndex,
  getPlaybackStart,
  getIndexFromPercent,
  chunkForTTS,
  ttsWordWeights,
  initialTTSUnitMs,
  ttsChunkPlan,
  ttsSteadyRate,
  updateTTSUnitMs,
  voiceScore,
  curateVoices,
} = globalThis.BriskReadReaderCore;
assert.equal(getOrpIndex('horizontal'), 3);
assert.deepEqual(getPhraseParts(['keep', 'the', 'meaning'], 1), {
  left: 'keep t',
  orp: 'h',
  right: 'e meaning',
});
assert.equal(getFlowContext('one two three four five six seven eight nine ten'.split(' '), 4).word, 'five');
assert.equal(clampReaderIndex(-10, 10), 0);
assert.equal(clampReaderIndex(15, 10), 9);
assert.equal(getPlaybackStart(5, 10), 5);
assert.equal(getPlaybackStart(9, 10), 0);
assert.equal(getPlaybackStart(10, 10), 0);
assert.equal(getIndexFromPercent(50, 11), 5);
assert.equal(getIndexFromPercent(100, 11), 10);

// chunkForTTS: every chunk must stay under the cap, and its recorded offset must
// point at exactly that chunk in the source — that offset is what keeps the
// highlighted word in sync with the audio.
const longText = ('Rapid Serial Visual Presentation is a reading technique that flashes words. '
  + 'It removes horizontal eye movement! Readers scan faster? Comprehension holds up.\n').repeat(6);
const chunks = chunkForTTS(longText, 0, 180);
assert.ok(chunks.length > 1, 'long text must be split');
for (const c of chunks) {
  assert.ok(c.text.length <= 234, `chunk too long: ${c.text.length}`);
  // Natural speech: a piece only ever ends where a sentence ends.
  assert.ok(/[.!?]$/.test(c.text), `chunk cut mid-sentence: ${c.text}`);
  assert.equal(longText.slice(c.offset, c.offset + c.text.length), c.text, 'offset must locate the chunk');
}
// Nothing but whitespace may be dropped between chunks.
assert.equal(chunks.map(c => c.text).join(' ').replace(/\s+/g, ' ').trim(),
  longText.replace(/\s+/g, ' ').trim(), 'no words lost while chunking');

// baseOffset is carried through so mid-document playback still maps correctly.
assert.equal(chunkForTTS('hello world', 100)[0].offset, 100);
// Short text stays a single chunk; empty text yields none.
assert.equal(chunkForTTS('just a short line', 0, 180).length, 1);
assert.deepEqual(chunkForTTS('   ', 0, 180), []);
// A sentence that fits the hard limit is never split, even past maxLen.
const longSentence = 'Somewhere out there, a small boat was trying to find the harbour, and the only thing guiding it home was a beam of light that no longer needed him.';
assert.equal(chunkForTTS(longSentence, 0, 120).length, 1);
// Only a sentence over the hard limit breaks, and then at a comma, not mid-phrase.
assert.ok(chunkForTTS(longSentence, 0, 80)[0].text.endsWith('harbour,'));
// Pieces never cross a paragraph, and the last piece of each paragraph is marked.
const paras = chunkForTTS('One short line.\nTwo short line.', 0, 200);
assert.deepEqual(paras.map(c => [c.text, !!c.paraEnd]), [['One short line.', true], ['Two short line.', true]]);
// Abbreviations are not sentence ends.
assert.equal(chunkForTTS('Dr. Smith met Mr. Jones at noon today. Then they left.', 0, 40)[0].text, 'Dr. Smith met Mr. Jones at noon today.');
// A single unbroken run longer than the cap still terminates.
assert.ok(chunkForTTS('x'.repeat(500), 0, 180).length >= 3);


// Audio Sync chunk plan: the chunk lasts as long as its words take at the target wpm.
const words = 'The keeper climbed the stairs at dusk, as he had every evening.'.split(' ');
const plan = ttsChunkPlan(words, 150, 181);
assert.ok(Math.abs(plan.speechMs + 100 - words.length * 400) < words.length * 400 * 0.1);
assert.equal(plan.starts[0], 0);
assert.ok(plan.starts.every((t, i) => i === 0 || t > plan.starts[i - 1]));
// Capped at a natural 180 wpm, and never above rate 2.0 (Google voices go silent past it).
assert.ok(ttsChunkPlan(words, 900, 181).rate <= ttsChunkPlan(words, 180, 181).rate + 1e-9);
// A fixed (steady) rate is used as given, so the voice keeps one speed across pieces.
assert.equal(ttsChunkPlan(words, 350, 181, 1.17).rate, 1.17);
assert.equal(ttsSteadyRate(words, 200, 181), ttsChunkPlan(words, 200, 181).rate);
assert.equal(ttsChunkPlan(words, 240, 400).rate, 2);
assert.equal(ttsChunkPlan(words, 20, 60).rate, 0.5);
// A voice that runs fast (Google) gets a lower rate for the same text and wpm.
assert.ok(initialTTSUnitMs({ name: 'Google US English', localService: false }) < initialTTSUnitMs({ name: 'Microsoft Mark', localService: true }));
assert.ok(ttsChunkPlan(words, 150, 145).rate < plan.rate);
// Learning: a chunk that took longer than planned raises the voice's unit time.
const slower = updateTTSUnitMs(181, plan.weightTotal, (plan.speechMs + 100) * 1.3, plan.rate);
assert.ok(slower > 181 && slower < 181 * 1.3);
// Too-short chunks are ignored.
assert.equal(updateTTSUnitMs(181, 3, 500, 1), 181);
// Word weights: long words and sentence ends take longer.
const wts = ttsWordWeights(['a', 'extraordinary', 'end.', 'next,']);
assert.ok(wts[1] > wts[0] && wts[2] > ttsWordWeights(['end'])[0] && wts[3] > ttsWordWeights(['next'])[0]);

// Voice ranking: reliable voices beat Google's network voices; non-English never listed.
const V = (name, lang, localService = true) => ({ name, lang, localService });
const edge = V('Microsoft Aria Online (Natural) - English (United States)', 'en-US', false);
const david = V('Microsoft David - English (United States)', 'en-US');
const googleUS = V('Google US English', 'en-US', false);
const hindi = V('Google \u0939\u093f\u0928\u094d\u0926\u0940', 'hi-IN', false);
const mac = V('Samantha (Enhanced)', 'en-US');
assert.ok(voiceScore(edge) > voiceScore(mac));
assert.ok(voiceScore(mac) > voiceScore(david));
assert.ok(voiceScore(david) > voiceScore(googleUS));
const list = curateVoices([hindi, googleUS, david, edge, mac], 6);
assert.deepEqual(list.map((v) => v.name), [edge.name, mac.name, david.name, googleUS.name]);
assert.equal(curateVoices(Array.from({ length: 20 }, (_, i) => V('Voice ' + i, 'en-US')), 6).length, 6);

console.log('reader-core checks passed');
