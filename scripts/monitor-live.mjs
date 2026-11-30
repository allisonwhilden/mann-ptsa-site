/**
 * Drift monitor — keeps the shadow site honest without anyone remembering to check.
 *
 * READ-ONLY BY DESIGN: anonymous HTTP GETs only. No sign-in, no cookies, no
 * form submissions, no credentials. It never changes anything on
 * OurSchoolPages or any other site — it only reads public pages.
 *
 *  1. Fetches the live mannptsa.org pages this site's content comes from,
 *     extracts their main text, and diffs it against monitor/snapshots/.
 *  2. Checks that every outbound link in src/config/links.ts still resolves.
 *
 * Writes monitor/report.md and refreshes snapshots. Exit 0 always; the
 * workflow decides whether to open an issue (report.md non-empty = drift).
 * Usage: node scripts/monitor-live.mjs
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';

const OSP = 'https://horacemannptsa.ourschoolpages.com';
const UA = 'MannPTSA-shadow-site-monitor (read-only; weekly)';

/** Live page → the shadow-site file(s) that mirror its content. */
const WATCH = [
  ['Home', 'src/pages/index.astro, src/data/school-year.ts (promos)'],
  ['Page/PTSA/BoardMembers', 'src/data/school-year.ts (board)'],
  ['Page/PTSA/Mission', 'src/pages/about.astro'],
  ['Page/Membership/Membership', 'src/pages/join.astro'],
  ['Page/Membership/meetings', 'src/data/school-year.ts (meetings)'],
  ['Page/Membership/Documents', 'src/pages/about.astro, src/config/links.ts'],
  ['Page/Membership/awards', 'src/pages/about.astro'],
  ['Page/Fundraising/coltcorral', 'src/data/school-year.ts (coltCorral)'],
  ['Page/Fundraising/fundraising', 'src/pages/give.astro, src/config/links.ts (matchingEmployers)'],
  ['Page/Fundraising/Events', 'src/data/school-year.ts (yearlyEvents)'],
  ['Page/Volunteers/Volunteer', 'src/pages/volunteer.astro'],
  ['Page/Volunteers/SignUps', 'src/pages/volunteer.astro'],
  ['Page/Activities/Enrichment', 'src/data/school-year.ts (enrichmentSessions)'],
  ['Page/Activities/Band_Orchestra', 'src/pages/programs/enrichment.astro'],
  ['Page/Activities/Math', 'src/pages/programs/math.astro'],
  ['Page/Activities/ScienceFair', 'src/pages/programs/science-fair.astro'],
  ['Page/Activities/Art', 'src/pages/programs/arts.astro'],
  ['Page/StudentLife/yearbook', 'src/pages/programs/school-life.astro'],
  ['Page/StudentLife/spiritwear', 'src/pages/programs/school-life.astro'],
  ['Page/StudentLife/hospitality', 'src/pages/programs/school-life.astro'],
];

const get = async (url) => {
  const res = await fetch(url, { method: 'GET', redirect: 'follow', headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30_000) });
  return { status: res.status, text: await res.text(), finalUrl: res.url };
};

/**
 * OurSchoolPages answers a missing page with HTTP 200 after redirecting to
 * /Home/Error404 (verified 2026-11-30), so status codes alone can't detect a
 * dead link. Treat a landing on an error page — or a bounce to the bare site
 * root from a deeper path — as gone.
 */
const softDead = (requested, finalUrl) => {
  const f = new URL(finalUrl);
  if (/\/error\d*|\/home\/error/i.test(f.pathname)) return `redirects to an error page (${f.pathname})`;
  const r = new URL(requested);
  if (r.pathname.length > 1 && (f.pathname === '/' || /^\/home\/?$/i.test(f.pathname)) && !/^\/home\/?$/i.test(r.pathname))
    return `redirects to the site's home page (${f.origin}${f.pathname})`;
  return null;
};

