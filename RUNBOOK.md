# RUNBOOK — how to run this website

For current and future webmasters. No installs needed for most tasks — the GitHub web editor
covers the everyday ones.

## Where we are: the shadow phase

This site runs **alongside** the official mannptsa.org (OurSchoolPages) as a fully working,
unlisted preview of the new site:

- **Unlisted, not private.** Every page is `noindex` (search engines won't list it), but anyone
  with the link can view it — fine for showing the board, not for anything secret.
- **The new front door, the old back office.** Join, Donate, Directory, sign-ups, the contact
  form, and the calendar all go to the real OurSchoolPages flows families use today. Everything
  a visitor can click actually works.
- **Read-only toward OurSchoolPages — always.** Nothing in this repo signs in to, posts to, or
  changes OurSchoolPages. The site only links to it; the monitor and calendar feed only read
  public pages with anonymous GETs. Keep it that way.

## The two files that hold everything that changes

| What changed | Edit this |
|---|---|
| Board, meeting dates, yearly events, enrichment sessions, Colt Corral amounts, time-limited promos | `src/data/school-year.ts` |
| Any link families are sent to (join, donate, Homeroom, forms, employer portals…) | `src/config/links.ts` |
| Events | Nothing — they come from the calendar automatically (4× a day) |

Dated things (meetings, promos, enrichment status) show and hide themselves based on today's
date, so the site doesn't go stale between edits.

## When the "Official site changed" issue appears

Every Monday a workflow reads the official site and, if anything changed, opens (or comments on)
an issue labeled `shadow-drift` with a line-by-line diff and the file to update. Update that
file, commit, and close the issue. Each change is reported once.

## Change text on a page (no installs, ~2 minutes)

1. Go to the repo on github.com → `src/pages/` → the page (e.g. `about.astro`)
2. Click the ✏️ pencil (top right of the file view)
3. Edit the text between the HTML tags — don't touch lines that start with `import` or sit between the `---` fences unless you know why
4. Click **Commit changes** → "Commit directly to `main`"
5. Done. The site rebuilds and publishes itself in ~1 minute (Actions tab shows progress)

## Guardrails (why a deploy might refuse)

Every deploy runs `scripts/check-dist.mjs`. It **blocks the deploy** if a family-facing page
contains a placeholder (`[VERIFY`, `TODO`, `BUILD NOTE`), a dead `#` button, or an internal
link / anchor / old-URL redirect that leads nowhere. The error lists the page and the link —
fix it and commit again. The site never ships half-finished.

## Something broke

- **Site won't build:** Actions tab → click the red ✗ → read the error. Usually a typo in a
  recently edited file; GitHub's "Revert" button on the bad commit fixes it instantly.
- **Site is fine but stale:** Actions tab → "Deploy to GitHub Pages" → "Run workflow".
- **Deploy failed with "deployment_queued... Timeout":** GitHub Pages had a backend hiccup —
  open the failed run and click "Re-run failed jobs". No code change needed.
- **Design questions:** every approved component is at `/design/system` on the live site.
  If a new page needs something that isn't there, add it to the system page first.

## Launch checklist (when the board says go)

1. Get control of the mannptsa.org domain's DNS (see PLAN.md — may currently sit with OurSchoolPages)
2. In `.github/workflows/deploy.yml`, delete the `SHADOW`, `ASTRO_SITE`, and `ASTRO_BASE` lines
3. Repo Settings → Pages → Custom domain: `mannptsa.org`; point DNS at GitHub Pages; enforce HTTPS
4. Links keep working: they use `horacemannptsa.ourschoolpages.com`, which doesn't change when
   the domain moves — **as long as the OurSchoolPages subscription stays active.** Don't cancel
   it until every link in `src/config/links.ts` (and the calendar feed) points somewhere else.
5. Old bookmarks keep working: the 50 old-URL redirects are built in and checked on every deploy
6. Moving a function off OurSchoolPages later (e.g. membership → Givebacks) = change one URL in `src/config/links.ts`

## Rules that keep us out of trouble

1. **This repo is public. Never commit names/emails/phones of families, member lists, or
   anything from the directory — git history is forever.** (Board names and role inboxes are
   fine: they're already public on the official site.)
2. **Never write to OurSchoolPages from this repo** — no sign-ins, form posts, or stored credentials.
3. Meeting minutes get redacted (no family names beyond board roles) before publishing.
4. Only publish what the PTSA has actually said. If a fact isn't on the official site or
   confirmed by the board, it doesn't go on this one.
5. One sticker cluster per site, one tape accent per view, one red band per page — the design
   stays special by staying scarce (see `/design/system`).

## Accounts & handoff

Credential inventory, owners, and the officer-transition checklist live in the PTSA password
vault — see PLAN.md §8. Minimum two owners per account, always role emails, never personal.

## Local development (optional, for bigger changes)

```bash
nvm use                          # or: install Node 22
npm ci
npm run dev                      # local preview at localhost:4321
npm run build && node scripts/check-dist.mjs   # must pass before merging
node scripts/monitor-live.mjs    # run the drift check by hand (read-only)
```
