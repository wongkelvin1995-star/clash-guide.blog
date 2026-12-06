import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../data/site';
import { clients, releaseOf } from '../data/clients';
import { rankedAirports } from '../lib/airports';

export const GET: APIRoute = async () => {
  const articles = await getCollection('articles');
  const airports = rankedAirports();
  const airportDate = airports.map((a) => a.updatedAt).sort().at(-1)!;
  const fixed = ['/', '/download/', '/download/windows/', '/download/macos/', '/download/android/', '/download/linux/', '/clients/', '/airports/', '/airports/category-a/', '/airports/category-b/', '/airports/cfw-compatible/', '/compare/airports/', '/compare/clients/', '/subscription/', '/tutorials/', '/wiki/', '/security/', '/releases/', '/tools/', '/tools/client-picker/', '/tools/cost-calculator/', '/tools/airport-match/', '/tools/subscription-lookup/', '/tools/yaml-check/', '/tools/sha256/', '/lab/', '/faq/', '/about/', '/about/editorial/', '/about/standards/', '/about/disclosure/', '/about/privacy/', '/about/contact/'];
  const urls: [string, string][] = [
    ...fixed.map((u) => [u, SITE.updated] as [string, string]),
    ...clients.map((c) => [`/clients/${c.slug}/`, releaseOf(c.slug).checkedAt] as [string, string]),
    ...airports.map((a) => [`/airports/${a.slug}/`, a.updatedAt || airportDate] as [string, string]),
    ...articles.map((a) => [`/${a.data.section}/${a.id}/`, a.data.updated.toISOString().slice(0, 10)] as [string, string]),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `  <url><loc>${SITE.url}${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