/** Main content text as "lines" (one per text node), minus menus, footer, and the home-page calendar widget. */
function mainText(html) {
  let t = html
    .replace(/<(script|style|nav|header|noscript)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>|<\/(p|div|li|h[1-6]|tr|td|section)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&(nbsp|amp|quot|bull|ndash|mdash|rsquo|lsquo|rdquo|ldquo|hellip|middot);/g, (_, e) =>
      ({ nbsp: ' ', amp: '&', quot: '"', bull: '•', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', middot: '·' })[e]);
  const lines = t.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  let start = lines.findIndex((l) => /^Account$/.test(l));
  let body = lines.slice(start >= 0 ? start + 1 : 0);
  const cal = body.findIndex((l) => l.includes('See full calendar'));
  if (cal >= 0) body = body.slice(cal + 1); // home: rolling month widget changes daily
  const end = body.findIndex((l) => l.startsWith('Serving the families and staff of'));
  return (end >= 0 ? body.slice(0, end) : body).join('\n');
}

/** Minimal line diff: what was removed / added (order-insensitive, good enough for prose pages). */
function diff(before, after) {
  const a = new Set(before.split('\n')), b = new Set(after.split('\n'));
  return {
    removed: [...a].filter((l) => !b.has(l)),
    added: [...b].filter((l) => !a.has(l)),
  };
}

const slug = (p) => p.replace(/\//g, '_');
mkdirSync('monitor/snapshots', { recursive: true });
const sections = [];

// 1. Content drift
for (const [path, mirroredIn] of WATCH) {
  let page;
  try {
    page = await get(`${OSP}/${path}`);
  } catch (e) {
    sections.push(`### ⚠️ /${path}\nCould not fetch (${e.name}). Will retry next week.`);
    continue;
  }
  const gone = page.status === 200 ? softDead(`${OSP}/${path}`, page.finalUrl) : `returned HTTP ${page.status}`;
  if (gone) {
    sections.push(`### ⚠️ /${path}\nLive page ${gone} — it may have moved or been removed.\nMirrored in: \`${mirroredIn}\``);
    continue;
  }
  const now = mainText(page.text);
  const file = `monitor/snapshots/${slug(path)}.txt`;
  if (existsSync(file)) {
    const { removed, added } = diff(readFileSync(file, 'utf8').trimEnd(), now);
    if (removed.length || added.length) {
      const fmt = (sign, ls) => ls.slice(0, 25).map((l) => `${sign} ${l.slice(0, 300)}`).join('\n') + (ls.length > 25 ? `\n${sign} …and ${ls.length - 25} more` : '');
      sections.push(
        `### 📝 [/${path}](${OSP}/${path})\nUpdate in: \`${mirroredIn}\`\n\`\`\`diff\n${[fmt('-', removed), fmt('+', added)].filter(Boolean).join('\n')}\n\`\`\``,
      );
    }
  }
  writeFileSync(file, now + '\n');
}

// 2. Outbound links still resolve (GET only, redirects followed)
const linkSrc = readFileSync('src/config/links.ts', 'utf8');
const urls = [...new Set([...linkSrc.matchAll(/'(https:\/\/[^']+)'|`\$\{OSP\}([^`]+)`/g)].map((m) => m[1] ?? OSP + m[2]))].filter((u) => !u.includes('calendar.google.com'));
const broken = [];
for (const url of urls) {
  try {
    const { status, finalUrl } = await get(url);
    // Many big sites refuse automated checks (401/403/405/429/503/999). That's
    // "can't tell", not "dead" — only report statuses that mean the link is gone.
    const blocked = [401, 403, 405, 429, 503, 999].includes(status);
    if (status >= 400 && !blocked) broken.push(`- ${url} → HTTP ${status}`);
    else if (status < 400 && softDead(url, finalUrl)) broken.push(`- ${url} → ${softDead(url, finalUrl)}`);
  } catch (e) {
    broken.push(`- ${url} → ${e.name}`);
  }
}
if (broken.length) sections.push(`### 🔗 Outbound links that no longer resolve\nFix in \`src/config/links.ts\`:\n${broken.join('\n')}`);

if (sections.length) {
  writeFileSync(
    'monitor/report.md',
    `The official site changed since the last weekly check. Review and update the shadow site so it stays an exact preview.\n\n${sections.join('\n\n')}\n\n_Snapshots refreshed — this week's changes won't be reported again. Checked ${urls.length} outbound links._\n`,
  );
  console.log(`Drift found in ${sections.length} section(s) → monitor/report.md`);
} else {
  rmSync('monitor/report.md', { force: true });
  console.log(`No drift. ${WATCH.length} pages and ${urls.length} links checked.`);
}
