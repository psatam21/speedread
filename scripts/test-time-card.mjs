import assert from 'node:assert/strict';
import '../public/time-card.js';

const T = globalThis.BriskReadTimeCard;

assert.equal(T.parseTime('09:30'), 570);
assert.equal(T.parseTime('9:30 pm'), 1290);
assert.equal(T.parseTime('12am'), 0);
assert.equal(T.parseTime('12:15 PM'), 735);
assert.equal(T.parseTime('930'), 570);
assert.equal(T.parseTime('17'), 1020);
assert.equal(T.parseTime('24:00'), 0);
assert.equal(T.parseTime('13pm'), null);
assert.equal(T.parseTime('9:75'), null);
assert.equal(T.parseTime(''), null);

assert.equal(T.shiftMinutes('09:00', '17:30', 30), 480);
assert.equal(T.shiftMinutes('22:00', '06:00', 0), 480, 'overnight shift ends next day');
assert.equal(T.shiftMinutes('09:00', '', 0), 0, 'blank end = day off');
assert.equal(T.shiftMinutes('09:00', '09:10', 30), 0, 'break never makes hours negative');
assert.equal(T.hm(485), '8:05');
assert.equal(T.decimal(485), 8.08);

// Five 9-hour days with a 30-minute break: 42.5 h, 2.5 h weekly overtime.
const days = Array.from({ length: 5 }, () => ({ start: '08:00', end: '17:00', breakMinutes: 30 }));
const w = T.week(days, { rate: 20 });
assert.equal(w.totalHM, '42:30');
assert.equal(w.overtimeDecimal, 2.5);
assert.equal(w.regularPay, 800);
assert.equal(w.overtimePay, 75);
assert.equal(w.pay, 875);

// Daily overtime after 8 h counts first; weekly overtime only on what is left.
const d = T.week(days, { rate: 20, dailyLimit: 8 });
assert.equal(d.overtimeDecimal, 2.5, '0.5 h a day over 8, no hour counted twice');
const long = T.week([
  { start: '07:00', end: '19:00' }, { start: '07:00', end: '19:00' }, { start: '07:00', end: '19:00' },
  { start: '07:00', end: '19:00' },
], { dailyLimit: 8 });
assert.equal(long.totalDecimal, 48);
assert.equal(long.overtimeDecimal, 16, '4 h daily OT x4, then 32 regular is under 40');
// No weekly limit when set to 0.
assert.equal(T.week(days, { weeklyLimit: 0 }).overtime, 0);
assert.equal(T.week([], {}).pay, 0);

console.log('time-card checks passed');
