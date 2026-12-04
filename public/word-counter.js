/*
 * BriskRead word & character counter. Pure functions, no DOM, no network.
 * Loaded by /word-counter with a plain <script>, and by scripts/test-word-counter.mjs
 * under node. Same pattern as words-to-minutes.js: one IIFE on globalThis.
 */
(function (root) {
  const WPM_READ = 238; // Brysbaert 2019, silent reading of English non-fiction
  const WPM_SPEAK = 130; // average speaking pace, same figure as /words-to-minutes

  // Common character limits. "approx" marks guidelines rather than hard caps.
  const LIMITS = [
    { id: 'x', label: 'X (Twitter) post', max: 280 },
    { id: 'sms', label: 'SMS (one message)', max: 160 },
    { id: 'meta-title', label: 'Google title tag', max: 60, approx: true },
    { id: 'meta-desc', label: 'Meta description', max: 160, approx: true },
    { id: 'instagram', label: 'Instagram caption', max: 2200 },
    { id: 'linkedin', label: 'LinkedIn post', max: 3000 },
  ];

  // Short function words skipped in the keyword list.
  const STOP = new Set(
    ('a an and are as at be but by for from had has have he her his i if in into is it its ' +
      'me my no not of on or our she so than that the their them then there these they this ' +
      'to too us was we were what when which who will with would you your can do does did just ' +
      'about all also been being more most other some such only over very out up down any each')
      .split(' ')
  );

  const str = (t) => String(t == null ? '' : t);

  // Words: runs of non-space characters that contain at least one letter or digit,
  // so a stray "-" or "—" between spaces is not counted.
  const wordList = (text) => str(text).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));

  // Characters by code point, so an emoji counts once, not twice.
  const charCount = (text) => Array.from(str(text)).length;

  const sentenceList = (text) => {
    const t = str(text).replace(/\s+/g, ' ').trim();
    if (!t) return [];
    // Split after . ! ? (plus closing quotes/brackets) when a space follows.
    // Common abbreviations and single initials do not end a sentence.
    const parts = t.split(/(?<=[.!?…]+["'”’)\]]*)\s+/);
    const out = [];
    for (const p of parts) {
      const prev = out[out.length - 1];
      if (prev && /(?:\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc|e\.g|i\.e|No|Fig)\.|\b[A-Z]\.)$/.test(prev)) {
        out[out.length - 1] = `${prev} ${p}`;
      } else {
        out.push(p);
      }
    }
    return out.filter((s) => /[\p{L}\p{N}]/u.test(s));
  };

  const paragraphCount = (text) =>
    str(text).split(/\n\s*\n/).filter((p) => /[\p{L}\p{N}]/u.test(p)).length;

  const lineCount = (text) => (str(text) ? str(text).split(/\r\n|\r|\n/).length : 0);

  const normWord = (w) => w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

  // Top keywords with density = share of all words. Stop words and 1-letter words skipped.
  const keywords = (text, limit = 10) => {
    const words = wordList(text).map(normWord).filter(Boolean);
    const total = words.length;
    const counts = new Map();
    for (const w of words) {
      if (STOP.has(w) || Array.from(w).length < 2 || /^\d+$/.test(w)) continue;
      counts.set(w, (counts.get(w) || 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, limit)
      .map(([word, count]) => ({ word, count, density: total ? Math.round((count / total) * 1000) / 10 : 0 }));
  };

  const minutesLabel = (words, wpm) => {
    const secs = words > 0 ? Math.round((words / wpm) * 60) : 0;
    if (secs < 60) return `${secs} sec`;
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return s ? `${m} min ${s} sec` : `${m} min`;
  };

  const analyze = (text) => {
    const t = str(text);
    const words = wordList(t);
    const sentences = sentenceList(t);
    const letters = words.reduce((n, w) => n + (w.match(/[\p{L}\p{N}]/gu) || []).length, 0);
    const unique = new Set(words.map(normWord).filter(Boolean)).size;
    const chars = charCount(t);
    return {
      words: words.length,
      characters: chars,
      charactersNoSpaces: charCount(t.replace(/\s/g, '')),
      sentences: sentences.length,
      paragraphs: paragraphCount(t),
      lines: lineCount(t),
      uniqueWords: unique,
      avgWordLength: words.length ? Math.round((letters / words.length) * 10) / 10 : 0,
      avgSentenceWords: sentences.length ? Math.round((words.length / sentences.length) * 10) / 10 : 0,
      longestSentenceWords: sentences.reduce((m, s) => Math.max(m, wordList(s).length), 0),
      readingTime: minutesLabel(words.length, WPM_READ),
      speakingTime: minutesLabel(words.length, WPM_SPEAK),
      limits: LIMITS.map((l) => ({ ...l, used: chars, left: l.max - chars, over: chars > l.max })),
    };
  };

  root.BriskReadWordCounter = { WPM_READ, WPM_SPEAK, LIMITS, wordList, charCount, sentenceList, paragraphCount, lineCount, keywords, minutesLabel, analyze };
})(typeof globalThis !== 'undefined' ? globalThis : this);
