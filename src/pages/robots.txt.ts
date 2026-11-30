import type { APIRoute } from 'astro';

/** Shadow phase (SHADOW=true): block all crawlers. At launch: allow, minus /design/. */
export const GET: APIRoute = ({ site }) => {
  const base = (import.meta.env.BASE_URL as string).replace(/\/$/, '');
  const body =
    process.env.SHADOW === 'true'
      ? 'User-agent: *\nDisallow: /\n'
      : `User-agent: *\nAllow: /\nDisallow: ${base}/design/\n\nSitemap: ${site?.origin ?? 'https://mannptsa.org'}${base}/sitemap.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
};
