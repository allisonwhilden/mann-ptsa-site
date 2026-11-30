/**
 * The facts that change each school year, in ONE file.
 * Source: the live mannptsa.org pages (last synced 2026-11-30).
 * The weekly drift monitor opens a GitHub issue when the live pages change.
 *
 * Anything dated hides itself once it's in the past. The site rebuilds
 * 4x/day, so "upcoming" lists stay correct without anyone touching them.
 */

export const schoolYear = '2026–27';

/** Build-time "today" in Pacific time, as YYYY-MM-DD. */
export const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
export const isUpcoming = (isoDate: string) => isoDate >= today;

// ── Board ────────────────────────────────────────────────────────────────
// [role, people (null = OPEN seat), inbox]
export const board: [string, (string | null)[], string][] = [
  ['Co-Presidents', ['Amy Compton', 'Bruno Lewin'], 'president@mannptsa.org'],
  ['Secretary', ['Jessica Seargeant'], 'secretary@mannptsa.org'],
  ['Co-Treasurers', ['Mayur Upalekar', null], 'treasurer@mannptsa.org'],
  ['Co-VPs of Art Programs', ['Tonya Volegova', 'Shilpi Sharma'], 'art@mannptsa.org'],
  ['Co-VPs of Communications', ['Neha Purohit', null], 'comm@mannptsa.org'],
  ['Co-VPs of Enrichment', ['Samatha Mannem', 'Sucheta Karoor'], 'enrichment@mannptsa.org'],
  ['Co-VPs of Advocacy / F.A.C.E.', [null, null], 'advocacy@mannptsa.org'],
  ['Co-VPs of Events', [null, null], 'events@mannptsa.org'],
  ['Co-VPs of Fundraising', [null, null], 'fundraising@mannptsa.org'],
  ['Co-VPs of Volunteers', ['Becca Brown', null], 'volunteers@mannptsa.org'],
];
export const openSeats = board.reduce((n, [, people]) => n + people.filter((p) => p === null).length, 0);

// ── Meetings ─────────────────────────────────────────────────────────────
export const meetings: { date: string; kind: 'General' | 'Board' }[] = [
  { date: '2026-09-24', kind: 'Board' },
  { date: '2026-10-15', kind: 'General' },
  { date: '2026-11-12', kind: 'General' },
  { date: '2026-12-10', kind: 'Board' },
  { date: '2027-01-21', kind: 'General' },
  { date: '2027-02-18', kind: 'Board' },
  { date: '2027-03-18', kind: 'General' },
  { date: '2027-04-22', kind: 'Board' },
  { date: '2027-05-29', kind: 'General' },
  { date: '2027-06-03', kind: 'Board' },
];
export const upcomingMeetings = meetings.filter((m) => isUpcoming(m.date));

// ── The year at a glance (live "Yearly Events" page) ─────────────────────
export const yearlyEvents: [string, string[]][] = [
  ['August', ['Colt Corral']],
  ['September', ['Bike Derby & Ice Cream Social', 'General Meeting']],
  ['October', ['Movie Night & Silent Auction', 'Hearing & Vision Screening*']],
  ['November', ['General Meeting']],
  ['December', ['Book Fair']],
  ['January', ['General Meeting']],
  ['February', ['Science Fair']],
  ['March', ['Multicultural Night', 'Dance Night', 'General Meeting']],
  ['April', ['Art Night']],
  ['May', ['Staff Appreciation Week', 'General Meeting']],
  ['June', ['Colt Family Fun Night', '5th Grade Promotion*']],
];

// ── After-school enrichment sessions ─────────────────────────────────────
export const enrichmentSessions: { name: string; enrollOpen: string; enrollClose: string; enroll: string; classes: string; classesStart: string; classesEnd: string }[] = [
  { name: 'Fall 2026', enrollOpen: '2026-09-13', enrollClose: '2026-09-23', enroll: 'Sep 13 (5 pm) – Sep 23', classes: 'Sep 28 – Dec 11 (9–10 weeks)', classesStart: '2026-09-28', classesEnd: '2026-12-11' },
  { name: 'Winter 2027', enrollOpen: '2026-12-14', enrollClose: '2027-01-05', enroll: 'Dec 14 – Jan 5', classes: 'Jan 11 – Apr 2 (8–12 weeks)', classesStart: '2027-01-11', classesEnd: '2027-04-02' },
  { name: 'Spring 2027', enrollOpen: '2027-03-22', enrollClose: '2027-04-06', enroll: 'Mar 22 – Apr 6', classes: 'Apr 19 – Jun 6 (6–7 weeks)', classesStart: '2027-04-19', classesEnd: '2027-06-06' },
];
/** Session whose enrollment is open now, else the next one to open. */
export const enrollmentNow = enrichmentSessions.find((s) => today >= s.enrollOpen && today <= s.enrollClose);
export const enrollmentNext = enrichmentSessions.find((s) => s.enrollOpen > today);

// ── Colt Corral (annual giving) ──────────────────────────────────────────
export const coltCorral = {
  perStudent: 40,
  levels: [
    [40, 'Gets us to our goal!'],
    [60, 'Vinyl Colts sticker'],
    [100, 'Sticker + T-shirt'],
  ] as [number, string][],
};

// ── Time-limited ways to give (auto-hide after `until`) ──────────────────
export const promos: { until: string; title: string; body: string; href?: string; cta?: string }[] = [
  {
    until: '2027-01-18',
    title: 'Skate for Horace Mann ⛸️',
    body: 'Through Jan 18, tell staff at the Bellevue Downtown Park ice rink you’re with Horace Mann Elementary — $3 of every paid admission comes back to our school.',
    href: 'https://ice-rink-events.phinch.com/p/bellevue/daily-admissions',
    cta: 'Buy rink tickets',
  },
];
export const activePromos = promos.filter((p) => isUpcoming(p.until));

export const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' }) =>
  new Intl.DateTimeFormat('en-US', { ...opts, timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
