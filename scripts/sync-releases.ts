// 从 GitHub 公开 API 同步版本资料到 src/data/releases.json。
// 失败时保留上一次成功核实的数据与时间；不生成任何推测值。
import fs from 'node:fs';

const FILE = 'src/data/releases.json';
const TTL_HOURS = 12;
const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const force = process.argv.includes('--force');
const stamp = new Date().toISOString().slice(0, 10);
const last = data.syncedAt ? Date.parse(data.syncedAt) : 0;
if (!force && Date.now() - last < TTL_HOURS * 3600e3) {
  console.log(`距上次同步不足 ${TTL_HOURS} 小时，使用缓存（--force 可强制）`);
  process.exit(0);
}

const headers: Record<string, string> = { 'User-Agent': 'release-sync', Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function api(path: string) {
  const res = await fetch(`https://api.github.com/${path}`, { headers, signal: AbortSignal.timeout(20000) });
  if (res.status === 403 || res.status === 429) throw new Error('RATE_LIMIT');
  return res;
}

let ok = 0, failed = 0;
for (const [key, p] of Object.entries<any>(data.projects)) {
  try {
    const repo = await api(`repos/${p.repo}`);
    if (repo.status === 404) { Object.assign(p, { status: 'removed', checkedAt: stamp }); ok++; continue; }
    if (!repo.ok) throw new Error(`HTTP ${repo.status}`);
    const info: any = await repo.json();
    const rel = await api(`repos/${info.full_name}/releases?per_page=15`);
    if (!rel.ok) throw new Error(`HTTP ${rel.status}`);
    const list: any[] = (await rel.json() as any[]).filter((r) => !r.draft && r.published_at);
    list.sort((a, b) => b.published_at.localeCompare(a.published_at));
    const stable = list.filter((r) => !r.prerelease);
    const pre = list.find((r) => r.prerelease && (!stable[0] || r.published_at > stable[1]?.published_at));
    const short = (r: any) => (r ? { tag: String(r.tag_name), date: String(r.published_at).slice(0, 10) } : null);
    Object.assign(p, {
      repo: info.full_name,
      status: info.archived ? 'archived' : 'active',
      checkedAt: stamp,
      pushedAt: String(info.pushed_at).slice(0, 10),
      license: info.license?.spdx_id ?? '',
      stable: short(stable[0]) ?? p.stable ?? null,
      prerelease: short(pre),
      recent: stable.length ? stable.slice(0, 5).map((r) => [r.tag_name, r.published_at.slice(0, 10)]) : p.recent,
    });
    ok++;
  } catch (e) {
    failed++;
    console.warn(`${key}: ${(e as Error).message}，保留 ${p.checkedAt} 的缓存`);
    if ((e as Error).message === 'RATE_LIMIT') break;
  }
}
if (ok) { data.syncedAt = new Date().toISOString(); if (!failed) data.checkedAt = stamp; }
fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
console.log(`同步完成：成功 ${ok}，失败 ${failed}`);
