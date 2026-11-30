// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Staging (github.io project page) serves under /mann-ptsa-site/, so the
// deploy workflow sets ASTRO_SITE/ASTRO_BASE. Once mannptsa.org is attached,
// remove those env vars from the workflow and the defaults below take over.
const base = (process.env.ASTRO_BASE ?? '/').replace(/\/$/, '');

/** Prefix redirect destinations with the deploy base (staging serves under /mann-ptsa-site). */
const withBase = (map) => Object.fromEntries(Object.entries(map).map(([from, to]) => [from, `${base}${to}`]));

export default defineConfig({
  site: process.env.ASTRO_SITE ?? 'https://mannptsa.org',
  base: base || '/',
  vite: {
    plugins: [tailwindcss()],
  },
  // Old OurSchoolPages URLs (from the July 2026 crawl — see archive/) → new homes.
  // Every destination is verified by scripts/check-dist.mjs on each build.
  redirects: withBase({
    '/Home': '/',
    '/Page/PTSA/Mission': '/about/',
    '/Page/PTSA/BoardMembers': '/about/',
    '/Page/PTSA/IncomingBoardMembers': '/about/',
    '/Page/PTSA/BoardChairs': '/about/',
    '/Page/PTSA/advocacy': '/about/',
    '/Page/PTSA/Resources': '/about/',
    '/ContactUs': '/about/',
    '/Directory': '/directory/',
    '/Packet/Join': '/join/',
    '/Page/Membership/Membership': '/join/',
    '/Page/Membership/meetings': '/about/',
    '/Page/Membership/Documents': '/about/',
    '/Page/Membership/awards': '/about/',
    '/Page/Membership/CommunitySponsorships': '/give/',
    '/Packet/PTSADonationGuest': '/give/',
    '/Page/Fundraising/coltcorral': '/give/',
    '/Page/Fundraising/fundraising': '/give/',
    '/Page/Fundraising/fredmeyercommunityrewards': '/give/',
    '/Page/Volunteers/Volunteer': '/volunteer/',
    '/Page/Volunteers/SignUps': '/volunteer/',
    '/Packet/signup': '/join/',
    '/Event': '/events/',
    '/Event/ViewElsewhere': '/events/',
    '/Page/Fundraising/Events': '/events/',
    '/Page/Fundraising/familyfunnight': '/events/',
    '/Page/Fundraising/artnight': '/events/',
    '/Page/Fundraising/dancenight': '/events/',
    '/Page/Fundraising/bookfair': '/events/',
    '/Page/Fundraising/movienight': '/events/',
    '/Page/Fundraising/bikederby': '/events/',
    '/Packet/ScienceFair': '/programs/science-fair/',
    '/Packet/MathClub': '/programs/math/',
    '/Page/Activities/Enrichment': '/programs/enrichment/',
    '/Page/Activities/Band_Orchestra': '/programs/enrichment/',
    '/Page/Activities/Math': '/programs/math/',
    '/Page/Activities/ScienceFair': '/programs/science-fair/',
    '/Page/Activities/Art': '/programs/arts/',
    '/Page/Activities/Reflections': '/programs/arts/',
    '/Page/Activities/artdocents': '/programs/arts/',
    '/Page/Activities/classroomleads': '/volunteer/',
    '/Page/Activities/spellingbee': '/programs/math/',
    '/Page/Activities/EnrichmentRooms': '/programs/enrichment/',
    '/Page/Activities/mathk3enrichment': '/programs/math/',
    '/Page/StudentLife/yearbook': '/programs/school-life/',
    '/Page/StudentLife/music': '/programs/enrichment/',
    '/Page/StudentLife/spiritwear': '/programs/school-life/',
    '/Page/StudentLife/hospitality': '/programs/school-life/',
    '/Page/StudentLife/stafffavorites': '/programs/school-life/',
    '/Page/StudentLife/lostandfound': '/programs/school-life/',
  }),
});
