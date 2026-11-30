/**
 * Build-time events from the PTSA calendar's public ICS feed.
 *
 * Source of truth today: the OurSchoolPages calendar feed (src/config/links.ts).
 * Read-only: a single anonymous GET per build.
 *
 * Fail-soft by design (PLAN §2): if the feed is unreachable or empty, the
 * site builds fine and event sections render their designed empty state.
 *
 * Dates: all-day events (VALUE=DATE) are calendar dates, not instants — they
 * must be formatted in UTC or they slip a day in Pacific time. Timed events
 * are instants and are shown in America/Los_Angeles.
 */
import ical from 'node-ical';
import { links } from '../config/links';

const FEED_URL = links.calendarIcs;
const TZ = 'America/Los_Angeles';

export interface PtsaEvent {
  date: string; // display, e.g. "TUE · DEC 1–3" or "THU · SEP 24"
  isoDate: string; // YYYY-MM-DD (start, Pacific)
  title: string;
  description: string; // time + location + details, plain text
}

const parts = (d: Date, timeZone: string) => {
  const p = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone }).formatToParts(d);
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? '';
  return { wd: get('weekday').toUpperCase(), mo: get('month').toUpperCase(), day: get('day'), yr: get('year') };
};
const ymd = (d: Date, timeZone: string) => new Intl.DateTimeFormat('en-CA', { timeZone }).format(d);
const time = (d: Date) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: TZ }).format(d);

const clean = (s: unknown) =>
  String(typeof s === 'object' && s && 'val' in s ? (s as { val: string }).val : s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\n|\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * node-ical builds all-day (VALUE=DATE) values as LOCAL midnight of the build
 * machine. Re-anchor them to UTC midnight of that same calendar date so they
 * render identically whatever timezone the build runs in (CI is UTC; a
 * volunteer previewing locally may not be).
 */
const calendarDate = (d: Date) => new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));

function describe(e: ical.VEvent): Omit<PtsaEvent, 'title'> & { sortKey: number; endKey: number } {
  const allDay = e.datetype === 'date';
  const tz = allDay ? 'UTC' : TZ;
  const start = allDay ? calendarDate(e.start) : e.start;
  // ICS all-day DTEND is exclusive (a Dec 1–3 event ends "Dec 4"); clamp so
  // an event whose DTEND equals DTSTART never ends before it starts.
  const rawEnd = e.end ? (allDay ? new Date(calendarDate(e.end).getTime() - 86_400_000) : e.end) : start;
  const end = rawEnd < start ? start : rawEnd;
  const s = parts(start, tz);
  const en = parts(end, tz);
  const multiDay = ymd(start, tz) !== ymd(end, tz);

  let date = `${s.wd} · ${s.mo} ${s.day}`;
  if (multiDay) date += s.mo === en.mo ? `–${en.day}` : ` – ${en.mo} ${en.day}`;

  const when = allDay ? (multiDay ? `${s.wd[0]}${s.wd.slice(1).toLowerCase()}–${en.wd[0]}${en.wd.slice(1).toLowerCase()}` : 'All day') : `${time(start)}${e.end ? `–${time(e.end)}` : ''}`;
  const location = clean(e.location);
  const details = clean(e.description).slice(0, 140);
  const description = [when, location, details].filter(Boolean).join(' · ');

  return {
    date,
    isoDate: ymd(start, tz),
    description,
    sortKey: allDay ? Date.parse(`${ymd(start, 'UTC')}T08:00:00Z`) : start.getTime(),
    endKey: allDay ? Date.parse(`${ymd(end, 'UTC')}T23:59:59-08:00`) : (e.end ?? start).getTime(),
  };
}

export async function getUpcomingEvents(limit = 12): Promise<PtsaEvent[]> {
  try {
    const data = await ical.async.fromURL(FEED_URL);
    const now = Date.now();
    return Object.values(data)
      .filter((e): e is ical.VEvent => e?.type === 'VEVENT' && !!e.start)
      .map((e) => ({ title: clean(e.summary) || 'PTSA event', ...describe(e) }))
      .filter((e) => e.endKey >= now) // multi-day events stay listed until they end
      .sort((a, b) => a.sortKey - b.sortKey)
      .slice(0, limit)
      .map(({ sortKey, endKey, ...e }) => e);
  } catch (err) {
    console.warn('[events] ICS fetch failed — building with empty events:', err);
    return [];
  }
}
