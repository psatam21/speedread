/*
 * BriskRead typing speed test core. Pure functions, no DOM, no network.
 * Loaded by /typing-speed-test with a plain <script>, and by scripts/test-typing-test.mjs
 * under node. One IIFE on globalThis, like the other tool cores.
 *
 * Scoring follows the usual convention: one "word" = 5 characters, spaces included.
 *   gross (raw) WPM = all typed characters / 5 / minutes
 *   net WPM         = correctly typed characters / 5 / minutes
 *   accuracy        = correct keystrokes / all keystrokes (backspaced errors still count)
 */
(function (root) {
  // Plain, common English words. Easy mode draws from the first 120.
  const WORDS = (
    'the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or ' +
    'an will my one all would there their what so up out if about who get which go me when make can like time no just ' +
    'him know take people into year your good some could them see other than then now look only come its over think also ' +
    'back after use two how our work first well way even new want because any these give day most us is was are been has ' +
    'had were said did made find here thing many long down side been call while play small end put home read hand port ' +
    'large spell add land must big high such follow act why ask men change went light kind off need house picture try ' +
    'again animal point mother world near build self earth father head stand own page should country found answer school ' +
    'grow study still learn plant cover food sun four between state keep eye never last let thought city tree cross farm ' +
    'hard start might story saw far sea draw left late run while press close night real life few north open seem together ' +
    'next white children begin got walk example ease paper group always music those both mark often letter until mile river ' +
    'car feet care second book carry took science eat room friend began idea fish mountain stop once base hear horse cut ' +
    'sure watch color face wood main enough plain girl usual young ready above ever red list though feel talk bird soon body ' +
    'dog family direct pose leave song measure door product black short numeral class wind question happen complete ship ' +
    'area half rock order fire south problem piece told knew pass since top whole king space heard best hour better true ' +
    'during hundred five remember step early hold west ground interest reach fast verb sing listen six table travel less morning'
  ).split(' ').filter((w, i, all) => all.indexOf(w) === i);
  const EASY = WORDS.slice(0, 120);

  // Original sentences for the punctuation mode.
  const SENTENCES = [
    'Reading a little every day adds up faster than you might expect.',
    'The train left at nine, but Maya was already halfway across town.',
    'Good notes are short, clear, and written in your own words.',
    'If the plan fails, try a smaller step and see what changes.',
    'A quiet room, a warm drink, and an open book: that is a fine evening.',
    'Most typing errors come from rushing, not from slow fingers.',
    'The river rose by two feet overnight, so the farmers moved their sheep.',
    'Ask one clear question, then wait for the full answer.',
    'She saved 20 minutes a day by reading emails in one batch.',
    'Keep your wrists level and let your fingers rest on the home row.',
    'Every map leaves something out; the trick is knowing what.',
    'The old bridge creaked in the wind, yet it held for another year.',
    'He wrote the first draft fast and fixed it the next morning.',
    'Small habits, kept for a long time, beat big plans kept for a week.',
    'When the lights went out, the whole street came outside to look at the stars.',
    'Try to look at the screen, not your hands, even if you slow down at first.',
  ];

  // Seeded random so tests are repeatable; the page passes Date.now().
  const rng = (seed) => {
    let s = (Number(seed) >>> 0) || 1;
    return () => {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  };

  const makeText = (mode = 'common', seed = 1, minWords = 200) => {
    const rand = rng(seed);
    const out = [];
    if (mode === 'sentences') {
      const pool = SENTENCES.slice();
      while (out.join(' ').split(' ').length < minWords) {
        if (!pool.length) pool.push(...SENTENCES);
        out.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
      }
      return out.join(' ');
    }
    const list = mode === 'easy' ? EASY : WORDS;
    let prev = '';
    while (out.length < minWords) {
      const w = list[Math.floor(rand() * list.length)];
      if (w === prev) continue;
      out.push(w);
      prev = w;
    }
    return out.join(' ');
  };

  // Compare what was typed with the target, character by character.
  const compare = (target, typed) => {
    const t = String(target || '');
    const y = String(typed || '');
    let correct = 0;
    for (let i = 0; i < y.length; i++) if (y[i] === t[i]) correct++;
    return { typed: y.length, correct, errors: y.length - correct };
  };

  // Words fully and correctly typed: whole word matches and the space after it was reached.
  const correctWords = (target, typed) => {
    const tw = String(target || '').split(' ');
    const yw = String(typed || '').split(' ');
    let n = 0;
    for (let i = 0; i < yw.length - 1; i++) if (yw[i] === tw[i]) n++;
    if (yw.length && yw[yw.length - 1] === tw[yw.length - 1] && String(typed).length >= String(target).length) n++;
    return n;
  };

  const score = ({ target, typed, seconds, keystrokes, wrongKeystrokes }) => {
    const mins = Math.max(seconds, 1) / 60;
    const c = compare(target, typed);
    const ks = Math.max(Number(keystrokes) || c.typed, 0);
    const wrong = Math.max(Number(wrongKeystrokes) || c.errors, c.errors);
    return {
      wpm: Math.round(c.correct / 5 / mins),
      rawWpm: Math.round(c.typed / 5 / mins),
      accuracy: ks ? Math.max(0, Math.round(((ks - wrong) / ks) * 1000) / 10) : 100,
      cpm: Math.round(c.correct / mins),
      errors: c.errors,
      correctWords: correctWords(target, typed),
    };
  };

  // Rough bands for adult typists, for the result message only.
  const BANDS = [
    { min: 0, label: 'Getting started', note: 'Focus on accuracy and keep your eyes on the screen. Speed follows.' },
    { min: 25, label: 'Below average', note: 'You are on your way. Ten minutes of practice a day makes a visible difference within weeks.' },
    { min: 40, label: 'Average', note: 'This is a typical speed for adults who type every day.' },
    { min: 55, label: 'Above average', note: 'Faster than most people. Clean technique will take you further.' },
    { min: 70, label: 'Fast', note: 'Quick enough for transcription and most typing-heavy jobs.' },
    { min: 90, label: 'Very fast', note: 'You are well ahead of the typical typist.' },
  ];
  const band = (wpm) => BANDS.reduce((b, x) => (wpm >= x.min ? x : b), BANDS[0]);

  root.BriskReadTypingTest = { WORDS, EASY, SENTENCES, BANDS, rng, makeText, compare, correctWords, score, band };
})(typeof globalThis !== 'undefined' ? globalThis : this);
