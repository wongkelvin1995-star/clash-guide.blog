// 检查构建产物中的站内链接、锚点、资源与外链安全属性。--external 时额外请求外链。
import fs from 'node:fs';
import path from 'node:path';
import { pages, DIST, ORIGIN } from './lib';

const all = pages();
const byUrl = new Map(all.map((p) => [p.url, p]));
const errors: string[] = [];
const external = new Set<string>();
let checked = 0;

for (const p of all) {
  for (const raw of p.links) {
    if (!raw) { errors.push(`${p.url} 存在空链接`); continue; }
    if (/^(mailto:|data:)/.test(raw)) continue;
    if (raw === '#' || raw.startsWith('javascript:')) { errors.push(`${p.url} 存在无功能链接 ${raw}`); continue; }
    if (/^https?:/.test(raw) && !raw.startsWith(ORIGIN)) { external.add(raw); continue; }
    checked++;
    const u = new URL(raw, ORIGIN + p.url);
    const pathname = decodeURIComponent(u.pathname);
    const target = byUrl.get(pathname);
    if (target) {
      if (u.hash && !target.ids.has(decodeURIComponent(u.hash.slice(1)))) errors.push(`${p.url} 锚点不存在 ${raw}`);
    } else if (!fs.existsSync(path.join(DIST, pathname)) || pathname.endsWith('/')) errors.push(`${p.url} 死链 ${raw}`);
  }
  for (const m of p.html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) if (!/rel="[^"]*noopener/.test(m[0])) errors.push(`${p.url} 外链缺少 noopener`);
  for (const m of p.html.matchAll(/<a\b[^>]*href="[^"]*#\/\?code=[^"]*"[^>]*>/g)) if (!/rel="[^"]*sponsored/.test(m[0])) errors.push(`${p.url} 推广链接缺少 sponsored`);
}

console.log(`页面 ${all.length}，站内链接/资源检查 ${checked} 次，不同外链 ${external.size} 个，错误 ${errors.length}`);
[...new Set(errors)].slice(0, 80).forEach((e) => console.error(e));

if (process.argv.includes('--external')) {
  for (const url of external) {
    try {
      const r = await fetch(url, { method: 'GET', redirect: 'follow', headers: { 'User-Agent': 'link-check' }, signal: AbortSignal.timeout(15000) });
      console.log(r.status, url);
    } catch (e) { console.log('FAIL', url, (e as Error).name); }
  }
}
if (errors.length) process.exit(1);
