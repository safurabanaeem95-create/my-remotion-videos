# my-remotion-videos

## School dates app (`docs/`)

An installable web app of the school calendar, December 2026 to March 2028, with reminders and a calendar feed. Unofficial.

- **Publish:** Settings → Pages → Deploy from a branch → pick the branch and `/docs`.
- **Change a date:** edit `EVENTS` in `docs/calendar.js`, run `node scripts/build.js` (it checks the school's printed totals and rewrites the `.ics` feeds in `docs/`), then push. Keep each event's `id` so subscribed calendars update it.
