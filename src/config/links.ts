/**
 * Every external destination the site sends families to — in ONE place.
 *
 * Shadow phase (now): the new site is the front door; the existing
 * OurSchoolPages (OSP) back office still handles accounts, payments, the
 * directory, sign-ups, and the calendar. Links use the OSP alias host
 * (horacemannptsa.ourschoolpages.com), which keeps working even after the
 * mannptsa.org domain is pointed at this site.
 *
 * Moving a function off OSP later (e.g. membership → Givebacks)? Change the
 * URL here; no page needs editing. Checked weekly by .github/workflows/monitor.yml.
 */
const OSP = 'https://horacemannptsa.ourschoolpages.com';

export const links = {
  // Accounts, membership, money
  join: `${OSP}/Packet/signup`,
  donate: `${OSP}/Packet/PTSADonationGuest`,
  signIn: `${OSP}/Account/LogOn`,
  directory: `${OSP}/Directory`,
  contactForm: `${OSP}/ContactUs`,

  // Calendar (the same feed the site renders from — see src/lib/events.ts)
  calendarPage: `${OSP}/Event`,
  calendarIcs: `${OSP}/event/ical/all.ics`,
  calendarWebcal: 'webcal://horacemannptsa.ourschoolpages.com/event/ical/all.ics',
  calendarGoogleAdd:
    'https://calendar.google.com/calendar/r?cid=' +
    encodeURIComponent('webcal://horacemannptsa.ourschoolpages.com/event/ical/all.ics'),
  districtCalendar: 'https://www.lwsd.org/about-us/district-calendar',

  // Volunteering
  volunteerSignups: `${OSP}/Page/Volunteers/SignUps`,
  lwsdVolunteerApp: 'https://apps.raptortech.com/Apply/MTEyMzplbi1VUw==',
  lwsdStudentVolunteerApp:
    'https://resources.finalsite.net/images/v1658510802/lwsdorg/s5idpmn2up6ivstckmxz/StudentVolunteerApplicationfillablepdf.pdf',

  // Programs
  enrichmentRegistration: 'https://www.homeroom.com/sites/mann-elementary-redmond/enrichment',
  musicRegistration: 'https://www.homeroom.com/sites/mann-elementary-redmond/music',
  enrichmentChaperoneApp:
    'https://forms.office.com/Pages/ResponsePage.aspx?id=jcuo9PZrhk-WitHLD4FlvAzTrMdyMd5GqF9oW5gwhCxUNFQyNVRWT0lWVFdYQ1pPVFhZMDZOMjVONyQlQCN0PWcu',
  // Enrichment tuition aid runs through the school counselor (live Enrichment page).
  counselorEmail: 'ldouglas@lwsd.org',
  mathClubSignup: `${OSP}/Packet/MathClub`,
  mathChallenge: 'https://www.mathinaction.org/horace-mann.html',
  mathIsCool: 'https://www.academicsarecool.com/#/home',
  mathKangaroo: 'https://mathkangaroo.org/mks/',
  scienceFairInterest:
    'https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=jcuo9PZrhk-WitHLD4FlvE4cuJWRtm1Lk7gyCTXdGFNUNTQ2S1NBUUhLTjJaRjM4NUVDQjdZWUQ5NS4u',
  birthdayBookClub: `${OSP}/Packet/Birthday%20Book%20Club`,

  // Meetings & documents
  meetingsPage: `${OSP}/Page/Membership/meetings`,
  documentsPage: `${OSP}/Page/Membership/Documents`,
  checkRequestForm: `${OSP}/Doc/School/PTSA%20Check%20Request%20Form.pdf.pdf`,
  grantRequestForm: `${OSP}/Doc/School/PTSA%20Grant%20Reqest%20Form%20-%20Fillable%20Form.pdf`,

  // Giving partners
  fredMeyer: 'https://www.fredmeyer.com/i/community/community-rewards',
  boxTops: 'https://boxtops4education.com/s/get-the-app',
  bellevueRink: 'https://ice-rink-events.phinch.com/p/bellevue/daily-admissions',

  // Social
  facebook: 'https://www.facebook.com/horacemannptsa/',
  instagram: 'https://www.instagram.com/Mann_Ptsa/',
} as const;

/** Employer giving portals (as listed on the live Ways to Donate page). */
export const matchingEmployers: [string, string][] = [
  ['Microsoft', 'https://microsoft.benevity.org/user/login'],
  ['Google', 'https://google.benevity.org/user/login'],
  ['Boeing', 'https://boeing.yourcause.com/'],
  ['T-Mobile', 'https://un-carrier.benevity.org/user/login'],
  ['Starbucks', 'https://starbucks.benevity.org/user/login'],
  ['Expedia', 'https://expediacares.benevity.org/user/login'],
  ['Nordstrom', 'https://nordstromcares.benevity.org/user/login'],
  ['ByteDance', 'https://bytedance.benevity.org/user/login'],
  ['Okta', 'https://okta.benevity.org/user/login'],
];

/** Role inboxes, as published on the live Board page. */
export const emails = {
  president: 'president@mannptsa.org',
  secretary: 'secretary@mannptsa.org',
  treasurer: 'treasurer@mannptsa.org',
  art: 'art@mannptsa.org',
  comm: 'comm@mannptsa.org',
  enrichment: 'enrichment@mannptsa.org',
  advocacy: 'advocacy@mannptsa.org',
  events: 'events@mannptsa.org',
  fundraising: 'fundraising@mannptsa.org',
  volunteers: 'volunteers@mannptsa.org',
  math: 'math@mannptsa.org',
  scienceFair: 'sciencefair@mannptsa.org',
  yearbook: 'yearbook@mannptsa.org',
} as const;
