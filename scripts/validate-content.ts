// 校验机场 MD 数据并生成 docs/airport-data-validation.md
import fs from 'node:fs';
import { getAirports, readIndex, entryPlan, cfwCompatible, AIRPORT_DIR } from '../src/lib/airports';
import { derive, overall, ITEM_KEYS, RECENT_DAYS, daysBetween } from '../src/lib/verification-rules';

const airports = getAirports();
const index = readIndex();
const errors: string[] = [];
const warnings: string[] = [];

const slugs = new Set<string>();
for (const a of airports) {
  if (slugs.has(a.slug)) errors.push(`slug 重复：${a.slug}`);
  slugs.add(a.slug);
  const row = index.order.get(a.file);
  if (!row) warnings.push(`${a.file} 未出现在 00_总目录.md，排在末尾`);
  else if (row.url !== a.registrationUrl) errors.push(`${a.name} 推广链接与总目录不一致`);
  if (!a.category) warnings.push(`${a.name} 缺少明确的 A/B 分类，未进入推荐榜`);
  if (!a.clashImport) errors.push(`${a.name} 未明确可导入 Clash`);
  const total = a.nodeCount;
  const per = a.nodeSummary.match(/各地区节点数：(.*)/)?.[1];
  if (per && total && !a.nodeCountLabel.includes('+')) {
    const sum = [...per.replace(/（.*?）/g, '').matchAll(/(\d+)/g)].reduce((s, m) => s + Number(m[1]), 0);
    if (sum !== total) warnings.push(`${a.name} 地区节点数合计 ${sum} 与总数 ${total} 不一致`);
  }
  for (const p of a.plans) {
    if (!Object.keys(p.prices).length) errors.push(`${a.name} 套餐「${p.name}」无价格`);
    // 原文中每一个带付款周期的价格都必须原样进入对应字段
    const label = { 月付: 'month', 季付: 'quarter', 半年付: 'half', 年付: 'year', 两年付: 'two', 二年付: 'two', 三年付: 'three' } as const;
    for (const m of p.raw.matchAll(/(半年付|两年付|二年付|三年付|月付|季付|年付)\s*¥([\d.]+)/g)) {
      const got = p.prices[label[m[1] as keyof typeof label]];
      if (got !== Number(m[2])) errors.push(`${a.name}「${p.name}」${m[1]}解析为 ${got}，原文 ${m[2]}`);
    }
    const chain = [p.prices.month, p.prices.quarter, p.prices.half, p.prices.year, p.prices.two, p.prices.three].filter((x): x is number => !!x);
    if (chain.some((x, i) => i > 0 && x <= chain[i - 1])) errors.push(`${a.name}「${p.name}」周期价格未随周期递增：${chain.join('/')}`);
    const q = p.prices;
    if (q.month && q.year && (q.year > q.month * 12 || q.year < q.month * 6)) warnings.push(`${a.name}「${p.name}」年付 ¥${q.year} 与月付 ¥${q.month} 比例不常见，请核对资料`);
  }
  const priceRows = fs.readFileSync(`${AIRPORT_DIR}/${a.file}`, 'utf8').split('\n').filter((l) => /^\s+.+：.*¥\d/.test(l) && /GB|TB|定制/.test(l));
  if (priceRows.length > a.plans.length) errors.push(`${a.name} 有套餐行未解析（原文 ${priceRows.length} / 解析 ${a.plans.length}）`);
  if (a.dataNote) warnings.push(`${a.name}：${a.dataNote}`);
}

