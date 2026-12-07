// 品牌资料核实：检测官网入口（不含推广参数的根地址）→ 按规则计算 14 项核实状态 → 写入 src/data/verification.json
//   npm run verify:airports               重新检测入口并更新核实日期
//   npm run verify:airports -- --recompute  复用已有检测记录，只按最新 MD / 站长确认重算（核实日期不变）
import fs from 'node:fs';
import { getAirports } from '../src/lib/airports';
import { derive, overall, sourcesUsed, ITEM_KEYS, ITEM_LABEL, type Probe, type Override, type State } from '../src/lib/verification-rules';

const FILE = 'src/data/verification.json';
const recompute = process.argv.includes('--recompute');
const prev = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : { checkedAt: '', probes: {} };
const confirmations = JSON.parse(fs.readFileSync('src/data/verification-overrides.json', 'utf8'));
const overrides: Override[] = confirmations.overrides;
const today = new Date().toLocaleDateString('sv-SE'); // 本机日期 YYYY-MM-DD

async function probeOne(url: string) {
  const headers = { 'User-Agent': 'Mozilla/5.0 (compatible; site-check)' };
  const first = await fetch(url, { redirect: 'manual', headers, signal: AbortSignal.timeout(25000) });
  const loc = first.headers.get('location');
  const final = await fetch(url, { redirect: 'follow', headers, signal: AbortSignal.timeout(25000) });
  const html = await final.text();
  return {
    status: final.status,
    redirectHost: loc ? new URL(loc, url).host : '',
    finalHost: new URL(final.url).host,
    title: (html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? '').replace(/\s+/g, ' ').trim(),
  };
}

const airports = getAirports().filter((a) => a.category);
let checkedAt: string = prev.checkedAt || today;
const probes: Record<string, Probe> = recompute ? prev.probes : {};
if (!recompute) {
  checkedAt = today;
  for (const a of airports) {
    const entryUrl = new URL(a.registrationUrl).origin + '/';
    const p: Probe = { checkedAt, entryUrl, status: null, redirectHost: '', finalHost: '', title: '' };
    try { Object.assign(p, await probeOne(entryUrl)); } catch (e: any) { p.title = `检测失败：${e.cause?.code ?? e.name}`; }
    if (a.officialUrl) {
      try { const o = await probeOne(a.officialUrl); p.official = { url: a.officialUrl, status: o.status, title: o.title }; } catch { p.official = { url: a.officialUrl, status: null, title: '' }; }
    }
    probes[a.slug] = p;
    console.log(a.slug.padEnd(14), p.status, p.redirectHost || '-', '|', p.title.slice(0, 30));
  }
}

const brands: Record<string, unknown> = {};
const rows: { a: (typeof airports)[number]; items: ReturnType<typeof derive>; st: State }[] = [];
for (const a of airports) {
  const items = derive(a, probes[a.slug], checkedAt, overrides, confirmations.ownerConfirmation);
  const st = overall(items);
  rows.push({ a, items, st });
  brands[a.slug] = { verificationStatus: st, verifiedAt: checkedAt, verificationSource: sourcesUsed(items), items };
}
fs.writeFileSync(FILE, JSON.stringify({ checkedAt, probes, brands }, null, 2) + '\n');

// 报告
const mark = { verified: '已核实', recorded: '已记录', outdated: '待更新', pending: '待核实' } as const;
const count = (k: (typeof ITEM_KEYS)[number], s: State) => rows.filter((r) => r.items[k].state === s).length;
const md = `# 品牌资料核实报告

核实日期：**${checkedAt}**（由 \`npm run verify:airports\` 生成；页面刷新不会改变这个日期）。
覆盖：${rows.length} 家品牌 × ${ITEM_KEYS.length} 项。

## 核实口径

- **已核实**：经站长确认，或有对应来源（站长资料、站长实测、本站入口检测）。来源与日期写在每一项里。
- **已记录**：品牌方等外部来源的测速数据，非站长实测。
${confirmations.ownerConfirmation ? `- 本次包含站长整体确认：${confirmations.ownerConfirmation.date}「${confirmations.ownerConfirmation.statement}」。本站没有对这些确认项另做独立验证。` : ""}
- **待更新**（橙色）：有资料但已过期、部分一致、或资料之间有出入。
- **待核实**（灰色）：没有足够证据，不做推断。
- 「价格已核实」指价格与站长提供的资料逐项一致且内部合理，**不是**本站在各机场结算页逐项下单验证。
- 官网入口检测访问的是不含推广参数的站点根地址，不会产生推广点击。

## 各项统计

| 项目 | 已核实 | 已记录 | 待更新 | 待核实 |
|---|---:|---:|---:|---:|
${ITEM_KEYS.map((k) => `| ${ITEM_LABEL[k]} | ${count(k, 'verified')} | ${count(k, 'recorded')} | ${count(k, 'outdated')} | ${count(k, 'pending')} |`).join('\n')}

## 品牌总览

| 机场 | 总体 | 官网 | 价格 | 运营 | 节点 | 协议 | 优惠码 | 测速 |
|---|---|---|---|---|---|---|---|---|
${rows.map(({ a, items, st }) => `| ${a.name} | ${mark[st]} | ${mark[items.officialWebsite.state]} | ${mark[items.pricing.state]} | ${mark[items.operation.state]} | ${mark[items.nodes.state]} | ${mark[items.protocol.state]} | ${mark[items.coupon.state]} | ${mark[items.speedtest.state]} |`).join('\n')}

## 需要站长确认或补充的项目

${rows.map(({ a, items }) => { const todo = ITEM_KEYS.filter((k) => items[k].state === 'pending' || items[k].state === 'outdated'); return todo.length ? `### ${a.name}\n${todo.map((k) => `- ${ITEM_LABEL[k]}（${mark[items[k].state]}）：${items[k].note}`).join('\n')}` : ''; }).filter(Boolean).join('\n\n')}

## 入口检测记录

| 机场 | 入口根地址 | HTTP | 跳转到 | 页面标题 |
|---|---|---:|---|---|
${airports.map((a) => { const p = probes[a.slug]; return `| ${a.name} | ${p.entryUrl} | ${p.status ?? '无响应'} | ${p.redirectHost || '—'} | ${p.title.replace(/\|/g, '｜') || '—'} |`; }).join('\n')}
`;
fs.writeFileSync('docs/verification-report.md', md);
console.log(`checkedAt=${checkedAt} brands=${rows.length}`, Object.fromEntries((['verified', 'recorded', 'outdated', 'pending'] as State[]).map((s) => [s, rows.filter((r) => r.st === s).length])));
