/*
 * BriskRead case converter & text cleaner. Pure functions, no DOM, no network.
 * Loaded by /case-converter with a plain <script>, and by scripts/test-case-converter.mjs
 * under node. One IIFE on globalThis, like the other tool cores.
 */
(function (root) {
  const str = (t) => String(t == null ? '' : t);

  // Short words kept lower case in Title Case unless first or last (common style-guide rule).
  const SMALL = new Set('a an and as at but by en for if in nor of on or per the to v vs via'.split(' '));

  const upperFirst = (w) => {
    const chars = Array.from(w);
    return chars.length ? chars[0].toUpperCase() + chars.slice(1).join('') : w;
  };

  const lower = (t) => str(t).toLowerCase();
  const upper = (t) => str(t).toUpperCase();

  // Capitalize the first letter after the start, after . ! ? and after a blank line.
  const sentence = (t) =>
    lower(t)
      .replace(/(^\s*|[.!?…]["'”’)\]]*\s+|\n\s*\n\s*)(\p{Ll})/gu, (m, pre, ch, off, all) =>
        // "e.g. this" and "Dr. smith" are not sentence ends.
        pre[0] === '.' && /(?:\b(?:e\.g|i\.e|etc|vs|mr|mrs|ms|dr|prof|st|no|approx))$/.test(all.slice(0, off)) ? m : pre + ch.toUpperCase())
      .replace(/(?<![\p{L}.])i(?![\p{L}.-])/gu, 'I'); // the pronoun "i", not "i.e."

  // Capitalize every word. Inner apostrophes stay lower case ("don't" -> "Don't").
  const capitalized = (t) => lower(t).replace(/(^|[\s\-–—/("“‘\[])(\p{Ll})/gu, (m, pre, ch) => pre + ch.toUpperCase());

  // Title Case: every word capitalized except small words in the middle of a line.
  const title = (t) =>
    str(t)
      .split('\n')
      .map((line) => {
        const parts = line.toLowerCase().split(/(\s+)/);
        const idx = parts.map((p, i) => (/\S/.test(p) ? i : -1)).filter((i) => i >= 0);
        const first = idx[0];
        const last = idx[idx.length - 1];
        return parts
          .map((p, i) => {
            if (!/\S/.test(p)) return p;
            const core = p.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
            const afterColon = i > first && /[:—–]$/.test(parts[i - 2] || '');
            if (i !== first && i !== last && !afterColon && SMALL.has(core)) return p;
            return p.replace(/\p{Ll}/u, (c) => c.toUpperCase()).replace(/-(\p{Ll})/gu, (m, c) => `-${c.toUpperCase()}`);
          })
          .join('');
      })
      .join('\n');

  const alternating = (t) => {
    let i = 0;
    return Array.from(str(t))
      .map((c) => {
        if (!/\p{L}/u.test(c)) return c;
        return i++ % 2 ? c.toUpperCase() : c.toLowerCase();
      })
      .join('');
  };

  const inverse = (t) =>
    Array.from(str(t))
      .map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()))
      .join('');

  // Programmer cases: split on spaces, punctuation and camelCase humps.
  const tokens = (t) =>
    str(t)
      .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1 $2')
      .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2')
      .split(/[^\p{L}\p{N}]+/u)
      .filter(Boolean)
      .map((w) => w.toLowerCase());
  const perLine = (fn) => (t) => str(t).split('\n').map(fn).join('\n');
  const camel = perLine((l) => tokens(l).map((w, i) => (i ? upperFirst(w) : w)).join(''));
  const pascal = perLine((l) => tokens(l).map(upperFirst).join(''));
  const snake = perLine((l) => tokens(l).join('_'));
  const kebab = perLine((l) => tokens(l).join('-'));
  const constant = perLine((l) => tokens(l).join('_').toUpperCase());

  // ---- Cleaners -------------------------------------------------------
  const collapseSpaces = (t) => str(t).replace(/[^\S\n]+/g, ' ').split('\n').map((l) => l.trim()).join('\n');
  const removeLineBreaks = (t) =>
    str(t)
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s*\n\s*/g, ' ').trim())
      .filter(Boolean)
      .join('\n\n');
  const removeEmptyLines = (t) => str(t).split('\n').filter((l) => l.trim()).join('\n');
  const removeDuplicateLines = (t) => {
    const seen = new Set();
    return str(t)
      .split('\n')
      .filter((l) => {
        const k = l.trim();
        if (!k) return true;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .join('\n');
  };
  const sortLines = (t) => str(t).split('\n').sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true })).join('\n');
  const straightQuotes = (t) => str(t).replace(/[‘’‚‛]/g, "'").replace(/[“”„‟]/g, '"');
  const stripHtml = (t) =>
    str(t)
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  const removeInvisible = (t) => str(t).replace(/[​-‍⁠﻿­]/g, '').replace(/ /g, ' ');

  const CASES = [
    { id: 'sentence', label: 'Sentence case', fn: sentence },
    { id: 'lower', label: 'lower case', fn: lower },
    { id: 'upper', label: 'UPPER CASE', fn: upper },
    { id: 'title', label: 'Title Case', fn: title },
    { id: 'capitalized', label: 'Capitalized Case', fn: capitalized },
    { id: 'alternating', label: 'aLtErNaTiNg cAsE', fn: alternating },
    { id: 'inverse', label: 'InVeRsE CaSe', fn: inverse },
    { id: 'camel', label: 'camelCase', fn: camel },
    { id: 'pascal', label: 'PascalCase', fn: pascal },
    { id: 'snake', label: 'snake_case', fn: snake },
    { id: 'kebab', label: 'kebab-case', fn: kebab },
    { id: 'constant', label: 'CONSTANT_CASE', fn: constant },
  ];
  const CLEANERS = [
    { id: 'spaces', label: 'Remove extra spaces', fn: collapseSpaces },
    { id: 'linebreaks', label: 'Remove line breaks', fn: removeLineBreaks },
    { id: 'empty', label: 'Remove empty lines', fn: removeEmptyLines },
    { id: 'dupes', label: 'Remove duplicate lines', fn: removeDuplicateLines },
    { id: 'sort', label: 'Sort lines A to Z', fn: sortLines },
    { id: 'quotes', label: 'Straighten curly quotes', fn: straightQuotes },
    { id: 'html', label: 'Strip HTML tags', fn: stripHtml },
    { id: 'invisible', label: 'Remove invisible characters', fn: removeInvisible },
  ];

  root.BriskReadCaseConverter = {
    CASES,
    CLEANERS,
    sentence, lower, upper, title, capitalized, alternating, inverse, camel, pascal, snake, kebab, constant,
    collapseSpaces, removeLineBreaks, removeEmptyLines, removeDuplicateLines, sortLines, straightQuotes, stripHtml, removeInvisible,
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
