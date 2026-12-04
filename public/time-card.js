/*
 * BriskRead time card calculator core. Pure functions, no DOM, no network.
 * Loaded by /time-card-calculator and by scripts/test-time-card.mjs.
 * Times are minutes after midnight. A shift whose end is before its start ends the next day.
 */
(function (root) {
  // "09:30", "9:30", "930", "9", "9:30 pm", "12am" -> minutes after midnight, or null.
  const parseTime = (input) => {
    const s = String(input || '').trim().toLowerCase().replace(/\s+/g, '');
    if (!s) return null;
    const m = s.match(/^(\d{1,2})(?::?(\d{2}))?(am|pm|a|p)?$/);
    if (!m) return null;
    let h = Number(m[1]);
    const min = m[2] ? Number(m[2]) : 0;
    const ap = m[3] ? m[3][0] : '';
    if (min > 59) return null;
    if (ap) {
      if (h < 1 || h > 12) return null;
      if (h === 12) h = 0;
      if (ap === 'p') h += 12;
    } else if (h > 24 || (h === 24 && min > 0)) return null;
    return (h * 60 + min) % 1440;
  };

  // Worked minutes for one shift: end minus start (next day if earlier), minus unpaid break.
  const shiftMinutes = (start, end, breakMinutes = 0) => {
    const a = typeof start === 'number' ? start : parseTime(start);
    const b = typeof end === 'number' ? end : parseTime(end);
    if (a === null || b === null) return 0;
    let span = b - a;
    if (span <= 0) span += 1440;
    return Math.max(0, span - Math.max(0, Number(breakMinutes) || 0));
  };

  const hm = (minutes) => {
    const m = Math.round(Math.max(0, minutes));
    return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  };
  const decimal = (minutes) => Math.round((minutes / 60) * 100) / 100;

  /**
   * days: [{ start, end, breakMinutes }] (blank start or end = day off)
   * opts: rate (per hour), weeklyLimit (hours, default 40), dailyLimit (hours, 0 = off),
   *       otMultiplier (default 1.5)
   * Daily overtime (as in California) is counted first; weekly overtime then applies to
   * the regular hours left over the weekly limit, so no hour is counted twice.
   */
  const week = (days, opts = {}) => {
    const weeklyLimit = (opts.weeklyLimit ?? 40) * 60;
    const dailyLimit = (Number(opts.dailyLimit) || 0) * 60;
    const mult = Number(opts.otMultiplier) || 1.5;
    const rate = Math.max(0, Number(opts.rate) || 0);
    const perDay = days.map((d) => shiftMinutes(d.start, d.end, d.breakMinutes));
    const total = perDay.reduce((a, b) => a + b, 0);
    const dailyOt = dailyLimit ? perDay.reduce((a, m) => a + Math.max(0, m - dailyLimit), 0) : 0;
    const weeklyOt = weeklyLimit > 0 ? Math.max(0, total - dailyOt - weeklyLimit) : 0;
    const overtime = dailyOt + weeklyOt;
    const regular = total - overtime;
    const regularPay = (regular / 60) * rate;
    const overtimePay = (overtime / 60) * rate * mult;
    const money = (x) => Math.round(x * 100) / 100;
    return {
      perDay,
      total,
      regular,
      overtime,
      totalHM: hm(total),
      totalDecimal: decimal(total),
      regularDecimal: decimal(regular),
      overtimeDecimal: decimal(overtime),
      regularPay: money(regularPay),
      overtimePay: money(overtimePay),
      pay: money(regularPay + overtimePay),
    };
  };

  root.BriskReadTimeCard = { parseTime, shiftMinutes, hm, decimal, week };
})(typeof globalThis !== 'undefined' ? globalThis : this);
