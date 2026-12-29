// Checks the dates against the school's printed totals, then writes docs/calendar.ics.
const fs = require('fs'), path = require('path'), assert = require('assert');
const C = require('../docs/calendar.js');
// Printed instructional days per month. Update these if the school revises them.
const printed = { '2027-04': 20, '2027-05': 15, '2027-06': 22, '2027-07': 6, '2027-08': 8, '2027-09': 21, '2027-10': 21,
  '2027-11': 22, '2027-12': 17, '2028-01': 22, '2028-02': 13, '2028-03': 15 };
const got = {};
let saturdays = 0;
for (let d = '2027-04-01'; d <= '2028-03-31'; d = C.add(d, 1)) {
  if (C.isSchoolDay(d)) got[d.slice(0, 7)] = (got[d.slice(0, 7)] || 0) + 1;
  if (C.parse(d).getDay() === 6 && C.on(d).some(e => e.kind === 'saturday' || e.kind === 'event')) saturdays++;
}
assert.deepStrictEqual(got, printed);
assert.strictEqual(Object.values(got).reduce((a, b) => a + b), 202);
assert.strictEqual(saturdays, 15);
assert.strictEqual(new Set(C.EVENTS.map(e => e.id)).size, C.EVENTS.length);
fs.writeFileSync(path.join(__dirname, '../docs/calendar.ics'), C.toICS(C.EVENTS, C.DEFAULTS.leads));
console.log(`OK: ${C.EVENTS.length} events, 202 school days, 15 working Saturdays`);
