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
  ttsRateFor,
  initialTTSPace,
  updateTTSPace,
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
  assert.ok(c.text.length <= 180, `chunk too long: ${c.text.length}`);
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
// A single unbroken run longer than the cap still terminates.
assert.ok(chunkForTTS('x'.repeat(500), 0, 180).length >= 3);


// Audio Sync speech is capped at a clear 240 wpm; it was blabber (and silent on Google voices) above.
assert.equal(ttsRateFor(350), 1.6);
assert.equal(ttsRateFor(150), 1);
assert.equal(ttsRateFor(9000), 1.6);
assert.equal(ttsRateFor(10), 0.5);
// A voice that runs 25% fast gets a lower rate for the same wpm; never above 2.0.
assert.equal(ttsRateFor(150, 1.25), 0.8);
assert.equal(ttsRateFor(240, 0.5), 2);
assert.equal(initialTTSPace({ name: 'Google US English', localService: false }), 1.25);
assert.equal(initialTTSPace({ name: 'Microsoft Mark', localService: true }), 1);
// Pace learning: Google at rate 1.6 measured 428 wpm (pace 1.78); the next rate slows it.
const learned = updateTTSPace(1.25, 45, 45 / 428 * 60000, 1.6);
assert.ok(learned > 1.5 && learned < 1.8, `learned pace ${learned}`);
assert.ok(150 * learned * ttsRateFor(240, learned) <= 241);
// Too-short chunks are ignored.
assert.equal(updateTTSPace(1, 2, 500, 1), 1);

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
