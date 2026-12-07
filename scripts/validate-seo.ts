// SEO、内容数量与工具逻辑检查，输出 docs/seo-audit-report.md
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { pages, walk, ORIGIN } from './lib';
import { cost } from '../src/lib/cost';
import { checkYaml } from '../src/lib/yaml-check';
import { getAirports, entryPlan } from '../src/lib/airports';
import { latencyOf } from '../src/lib/observatory';

const all = pages();
const indexable = all.filter((p) => !p.noindex);
const errors: string[] = [];
const warnings: string[] = [];
const dup = (key: 'title' | 'description' | 'canonical', label: string) => {
  const m = new Map<string, string[]>();
  indexable.forEach((p) => m.set(p[key], [...(m.get(p[key]) ?? []), p.url]));
  for (const [k, v] of m) if (v.length > 1) errors.push(`重复 ${label}：${v.join(', ')}（${k.slice(0, 40)}）`);
};
dup('title', 'Title'); dup('description', 'Description'); dup('canonical', 'Canonical');

for (const p of all) {
  if (p.h1.length !== 1) errors.push(`${p.url} H1 数量 ${p.h1.length}`);
  if (!p.title) errors.push(`${p.url} 缺 Title`);
  if (!p.description) errors.push(`${p.url} 缺 Description`);
  if (!/<html lang="zh-CN"/.test(p.html)) errors.push(`${p.url} 缺 zh-CN`);
  if (!p.noindex && p.canonical !== ORIGIN + p.url) errors.push(`${p.url} Canonical 异常 ${p.canonical}`);
  if (!/og:title/.test(p.html) || !/twitter:card/.test(p.html)) errors.push(`${p.url} 缺 OG/Twitter`);
  for (const m of p.html.matchAll(/<img\b[^>]*>/g)) if (!/\salt(=|\s|>)/.test(m[0])) errors.push(`${p.url} 图片缺 alt`);
  for (const m of p.html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    try { const j = JSON.parse(m[1]); assert.ok(Array.isArray(j['@graph'])); if (/AggregateRating|"Review"/.test(m[1])) errors.push(`${p.url} 含评分/评论结构化数据`); }
    catch { errors.push(`${p.url} JSON-LD 无法解析`); }
  }
  if (!p.noindex && (p.description.length < 40 || p.description.length > 170)) warnings.push(`${p.url} Description 长度 ${p.description.length}`);
  if (/>\s*undefined\s*<|\[object Object\]|NaN GB|¥NaN|¥undefined/.test(p.html)) errors.push(`${p.url} 渲染出现 undefined/NaN`);
}

const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(ORIGIN, ''));
const set = new Set(locs);
if (set.size !== locs.length) errors.push('Sitemap 有重复 URL');
for (const u of locs) { const p = all.find((x) => x.url === u); if (!p) errors.push(`Sitemap 指向不存在页面 ${u}`); else if (p.noindex) errors.push(`Sitemap 含 noindex 页面 ${u}`); }
for (const p of indexable) if (!set.has(p.url)) errors.push(`可索引页面未进 Sitemap：${p.url}`);
if (!fs.readFileSync('dist/robots.txt', 'utf8').includes(`${ORIGIN}/sitemap.xml`)) errors.push('robots.txt Sitemap 地址不一致');
if (!fs.existsSync('dist/pagefind/pagefind.js')) errors.push('缺少 Pagefind 索引');

// 内部链接：每个可索引页面至少被一个其他页面链接
for (const p of indexable) if (p.url !== '/' && !all.some((o) => o.url !== p.url && o.links.some((l) => l.split('#')[0] === p.url))) errors.push(`孤立页面 ${p.url}`);

