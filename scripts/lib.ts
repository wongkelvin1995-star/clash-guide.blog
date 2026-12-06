import fs from 'node:fs';
import path from 'node:path';

export const DIST = 'dist';
export const ORIGIN = 'https://clash-guide.blog';

export function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));
}

const decode = (s: string) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const strip = (s: string) => decode(s.replace(/<[^>]+>/g, '')).trim();

export interface Page { url: string; file: string; html: string; title: string; description: string; canonical: string; noindex: boolean; h1: string[]; ids: Set<string>; links: string[] }

export function pages(): Page[] {
  return walk(DIST)
    .filter((f) => f.endsWith('.html') && !f.includes('pagefind'))
    .map((file) => {
      const html = fs.readFileSync(file, 'utf8');
      const body = html.replace(/<script[\s\S]*?<\/script>/g, '');
      let url = '/' + path.relative(DIST, file).split(path.sep).join('/');
      url = url.replace(/index\.html$/, '');
      return {
        url, file, html,
        title: decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''),
        description: decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? ''),
        canonical: html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? '',
        noindex: /<meta name="robots" content="noindex/.test(html),
        h1: [...body.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => strip(m[1])),
        ids: new Set([...body.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1]))),
        links: [...body.matchAll(/<(?:a|link|img)\b[^>]*?\s(?:href|src)="([^"]*)"/g)].map((m) => decode(m[1])),
      };
    });
}
