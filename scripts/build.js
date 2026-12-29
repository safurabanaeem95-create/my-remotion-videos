// Checks the dates against the school's printed totals, then writes the .ics feeds.
const fs = require('fs'), path = require('path'), assert = require('assert');
const C = require('../docs/calendar.js');
// School days per month. 2026-27 prints only a term total: 88 for Nov-Mar, of which November is 22.
// Update these if the school revises its calendars.
const y26 = { '2026-12': 13, '2027-01': 21, '2027-02': 18, '2027-03': 14 };
const y27 = { '2027-04': 20, '2027-05': 15, '2027-06': 22, '2027-07': 6, '2027-08': 8, '2027-09': 21, '2027-10': 21,
  '2027-11': 22, '2027-12': 17, '2028-01': 22, '2028-02': 13, '2028-03': 15 };
const sum = o => Object.values(o).reduce((a, b) => a + b);
function check(group, from, to, printed, total, saturdays) {
  const got = {}; let sat = 0;
  for (let d = from; d <= to; d = C.add(d, 1)) {
    if (C.isSchoolDay(d)) got[d.slice(0, 7)] = (got[d.slice(0, 7)] || 0) + 1;
    if (C.parse(d).getDay() === 6 && C.on(d, group).some(e => e.kind === 'saturday' || e.kind === 'event')) sat++;
  }
  assert.deepStrictEqual(got, printed); assert.strictEqual(sum(got), total); assert.strictEqual(sat, saturdays);
}
// 5 Saturdays are printed for Nov-Mar; one is in November, which the app leaves out.
for (const g of ['j', 's']) check(g, '2026-12-01', '2027-03-31', y26, 88 - 22, 5 - 1);
check('j', '2027-04-01', '2028-03-31', y27, 202, 15);
assert.strictEqual(new Set(C.EVENTS.map(e => e.id)).size, C.EVENTS.length);
for (const [g, file] of Object.entries(C.FEEDS)) {
  const events = C.forGroup(g);
  fs.writeFileSync(path.join(__dirname, '../docs', file), C.toICS(events, C.DEFAULTS.leads, g));
  console.log(`${file}: ${events.length} events`);
}
console.log('School days and working Saturdays match the printed totals');