// 敏感信息
for (const f of walk('dist').filter((f) => /\.(html|js|json|xml|txt)$/.test(f) && !f.includes('pagefind'))) {
  const t = fs.readFileSync(f, 'utf8');
  if (/\/api\/v1\/client\/subscribe|[?&]token=[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|BEGIN (RSA )?PRIVATE KEY/.test(t)) errors.push(`疑似敏感信息：${f}`);
}

// 数据一致性：详情页展示的入口价与解析结果一致，推广链接来自 MD
for (const a of getAirports().filter((a) => a.category)) {
  const p = all.find((x) => x.url === `/airports/${a.slug}/`);
  if (!p) { errors.push(`缺少机场详情页 ${a.name}`); continue; }
  if (!p.links.includes(a.registrationUrl)) errors.push(`${a.name} 官网按钮链接与 MD 不一致`);
  const e = entryPlan(a);
  if (!p.description.includes(`¥${e.price}`) || !p.description.includes(e.plan.trafficLabel)) errors.push(`${a.name} 描述价格与套餐不一致`);
}

// SEO 保护：已有页面的 Title / H1 / Canonical / URL 不得变化（有意修改时用 --update-baseline 更新基线）
{
  const BASE = 'scripts/seo-baseline.json';
  const now: Record<string, { title: string; h1: string[]; canonical: string; noindex: boolean }> = Object.fromEntries(all.map((p) => [p.url, { title: p.title, h1: p.h1, canonical: p.canonical, noindex: p.noindex }]));
  if (process.argv.includes('--update-baseline') || !fs.existsSync(BASE)) { fs.writeFileSync(BASE, JSON.stringify(now, null, 1)); console.log('SEO 基线已更新'); }
  else {
    const base = JSON.parse(fs.readFileSync(BASE, 'utf8')) as typeof now;
    for (const [url, b] of Object.entries(base)) {
      const n = now[url];
      if (!n) { errors.push(`基线页面已消失：${url}`); continue; }
      if (n.title !== b.title) errors.push(`${url} Title 被改动`);
      if (JSON.stringify(n.h1) !== JSON.stringify(b.h1)) errors.push(`${url} H1 被改动`);
      if (n.canonical !== b.canonical) errors.push(`${url} Canonical 被改动`);
      if (n.noindex !== b.noindex) errors.push(`${url} 索引属性被改动`);
    }
    for (const url of Object.keys(base)) if (!base[url].noindex && !set.has(url)) errors.push(`基线页面不在 Sitemap：${url}`);
  }
}

// 核实状态一致性：每个页面上同一品牌的同一标签必须与统一数据源一致，详情页表格与标签一致，且是可读取的 HTML 文本
{
  const vf = JSON.parse(fs.readFileSync('src/data/verification.json', 'utf8'));
  const KIND_ITEM: Record<string, string> = { official: 'officialWebsite', price: 'pricing', operation: 'operation', speed: 'speedtest', data: 'brandData' };
  const labelOf: Record<string, string> = { officialWebsite: '官方网站', pricing: '套餐价格', operation: '品牌运营状态', speedtest: '节点测速资料', brandData: '品牌资料' };
  let groups = 0;
  for (const p of all) {
    for (const m of p.html.matchAll(/data-verify-slug="([^"]+)" data-verify="([^"]+)"/g)) {
      groups++;
      const b = vf.brands[m[1]];
      if (!b) { errors.push(`${p.url} 引用了不存在的品牌核实数据 ${m[1]}`); continue; }
      for (const pair of m[2].split(';')) {
        const [k, s] = pair.split(':');
        if (b.items[KIND_ITEM[k]].state !== s) errors.push(`${p.url} ${m[1]} ${k} 显示 ${s}，数据源为 ${b.items[KIND_ITEM[k]].state}`);
      }
    }
  }
  const cls = { verified: 'ok', recorded: 'rec', outdated: 'stale', pending: 'todo' } as const;
  for (const a of getAirports().filter((x) => x.category)) {
    const p = all.find((x) => x.url === `/airports/${a.slug}/`)!;
    if (!p.html.includes('资料核实状态')) errors.push(`${a.name} 详情页缺少核实表`);
    for (const [item, label] of Object.entries(labelOf)) {
      const row = p.html.match(new RegExp(`<th scope="row">${label}</th><td><span class="v (ok|rec|stale|todo)"`));
      if (!row || row[1] !== cls[vf.brands[a.slug].items[item].state as keyof typeof cls]) errors.push(`${a.name} 核实表「${label}」与数据源不一致`);
    }
    for (const home of ['/airports/', '/compare/airports/']) {
      const page = all.find((x) => x.url === home)!;
      if (!page.html.includes(`data-verify-slug="${a.slug}"`)) errors.push(`${home} 缺少 ${a.name} 的核实标签`);
    }
    if (!p.html.includes('不代表对未来价格、网络稳定性或服务质量作出永久保证')) errors.push(`${a.name} 详情页缺少核实说明`);
  }
  console.log(`核实标签组 ${groups} 个，已与统一数据源比对`);
}

// 可视化数据必须与 MD 原文一致：地区节点合计、响应数与实测记录对得上，页面不能出现未插值的模板文本
{
  let charts = 0, regions = 0;
  for (const a of getAirports().filter((x) => x.category)) {
    const rec = latencyOf(a);
    if (!rec) continue;
    charts++;
    regions += rec.rows.length;
    const block = a.speedtests.find((s) => /宽带节点实测图/.test(s.title))!;
    const line = block.lines.find((l) => l.startsWith('节点：'))!;
    const total = Number(line.match(/^节点：[^\d]*(\d+)\s*个/)![1]);
    const sum = rec.rows.reduce((s, r) => s + r.total, 0);
    if (sum !== total) errors.push(`${a.name} 延迟图地区节点合计 ${sum} 与记录 ${total} 不一致`);
    const responded = line.match(/响应 (\d+) 个/)?.[1];
    if (responded && rec.rows.reduce((s, r) => s + r.responded, 0) !== Number(responded)) errors.push(`${a.name} 延迟图响应数与记录不一致`);
    const page = all.find((p) => p.url === `/airports/${a.slug}/`)!;
    for (const r of rec.rows) if (r.avg !== null && !page.html.includes(`${r.avg} ms`)) errors.push(`${a.name} 页面缺少 ${r.region} 延迟文本`);
  }
  for (const p of all) if (/\{a\.[a-zA-Z]+\}|\$\{[a-zA-Z.]+\}/.test(p.html.replace(/<script[\s\S]*?<\/script>|<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>/g, ''))) errors.push(`${p.url} 出现未插值的模板文本`);
  console.log(`延迟图 ${charts} 个、地区行 ${regions} 条，已与 MD 对照`);
}

// 工具逻辑单元测试
const tests: [string, () => void][] = [
  ['成本：月付', () => assert.equal(cost(20, 'month', 100)!.perGB, 0.2)],
  ['成本：年付', () => { const r = cost(240, 'year', 150)!; assert.equal(r.monthly, 20); assert.equal(r.yearly, 240); }],
  ['成本：一次性', () => { const r = cost(100, 'once', 200, 10)!; assert.equal(r.perGB, 0.5); assert.equal(r.monthly, 10); assert.equal(r.yearly, null); }],
  ['成本：非法输入', () => assert.equal(cost(0, 'month', 10), null)],
  ['YAML：合法', () => assert.equal(checkYaml('proxies:\n  - {name: a, type: ss, server: example.com, port: 1}\nrules:\n  - MATCH,DIRECT\n').ok, true)],
  ['YAML：语法错误', () => assert.equal(checkYaml('a: [1,\n').ok, false)],
  ['YAML：Tab', () => assert.equal(checkYaml('a:\n\tb: 1').ok, false)],
  ['YAML：未定义引用', () => assert.equal(checkYaml('proxies: []\nproxy-groups:\n  - {name: g, type: select, proxies: [x]}\n').ok, false)],
];
let passed = 0;
for (const [n, t] of tests) { try { t(); passed++; } catch (e) { errors.push(`工具测试失败 ${n}：${(e as Error).message}`); } }

const types = (re: RegExp) => indexable.filter((p) => re.test(p.url)).length;
const report = `# SEO 审计报告

由 \`npm run validate:seo\` 对构建产物自动检查生成（${new Date().toISOString().slice(0, 10)}）。

| 项目 | 结果 |
|---|---|
| HTML 页面总数（含 404、搜索） | ${all.length} |
| 可索引页面 | ${indexable.length} |
| Sitemap URL | ${locs.length} |
| 机场详情页 | ${getAirports().filter((a) => a.category).length} |
| 客户端档案页 | ${types(/^\/clients\/.+/)} |
| 工具页 | ${types(/^\/tools\/.+/)} |
| 工具逻辑测试 | ${passed}/${tests.length} 通过 |
| 错误 | ${errors.length} |
| 提醒 | ${warnings.length} |

检查项：Title / Description / Canonical 唯一性、单一 H1、zh-CN、Open Graph、Twitter Card、图片 alt、JSON-LD 可解析且无虚构评分、Sitemap 与可索引页一致、robots.txt、搜索索引、孤立页面、敏感信息特征、机场链接与价格一致性。

未覆盖：线上 HTTP 状态码、301 跳转、Bing 抓取与收录（需部署后验证）；Lighthouse / Core Web Vitals 未测量。

## 错误
${errors.map((e) => `- ${e}`).join('\n') || '无'}

## 提醒
${warnings.map((e) => `- ${e}`).join('\n') || '无'}
`;
fs.writeFileSync('docs/seo-audit-report.md', report);
console.log(`pages=${all.length} indexable=${indexable.length} sitemap=${locs.length} tests=${passed}/${tests.length} errors=${errors.length} warnings=${warnings.length}`);
errors.slice(0, 60).forEach((e) => console.error(e));
warnings.slice(0, 20).forEach((e) => console.log('warn ' + e));
if (errors.length) process.exit(1);
