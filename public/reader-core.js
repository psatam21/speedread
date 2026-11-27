(function (root) {
  const getOrpIndex = (word) => {
    const len = word.length;
    if (len <= 1) return 0;
    if (len <= 5) return 1;
    if (len <= 9) return 2;
    if (len <= 13) return 3;
    return 4;
  };

  const getPhraseParts = (words, index) => {
    const word = words[index] || '';
    const orpIndex = getOrpIndex(word);
    const before = words[index - 1] ? `${words[index - 1]} ` : '';
    const after = words[index + 1] ? ` ${words[index + 1]}` : '';
    return {
      left: before + word.slice(0, orpIndex),
      orp: word.charAt(orpIndex),
      right: word.slice(orpIndex + 1) + after,
    };
  };

  const getFlowContext = (words, index) => ({
    previous: words.slice(Math.max(0, index - 18), Math.max(0, index - 8)).join(' '),
    left: words.slice(Math.max(0, index - 8), index).join(' '),
    word: words[index] || '',
    right: words.slice(index + 1, index + 9).join(' '),
    next: words.slice(index + 9, index + 19).join(' '),
  });

  const clampReaderIndex = (index, length) => {
    if (length <= 0) return 0;
    return Math.max(0, Math.min(length - 1, index));
  };

  const getPlaybackStart = (index, length) => {
    if (length <= 0 || index >= length - 1) return 0;
    return clampReaderIndex(index, length);
  };

  const getIndexFromPercent = (percent, length) => (
    clampReaderIndex(Math.round((percent / 100) * Math.max(0, length - 1)), length)
  );

  // Chrome kills a single long utterance after ~15s, and remote voices fail sooner,
  // so speech has to be queued in short pieces. Splits on sentence ends where possible,
  // else on a space. Each chunk carries its absolute offset in the source string so
  // onboundary charIndex can still be mapped back to a word. 220 chars ≈ 9-10s at
  // normal rate — long enough to keep inter-chunk gaps rare, short enough to dodge
  // Chrome's long-utterance cutoff.
  const chunkForTTS = (text, baseOffset = 0, maxLen = 220) => {
    const chunks = [];
    let pos = 0;
    while (pos < text.length) {
      while (pos < text.length && /\s/.test(text[pos])) pos += 1;
      if (pos >= text.length) break;

      if (text.length - pos <= maxLen) {
        chunks.push({ text: text.slice(pos), offset: baseOffset + pos });
        break;
      }

      const slice = text.slice(pos, pos + maxLen);
      const sentenceEnd = Math.max(
        slice.lastIndexOf('. '), slice.lastIndexOf('! '),
        slice.lastIndexOf('? '), slice.lastIndexOf('\n')
      );
      // Only honour a sentence break if it isn't so early that chunks get tiny.
      let cut = sentenceEnd > maxLen * 0.4 ? sentenceEnd + 1 : slice.lastIndexOf(' ');
      if (cut <= 0) cut = maxLen; // ponytail: unbroken run longer than maxLen, hard split

      chunks.push({ text: text.slice(pos, pos + cut), offset: baseOffset + pos });
      pos += cut;
    }
    return chunks;
  };

  // Fastest speech that still sounds like words. Above ~240 wpm voices turn into blabber,
  // so Audio Sync caps the spoken pace here and the visuals slow to follow it.
  const TTS_MAX_CLEAR_WPM = 240;
  const TTS_MAX_CLEAR_RATE = TTS_MAX_CLEAR_WPM / 150;

  // Voices do not share one speed scale. Measured in Chrome (2026-11-28): Google US English
  // speaks 189 wpm at rate 1.0 and 428 wpm at 1.6 (steeper than linear); Microsoft voices sit
  // near 150 wpm per 1.0. `pace` is a voice's spoken wpm per rate unit divided by 150.
  const initialTTSPace = (voice) =>
    voice && voice.localService === false && /google/i.test(voice.name || '') ? 1.25 : 1;

  // Rate that makes this voice speak at the target wpm (capped for clarity). Never above
  // 2.0: Chrome's network voices silently never start past it.
  const ttsRateFor = (wpm, pace = 1) =>
    Math.min(2, Math.max(0.5, Math.min(wpm, TTS_MAX_CLEAR_WPM) / (150 * pace)));

  // Learn a voice's real pace from a finished chunk, so the next chunk lands on the target.
  // Short chunks are too noisy to trust; the blend keeps one odd chunk from swinging it.
  const updateTTSPace = (pace, words, ms, rate) => {
    if (!(words >= 4 && ms >= 1200 && rate > 0)) return pace;
    const measured = (words / ms) * 60000 / (150 * rate);
    return Math.min(3, Math.max(0.5, pace * 0.4 + measured * 0.6));
  };

  // Rank voices for Audio Sync: reliability first, then quality.
  // - Edge "Online (Natural)" voices: best quality, and they report word timing.
  // - Apple Enhanced/Premium, then any voice installed on the device: always start,
  //   report word timing, work offline.
  // - Chrome's Google network voices last: they report no word timing, sometimes drop
  //   speech, and were the "blabbering" default. Still selectable by hand.
  // Non-English voices never appear (the reader is English-first).
  const voiceScore = (voice) => {
    const name = voice.name || '';
    const lang = voice.lang || '';
    if (!/^en([-_]|$)/i.test(lang)) return -1000;
    let score = 0;
    const local = voice.localService !== false;
    if (/microsoft/i.test(name) && /natural/i.test(name)) score += 300;
    else if (/enhanced|premium/i.test(name)) score += 250;
    else if (local) score += 200;
    else if (!/google/i.test(name)) score += 100; // other network voices
    if (/^en[-_]us/i.test(lang)) score += 6;
    else if (/^en[-_]gb/i.test(lang)) score += 4;
    if (/\b(aria|jenny|guy|samantha|alex|mark)\b/i.test(name)) score += 3;
    return score;
  };

  /** The short list shown to users: English only, best first, at most `max`. */
  const curateVoices = (voices, max = 6) =>
    [...(voices || [])]
      .filter((v) => voiceScore(v) > -1000)
      .sort((a, b) => voiceScore(b) - voiceScore(a))
      .slice(0, max);

  root.BriskReadReaderCore = {
    getOrpIndex,
    getPhraseParts,
    getFlowContext,
    clampReaderIndex,
    getPlaybackStart,
    getIndexFromPercent,
    chunkForTTS,
    ttsRateFor,
    TTS_MAX_CLEAR_RATE,
    TTS_MAX_CLEAR_WPM,
    initialTTSPace,
    updateTTSPace,
    voiceScore,
    curateVoices,
  };
})(globalThis);
