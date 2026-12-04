/*
 * BriskRead word unscrambler and anagram solver core. Pure functions, no DOM, no network.
 * The page fetches the word list (/data/words.txt, one lower-case word per line) and
 * passes it in; scripts/test-word-unscrambler.mjs passes a small list under node.
 * One IIFE on globalThis, like the other tool cores.
 */
(function (root) {
  const MAX_LETTERS = 15;
  const A = 97;

  // Points per letter in the common English crossword-tile games.
  const POINTS = {
    a: 1, e: 1, i: 1, o: 1, u: 1, l: 1, n: 1, s: 1, t: 1, r: 1,
    d: 2, g: 2, b: 3, c: 3, m: 3, p: 3, f: 4, h: 4, v: 4, w: 4, y: 4,
    k: 5, j: 8, x: 8, q: 10, z: 10,
  };

  // Letters a-z kept; ? * _ and spaces between letters stand for a blank tile (any letter).
  const parseLetters = (input) => {
    const raw = String(input || '').toLowerCase();
    let letters = '';
    let blanks = 0;
    for (const ch of raw) {
      if (ch >= 'a' && ch <= 'z') letters += ch;
      else if (ch === '?' || ch === '*' || ch === '_') blanks += 1;
    }
    const total = letters.length + blanks;
    if (total > MAX_LETTERS) {
      const keep = Math.max(0, MAX_LETTERS - blanks);
      letters = letters.slice(0, keep);
      blanks = Math.min(blanks, MAX_LETTERS);
    }
    return { letters, blanks };
  };

  const countLetters = (s) => {
    const c = new Uint8Array(26);
    for (let i = 0; i < s.length; i++) {
      const k = s.charCodeAt(i) - A;
      if (k >= 0 && k < 26) c[k] += 1;
    }
    return c;
  };

  // Can `word` be built from the rack? Returns which letters used a blank, or null.
  const fit = (word, rack, blanks) => {
    const left = rack.slice();
    let free = blanks;
    const blankAt = [];
    for (let i = 0; i < word.length; i++) {
      const k = word.charCodeAt(i) - A;
      if (k < 0 || k >= 26) return null;
      if (left[k] > 0) left[k] -= 1;
      else if (free > 0) { free -= 1; blankAt.push(i); }
      else return null;
    }
    return blankAt;
  };

  // Blank tiles score nothing.
  const score = (word, blankAt = []) => {
    let s = 0;
    for (let i = 0; i < word.length; i++) if (!blankAt.includes(i)) s += POINTS[word[i]] || 0;
    return s;
  };

  /**
   * Every dictionary word the letters can make.
   * opts: minLength (default 2), exact (use every letter: anagrams only),
   *       startsWith, endsWith, contains, length (exact length), sort ('length' | 'points' | 'az').
   */
  const solve = (dict, input, opts = {}) => {
    const { letters, blanks } = parseLetters(input);
    const total = letters.length + blanks;
    if (!total) return [];
    const rack = countLetters(letters);
    const clean = (v) => String(v || '').toLowerCase().replace(/[^a-z]/g, '');
    const starts = clean(opts.startsWith);
    const ends = clean(opts.endsWith);
    const has = clean(opts.contains);
    const exactLen = Number(opts.length) || 0;
    const minLen = opts.exact ? total : Math.max(1, Number(opts.minLength) || 2);
    const out = [];
    const seen = new Set();
    for (const w of dict) {
      const len = w.length;
      if (len < minLen || len > total) continue;
      if (opts.exact && len !== total) continue;
      if (exactLen && len !== exactLen) continue;
      if (starts && !w.startsWith(starts)) continue;
      if (ends && !w.endsWith(ends)) continue;
      if (has && !w.includes(has)) continue;
      if (seen.has(w)) continue;
      const blankAt = fit(w, rack, blanks);
      if (!blankAt) continue;
      seen.add(w);
      out.push({ word: w, length: len, points: score(w, blankAt), blankAt });
    }
    const by = opts.sort || 'length';
    out.sort((a, b) => {
      if (by === 'points') return b.points - a.points || b.length - a.length || (a.word < b.word ? -1 : 1);
      if (by === 'az') return a.word < b.word ? -1 : 1;
      return b.length - a.length || b.points - a.points || (a.word < b.word ? -1 : 1);
    });
    return out;
  };

  // Results grouped by word length, longest first: [{ length, words: [...] }].
  const groupByLength = (results) => {
    const map = new Map();
    for (const r of results) {
      if (!map.has(r.length)) map.set(r.length, []);
      map.get(r.length).push(r);
    }
    return [...map.entries()].sort((a, b) => b[0] - a[0]).map(([length, words]) => ({ length, words }));
  };

  // Parse the word list file: one word per line, letters only, lower-case.
  const parseDictionary = (text) => {
    const out = [];
    for (const line of String(text || '').split(/\r?\n/)) {
      const w = line.trim().toLowerCase();
      if (w && /^[a-z]+$/.test(w)) out.push(w);
    }
    return out;
  };

  root.BriskReadUnscrambler = { MAX_LETTERS, POINTS, parseLetters, solve, groupByLength, parseDictionary, score };
})(typeof globalThis !== 'undefined' ? globalThis : this);
