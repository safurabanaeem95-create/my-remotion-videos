// The single source of dates, plus date/reminder/iCalendar helpers.
// Loaded by the page, by the service worker and by scripts/build.js.
// After changing a date, run: node scripts/build.js
(function (root) {
  // kind: open | exam | break | saturday | event
  // end is the last day, inclusive.
  // group: j = KG and Grade 1 (Grades 1 and 2 from April 2027), s = Grades 6 to 10, js = both.
  // Left out, it is js up to 4 April 2027 and j after, as the 6 to 10 calendar ends there.
  const EVENTS = [
    // 2026–27, from December 2026
    { id: 'y26-sports-boys', start: '2026-12-12', title: 'Sports day (boys)', kind: 'event' },
    { id: 'y26-sports-girls', start: '2026-12-13', title: 'Sports day (girls)', kind: 'event' },
    { id: 'y26-winter-break', start: '2026-12-20', end: '2027-01-02', title: 'Winter break', kind: 'break' },
    { id: 'y26-open-jan', start: '2027-01-03', title: 'School reopens after winter break', kind: 'open' },
    { id: 'y26-expo', start: '2027-01-09', title: 'Dunes Expo', kind: 'event' },
    { id: 'y26-pt2', start: '2027-01-13', end: '2027-01-21', title: 'Periodic Test 2', kind: 'exam', group: 'j', note: 'For Grade 1. No tests on the Friday and Saturday in between.' },
    { id: 'y26-annual-boys', start: '2027-02-06', title: 'Annual day (boys)', kind: 'event' },
    { id: 'y26-annual-girls', start: '2027-02-07', title: 'Annual day (girls)', kind: 'event' },
    { id: 'y26-founding-day', start: '2027-02-22', title: 'Saudi Founding Day', kind: 'break' },
    { id: 'y26-eid-break', start: '2027-02-28', end: '2027-03-13', title: 'Eid break', kind: 'break' },
    { id: 'y26-open-mar', start: '2027-03-14', title: 'School reopens after Eid break', kind: 'open' },
    { id: 'y26-te2', start: '2027-03-15', end: '2027-03-23', title: 'Term 2 exams', kind: 'exam', group: 'j', note: 'Term exam for Grade 1, informal assessments for KG. None on the Friday and Saturday in between.' },
    { id: 'y26-kg-graduation', start: '2027-03-27', title: 'KG graduation day', kind: 'event', group: 'j' },
    { id: 'y26s-pt4', start: '2027-01-13', end: '2027-01-21', title: 'Periodic Test 4', kind: 'exam', group: 's', note: 'No tests on the Friday and Saturday in between.' },
    { id: 'y26s-te2', start: '2027-03-15', end: '2027-03-25', title: 'Term 2 exams', kind: 'exam', group: 's', note: 'No exams on the Friday and Saturday in between.' },
    { id: 'y26s-ws-mar', start: '2027-03-27', title: 'Working Saturday', kind: 'saturday', group: 's' },
    // 2027–28 (Grades 1 and 2)
    { id: 'ptm-apr', start: '2027-04-03', title: 'Parent-teacher meeting', kind: 'saturday', note: 'The 2026–27 calendar for KG and Grade 1 marks this as a working Saturday.' },
    { id: 'open-apr', start: '2027-04-04', title: 'School reopens', kind: 'open', note: 'First day of the 2027–28 school year.' },
    { id: 'ws-apr', start: '2027-04-17', title: 'Working Saturday', kind: 'saturday' },
    { id: 'g1-orientation', start: '2027-05-01', title: 'Grade 1 orientation', kind: 'event' },
    { id: 'ws-may', start: '2027-05-08', title: 'Working Saturday', kind: 'saturday' },
    { id: 'hajj-break', start: '2027-05-12', end: '2027-05-22', title: 'Hajj break', kind: 'break' },
    { id: 'open-may', start: '2027-05-23', title: 'School reopens after Hajj break', kind: 'open' },
    { id: 'pt1', start: '2027-05-26', title: 'Periodic Test 1', kind: 'exam' },
    { id: 'ptm-jun', start: '2027-06-05', title: 'Parent-teacher meeting', kind: 'saturday' },
    { id: 'ws-jun', start: '2027-06-12', title: 'Working Saturday', kind: 'saturday' },
    { id: 'summer-break', start: '2027-07-11', end: '2027-08-20', title: 'Summer break', kind: 'break' },
    { id: 'ws-aug', start: '2027-08-21', title: 'Working Saturday', kind: 'saturday', note: 'The day before school reopens on Sunday. Check with the school whether students attend.' },
    { id: 'open-aug', start: '2027-08-22', title: 'School reopens after summer break', kind: 'open' },
    { id: 'national-day', start: '2027-09-23', title: 'Saudi National Day', kind: 'break' },
    { id: 'te1', start: '2027-10-03', end: '2027-10-14', title: 'Term 1 exams', kind: 'exam', note: 'No exams on the Friday and Saturday in between.' },
    { id: 'term2', start: '2027-10-17', title: 'Term 2 begins', kind: 'open' },
    { id: 'ptm-oct', start: '2027-10-23', title: 'Parent-teacher meeting', kind: 'saturday' },
    { id: 'ws-oct', start: '2027-10-30', title: 'Working Saturday', kind: 'saturday' },
    { id: 'fiesta', start: '2027-11-13', title: 'Dunes Fiesta', kind: 'event' },
    { id: 'sports-boys', start: '2027-12-04', title: 'Sports day (boys)', kind: 'event' },
    { id: 'sports-girls', start: '2027-12-05', title: 'Sports day (girls)', kind: 'event' },
    { id: 'expo', start: '2027-12-18', title: 'Dunes Expo', kind: 'event' },
    { id: 'winter-break', start: '2027-12-26', end: '2028-01-01', title: 'Winter break', kind: 'break' },
    { id: 'open-jan', start: '2028-01-02', title: 'School reopens after winter break', kind: 'open' },
    { id: 'ws-jan', start: '2028-01-15', title: 'Working Saturday', kind: 'saturday' },
    { id: 'kg-graduation', start: '2028-01-22', title: 'KG graduation day', kind: 'event' },
    { id: 'pt2', start: '2028-02-02', title: 'Periodic Test 2', kind: 'exam' },
    { id: 'eid-break', start: '2028-02-20', end: '2028-03-04', title: 'Eid break', kind: 'break' },
    { id: 'founding-day', start: '2028-02-22', title: 'Saudi Founding Day', kind: 'break', note: 'Falls inside the Eid break.' },
    { id: 'open-mar', start: '2028-03-05', title: 'School reopens after Eid break', kind: 'open' },
    { id: 'te2', start: '2028-03-12', end: '2028-03-23', title: 'Term 2 exams', kind: 'exam', note: 'No exams on the Friday and Saturday in between.' },
    { id: 'ws-mar', start: '2028-03-25', title: 'Working Saturday', kind: 'saturday' },
    { id: 'year-end-break', start: '2028-03-26', end: '2028-03-31', title: 'Year-end break', kind: 'break' },
    { id: 'ws-apr28', start: '2028-04-01', title: 'Working Saturday', kind: 'saturday' },
    { id: 'open-apr28', start: '2028-04-02', title: 'School reopens for the new year', kind: 'open' }
  ].map(e => ({ end: e.start, note: '', group: e.start <= '2027-04-04' ? 'js' : 'j', ...e }))
    .sort((a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : 0);

  const GROUPS = { j: 'KG and Grade 1', s: 'Grades 6 to 10', js: 'Both' };
  const FEEDS = { j: 'calendar.ics', s: 'calendar-grades-6-10.ics', js: 'calendar-both.ics' };
  const forGroup = g => EVENTS.filter(e => [...e.group].some(x => g.includes(x)));
  const grades = e => e.group === 'js' ? 'KG, Grade 1 and Grades 6 to 10' : e.group === 's' ? GROUPS.s : e.start < '2027-04-01' ? GROUPS.j : 'Grades 1 and 2';
  // When both groups are shown together, say who a date is for.
  const label = (e, g) => g === 'js' && e.group !== 'js' ? `${e.title} (${grades(e)})` : e.title;

  const KINDS = {
    open: 'School reopens', exam: 'Tests and exams', break: 'Holidays',
    saturday: 'PTM and working Saturdays', event: 'School events'
  };
  // A reminder fires `days` before the event starts, at `hour` local time.
  const LEADS = {
    w1: { days: 7, hour: 19, label: 'One week before, 7 pm' },
    d2: { days: 2, hour: 19, label: 'Two days before, 7 pm' },
    d1: { days: 1, hour: 19, label: 'The evening before, 7 pm' },
    d0: { days: 0, hour: 6, label: 'That morning, 6 am' }
  };
  const DEFAULTS = { on: false, group: 'j', leads: ['w1', 'd1'], kinds: Object.keys(KINDS) };

  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const between = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const compact = s => s.replace(/-/g, '');

  const details = e => [e.note, `${grades(e)}. Dates may change.`].filter(Boolean).join(' ');
  const on = (day, g = 'js') => forGroup(g).filter(e => e.start <= day && day <= e.end);
  const isSchoolDay = day => parse(day).getDay() < 5 && day >= '2026-12-01' && day !== '2027-04-01' && !on(day).some(e => e.kind === 'break');

  function whenText(e, today) {
    const n = between(today, e.start);
    return n <= 0 ? (e.end > e.start && n < 0 ? 'Now' : 'Today') : n === 1 ? 'Tomorrow' : `In ${n} days`;
  }

  // Newest due reminder per event that has not been shown and is still useful.
  function due(settings, seen, now) {
    const out = [];
    for (const e of forGroup(settings.group)) {
      if (!settings.kinds.includes(e.kind) || iso(now) > e.start) continue;
      const ready = settings.leads.map(id => {
        const at = parse(add(e.start, -LEADS[id].days)); at.setHours(LEADS[id].hour);
        return { key: `${e.id}|${e.start}|${id}`, at, event: e };
      }).filter(r => r.at <= now).sort((a, b) => b.at - a.at);
      if (ready.length && !seen.includes(ready[0].key)) out.push(ready[0]);
    }
    return out;
  }

  function toICS(events, leads, g) {
    const esc = s => s.replace(/[\\;,]/g, c => '\\' + c).replace(/\n/g, '\\n');
    const enc = new TextEncoder();
    const fold = line => {
      let out = '', size = 0;
      for (const ch of line) {
        const n = enc.encode(ch).length;
        if (size + n > 73) { out += '\r\n '; size = 1; }
        out += ch; size += n;
      }
      return out;
    };
    const trigger = ({ days, hour }) => {
      const h = days * 24 - hour, a = Math.abs(h);
      return `${h > 0 ? '-' : ''}P${a >= 24 ? Math.floor(a / 24) + 'D' : ''}${a % 24 ? `T${a % 24}H` : ''}`;
    };
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dunes school dates//2027-28//EN', 'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH', 'X-WR-CALNAME:Dunes school dates', 'REFRESH-INTERVAL;VALUE=DURATION:PT12H', 'X-PUBLISHED-TTL:PT12H'];
    for (const e of events) {
      L.push('BEGIN:VEVENT', `UID:${e.id}@dunes-dates-2027-28`, 'DTSTAMP:20270101T000000Z',
        `DTSTART;VALUE=DATE:${compact(e.start)}`, `DTEND;VALUE=DATE:${compact(add(e.end, 1))}`,
        `SUMMARY:${esc(label(e, g))}`, `DESCRIPTION:${esc(details(e))}`, 'TRANSP:TRANSPARENT');
      for (const id of leads) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.title)}`, `TRIGGER:${trigger(LEADS[id])}`, 'END:VALARM');
      L.push('END:VEVENT');
    }
    return [...L, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
  }

  const googleLink = (e, g) => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE', text: label(e, g), dates: `${compact(e.start)}/${compact(add(e.end, 1))}`,
    details: details(e)
  });

  // Settings live in Cache Storage because the service worker cannot read localStorage.
  const STORE = 'dunes-settings';
  const load = async (key, fallback) => {
    try { const r = await (await caches.open(STORE)).match('./' + key); return r ? await r.json() : fallback; } catch { return fallback; }
  };
  const save = async (key, value) => (await caches.open(STORE)).put('./' + key, new Response(JSON.stringify(value)));

  async function notifyDue(registration) {
    const settings = { ...DEFAULTS, ...await load('_settings', {}) };
    if (!settings.on || Notification.permission !== 'granted') return 0;
    const seen = await load('_seen', []), now = new Date(), list = due(settings, seen, now);
    for (const r of list) {
      await registration.showNotification(`${whenText(r.event, iso(now))}: ${label(r.event, settings.group)}`, {
        body: parse(r.event.start).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + (r.event.note ? `. ${r.event.note}` : ''),
        icon: 'icon-192.png', tag: r.key
      });
      seen.push(r.key);
    }
    if (list.length) await save('_seen', seen);
    return list.length;
  }

  const api = { EVENTS, GROUPS, FEEDS, forGroup, grades, label, KINDS, LEADS, DEFAULTS, parse, iso, add, between, on, isSchoolDay, whenText, due, toICS, googleLink, load, save, notifyDue };
  if (typeof module !== 'undefined') module.exports = api; else root.Cal = api;
})(typeof self === "undefined" ? globalThis : self);