// 核实数据必须与当前 MD 完全同步（核实日期与检测记录不变，只按规则重算）
{
  const vf = JSON.parse(fs.readFileSync('src/data/verification.json', 'utf8'));
  const confirmations = JSON.parse(fs.readFileSync('src/data/verification-overrides.json', 'utf8'));
  const overrides = confirmations.overrides;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(vf.checkedAt)) errors.push('verification.json 缺少核实日期，请运行 npm run verify:airports');
  for (const a of airports.filter((x) => x.category)) {
    const b = vf.brands?.[a.slug];
    if (!b) { errors.push(`${a.name} 没有核实数据，请运行 npm run verify:airports`); continue; }
    const items = derive(a, vf.probes?.[a.slug], vf.checkedAt, overrides, confirmations.ownerConfirmation);
    if (JSON.stringify(items) !== JSON.stringify(b.items) || b.verificationStatus !== overall(items))
      errors.push(`${a.name} 的核实数据与当前资料不同步，请运行 npm run verify:airports -- --recompute`);
    if (b.verifiedAt !== vf.checkedAt) errors.push(`${a.name} verifiedAt 与整体核实日期不一致`);
    for (const k of ITEM_KEYS) {
      const it = b.items[k];
      if (!it?.source || !/^\d{4}-\d{2}-\d{2}$/.test(it.date)) errors.push(`${a.name}/${k} 缺少来源或日期`);
      if (it.state === 'verified' && !it.source.trim()) errors.push(`${a.name}/${k} 标为已核实但没有来源`);
      if (it.date > vf.checkedAt) errors.push(`${a.name}/${k} 的依据日期晚于核实日期`);
    }
    // 关键状态必须有对应证据
    if (b.items.operation.state === 'verified') {
      const days = daysBetween(b.items.operation.date, vf.checkedAt);
      if (days < 0 || days > RECENT_DAYS) errors.push(`${a.name} 标为正常运营但证据已超过 ${RECENT_DAYS} 天`);
      if (!(vf.probes?.[a.slug]?.status < 400)) errors.push(`${a.name} 标为正常运营但入口检测不可访问`);
    }
    if (b.items.officialWebsite.state === 'verified' && !(vf.probes?.[a.slug]?.status < 400)) errors.push(`${a.name} 标为官网已核实但入口检测不可访问`);
    if (['client', 'thirdParty'].some((k) => b.items[k].state === 'verified' && !b.items[k].source.startsWith('站长确认'))) warnings.push(`${a.name} 的客户端/第三方订阅标为已核实，请确认有站长实测记录`);
  }
}

const count = (c: 'A' | 'B') => airports.filter((a) => a.category === c).length;
const md = `# 机场数据校验报告

由 \`npm run validate:content\` 自动生成。数据源：\`src/content/airports/\`（站长原始 MD 的原样副本）。

- 读取机场 MD：${airports.length} 份（另读取总目录、实测总览、官网客户端说明 3 份说明文件）
- 总目录更新日期：${index.updated}
- A 类：${count('A')} 家；B 类：${count('B')} 家；待补充分类：${airports.filter((a) => !a.category).length} 家
- 资料明确支持原版 Clash for Windows：${airports.filter(cfwCompatible).length} 家
- 解析套餐总数：${airports.reduce((s, a) => s + a.plans.length, 0)} 条

## 分类判定依据

MD 中没有直接写「A 类 / B 类」字样。本站按第五部分「订阅链接获取」原文与指令第 12 节定义一一对应：
「购买套餐后联系客服，即可开通…」→ A 类；「需联系客服获取对应的订阅链接」→ B 类。
如需覆盖，可在该机场 MD 中单独增加一行 \`分类：A类\` 或 \`分类：B类\`。**请站长确认此对应关系。**

| 排序 | 机场 | 分类 | 最低月付（同一套餐） | 套餐数 | 原文依据 |
|---:|---|---|---|---:|---|
${airports.map((a) => { const e = entryPlan(a); return `| ${a.order} | ${a.name} | ${a.category ?? '待定'} | ${e.unit} ¥${e.price} / ${e.plan.trafficLabel}（${e.plan.name}） | ${a.plans.length} | ${a.categoryEvidence} |`; }).join('\n')}

## 错误（${errors.length}）

${errors.map((e) => `- ${e}`).join('\n') || '无'}

## 需站长确认 / 提醒（${warnings.length}）

${warnings.map((e) => `- ${e}`).join('\n') || '无'}

## 总体性问题

- 《官网客户端说明》（2026-11-06）称暂停提供第三方订阅链接，各机场 MD（2026-12-03）写可联系客服办理。网站同时展示两者并提示以客服实时答复为准。请确认现行政策。
- 没有任何一份 MD 明确提到支持原版 Clash for Windows，因此「原版 CFW 兼容」列表为空。
- 浪网实测总览中的 22:00–23:00 节点图尚未提供。

## 各机场缺失字段（未补造）

| 机场 | 缺失 |
|---|---|
${airports.map((a) => `| ${a.name} | ${a.missing.join('、')} |`).join('\n')}
`;
fs.mkdirSync('docs', { recursive: true });
fs.writeFileSync('docs/airport-data-validation.md', md);
console.log(`airports=${airports.length} A=${count('A')} B=${count('B')} errors=${errors.length} warnings=${warnings.length}`);
errors.forEach((e) => console.error('ERROR ' + e));
if (errors.length) process.exit(1);
