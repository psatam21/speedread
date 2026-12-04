/*
 * BriskRead font generator core. Turns plain text into Unicode "fonts": letters from the
 * Mathematical Alphanumeric Symbols block and other look-alike characters, which paste
 * anywhere plain text goes (Instagram bios, X, TikTok, Discord). Pure functions, no DOM.
 * Loaded by /font-generator and by scripts/test-font-generator.mjs.
 */
(function (root) {
  const cp = (n) => String.fromCodePoint(n);

  // A style from a block where A-Z, a-z (and maybe 0-9) are consecutive, with the letters
  // Unicode placed elsewhere (they were encoded earlier, in Letterlike Symbols).
  const block = (upper, lower, digits, holes = {}) => (ch) => {
    if (holes[ch]) return cp(holes[ch]);
    const c = ch.codePointAt(0);
    if (upper && c >= 65 && c <= 90) return cp(upper + c - 65);
    if (lower && c >= 97 && c <= 122) return cp(lower + c - 97);
    if (digits && c >= 48 && c <= 57) return cp(digits + c - 48);
    return ch;
  };

  const table = (from, to) => {
    const map = {};
    const a = [...from];
    const b = [...to];
    a.forEach((ch, i) => { map[ch] = b[i]; });
    return (ch) => map[ch] || ch;
  };

  const SMALL_CAPS = table('abcdefghijklmnopqrstuvwxyz', 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ');
  const FLIP = table(
    'abcdefghijklmnopqrstuvwxyz.,?!\'"()[]{}<>_&;',
    'ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz˙\'¿¡,„)(][}{><‾⅋؛',
  );
  const circledDigit = (ch) => (ch === '0' ? cp(0x24ea) : ch >= '1' && ch <= '9' ? cp(0x2460 + Number(ch) - 1) : null);

  // Each style maps one character. `wrap` is for styles that rework the whole string.
  const STYLES = [
    { id: 'bold', name: 'Bold', map: block(0x1d400, 0x1d41a, 0x1d7ce) },
    { id: 'italic', name: 'Italic', map: block(0x1d434, 0x1d44e, 0, { h: 0x210e }) },
    { id: 'bold-italic', name: 'Bold italic', map: block(0x1d468, 0x1d482, 0) },
    { id: 'sans-bold', name: 'Sans bold', map: block(0x1d5d4, 0x1d5ee, 0x1d7ec) },
    { id: 'sans-italic', name: 'Sans italic', map: block(0x1d608, 0x1d622, 0) },
    { id: 'sans-bold-italic', name: 'Sans bold italic', map: block(0x1d63c, 0x1d656, 0) },
    { id: 'script', name: 'Cursive script', map: block(0x1d49c, 0x1d4b6, 0, {
      B: 0x212c, E: 0x2130, F: 0x2131, H: 0x210b, I: 0x2110, L: 0x2112, M: 0x2133, R: 0x211b,
      e: 0x212f, g: 0x210a, o: 0x2134,
    }) },
    { id: 'bold-script', name: 'Bold cursive', map: block(0x1d4d0, 0x1d4ea, 0) },
    { id: 'fraktur', name: 'Gothic (fraktur)', map: block(0x1d504, 0x1d51e, 0, { C: 0x212d, H: 0x210c, I: 0x2111, R: 0x211c, Z: 0x2128 }) },
    { id: 'bold-fraktur', name: 'Bold gothic', map: block(0x1d56c, 0x1d586, 0) },
    { id: 'double-struck', name: 'Outline (double-struck)', map: block(0x1d538, 0x1d552, 0x1d7d8, {
      C: 0x2102, H: 0x210d, N: 0x2115, P: 0x2119, Q: 0x211a, R: 0x211d, Z: 0x2124,
    }) },
    { id: 'monospace', name: 'Typewriter (monospace)', map: block(0x1d670, 0x1d68a, 0x1d7f6) },
    { id: 'sans', name: 'Sans serif', map: block(0x1d5a0, 0x1d5ba, 0x1d7e2) },
    { id: 'circled', name: 'Bubble', map: (ch) => circledDigit(ch) || block(0x24b6, 0x24d0, 0)(ch) },
    { id: 'circled-dark', name: 'Dark bubble', map: (ch) => block(0x1f150, 0x1f150, 0)(ch) },
    { id: 'squared', name: 'Squares', map: (ch) => block(0x1f130, 0x1f130, 0)(ch) },
    { id: 'squared-dark', name: 'Dark squares', map: (ch) => block(0x1f170, 0x1f170, 0)(ch) },
    { id: 'fullwidth', name: 'Wide (fullwidth)', map: (ch) => (ch === ' ' ? cp(0x3000) : block(0xff21, 0xff41, 0xff10)(ch)) },
    { id: 'small-caps', name: 'Small caps', map: (ch) => SMALL_CAPS(ch.toLowerCase()) },
    { id: 'strike', name: 'Strikethrough', map: (ch) => (/\s/.test(ch) ? ch : ch + '̶') },
    { id: 'underline', name: 'Underline', map: (ch) => (/\s/.test(ch) ? ch : ch + '̲') },
    { id: 'upside-down', name: 'Upside down', map: (ch) => FLIP(ch.toLowerCase()), wrap: (chars) => chars.reverse() },
  ];

  const convert = (text, styleId) => {
    const style = STYLES.find((s) => s.id === styleId);
    if (!style) return String(text || '');
    const chars = [...String(text || '')].map((ch) => style.map(ch));
    return (style.wrap ? style.wrap(chars) : chars).join('');
  };

  const convertAll = (text) => STYLES.map((s) => ({ id: s.id, name: s.name, text: convert(text, s.id) }));

  root.BriskReadFonts = { STYLES: STYLES.map(({ id, name }) => ({ id, name })), convert, convertAll };
})(typeof globalThis !== 'undefined' ? globalThis : this);
