/**
 * Post-build guardrails — runs in CI before every deploy; a failure blocks it.
 *
 *  1. No prototype markers in family-facing pages ([VERIFY], BUILD NOTE, TODO)
 *  2. No dead buttons (href="#" or href="#[...")
 *  3. Every internal link — including #anchors and old-URL redirect targets —
 *     resolves to a page that was actually built
 *
 * Skips dist/design/ (the internal design lab: stylescapes + style guide).
 * Usage: npm run build && node scripts/check-dist.mjs
 */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const pages = walk(DIST).filter((f) => f.endsWith('.html') && !relative(DIST, f).startsWith('design'));

// Infer the deploy base path (e.g. /mann-ptsa-site) from the built CSS link.
const home = readFileSync(join(DIST, 'index.html'), 'utf8');
const base = (home.match(/href="([^"]*?)\/_astro\//) ?? [, ''])[1];

const problems = [];
const idsCache = new Map();
const idsOf = (file) => {
  if (!idsCache.has(file)) {
    const html = readFileSync(file, 'utf8');
    idsCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idsCache.get(file);
};

/** Map a site path like /mann-ptsa-site/about/ to its built file, or null. */
const resolve = (path) => {
  if (base && !path.startsWith(base + '/') && path !== base) return null;
  let p = path.slice(base.length) || '/';
  const candidates = p.endsWith('/') ? [join(DIST, p, 'index.html')] : [join(DIST, p), join(DIST, p, 'index.html'), join(DIST, p + '.html')];
  return candidates.find((c) => existsSync(c) && statSync(c).isFile()) ?? null;
};

for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const where = '/' + relative(DIST, file);
  // Visible text only (tags, attributes, and URLs stripped) so a link like
  // "mastodon.social" or a form id can't trip the TODO check.
  const text = html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  const markers = [
    ['[VERIFY', (t) => t.includes('[VERIFY')],
    ['BUILD NOTE', (t) => t.includes('BUILD NOTE')],
    ['TODO', (t) => /\bTODO\b/.test(t)],
    ['lorem ipsum', (t) => /lorem ipsum/i.test(t)],
  ];
  for (const [name, found] of markers) {
    if (found(text)) problems.push(`${where}: contains "${name}"`);
  }
  // Placeholder links hidden in attributes, e.g. href="#[VERIFY-url]"
  if (/href="[^"]*\[VERIFY/.test(html)) problems.push(`${where}: placeholder link (href contains [VERIFY)`);
  for (const m of html.matchAll(/href="(#[^"]*)"/g)) {
    if (m[1] === '#' || m[1].startsWith('#[')) { problems.push(`${where}: dead link href="${m[1]}"`); continue; }
    if (m[1] !== '#main' && !idsOf(file).has(m[1].slice(1))) problems.push(`${where}: anchor ${m[1]} has no matching id`);
  }

  // Internal links + redirect-stub targets
  const targets = [
    ...[...html.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/http-equiv="refresh" content="\d+;url=([^"]+)"/g)].map((m) => m[1]),
  ];
  for (const raw of targets) {
    if (raw.startsWith('//')) continue; // protocol-relative external
    const [pathAndQuery, hash] = raw.split('#');
    const path = pathAndQuery.split('?')[0];
    if (path.includes('/_astro/') || /\.(css|js|svg|png|jpg|ico|xml|txt|woff2?)$/.test(path)) {
      if (!resolve(path)) problems.push(`${where}: missing asset ${raw}`);
      continue;
    }
    const target = resolve(path);
    if (!target) { problems.push(`${where}: broken internal link ${raw}`); continue; }
    if (hash && !idsOf(target).has(hash)) problems.push(`${where}: ${raw} — no element with id="${hash}" on target`);
  }
}

if (problems.length) {
  console.error(`✗ Guardrails failed (${problems.length}):\n` + [...new Set(problems)].map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log(`✓ Guardrails passed: ${pages.length} pages, no prototype markers, all internal links resolve.`);
