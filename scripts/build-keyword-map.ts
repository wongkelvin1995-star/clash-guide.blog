// 依据 src/data/keywords.txt 与构建产物生成 docs/seo-keyword-map.md
import fs from 'node:fs';
import { pages } from './lib';

const byUrl = new Map(pages().map((p) => [p.url, p]));
const rows: { n: number; k: string; intent: string; url: string; pri: string; topic: string }[] = [];
let topic = '';
for (const line of fs.readFileSync('src/data/keywords.txt', 'utf8').split(/\r?\n/)) {
  if (line.startsWith('## ')) { topic = line.slice(3).replace(/^\d+-\d+\s*/, ''); continue; }
  if (!line.trim() || line.startsWith('#')) continue;
  const [k, intent, url, pri] = line.split('|');
  rows.push({ n: rows.length + 1, k, intent, url, pri, topic });
}
const errors: string[] = [];
if (rows.length !== 200) errors.push(`关键词数量为 ${rows.length}，应为 200`);
const seen = new Set<string>();
for (const r of rows) {
  const key = r.k.toLowerCase().replace(/\s/g, '');
  if (seen.has(key)) errors.push(`关键词重复：${r.k}`);
  seen.add(key);
  if (!byUrl.has(r.url)) errors.push(`目标 URL 不存在：${r.url}（${r.k}）`);
}
const ranges: Record<string, number> = {};
rows.forEach((r) => (ranges[r.topic] = (ranges[r.topic] ?? 0) + 1));
const urls = new Set(rows.map((r) => r.url));
const esc = (s: string) => s.replace(/\|/g, '｜');
const conflict = (r: (typeof rows)[number]) => {
  const primary = rows.find((x) => x.url === r.url)!;
  return primary.n === r.n ? '该页首要词' : `同页聚合（主词 #${String(primary.n).padStart(3, '0')}）`;
};
const md = `# SEO 关键词映射（200 个候选词）

由 \`npm run keywords\` 生成。**没有接入任何关键词研究工具**：本表不含搜索量、难度、排名或竞品流量；意图与优先级为人工判断，部署后应以 Bing Webmaster Tools 实际查询数据修正。

- 关键词：${rows.length} 个，聚合到 ${urls.size} 个现有页面（同义与同意图不另建页）。
- 专题数量：${Object.entries(ranges).map(([t, n]) => `${t} ${n}`).join('；')}
- 冲突检查：关键词字面无重复；每个关键词只指向一个目标 URL。
- 与 clashnote.blog 的区分：本站以软件资源、客户端兼容性与机场分类为主，不设订阅故障排查专题。未抓取对方站点做逐页比对。
- 说明：「Clash for Windows 2027」只用于引导到维护状态说明，页面明确写明不存在原版 2027 版本。部分长尾词（如打不开、更新订阅失败）目前仅有间接内容，状态标记为「部分覆盖」。

| 编号 | 关键词 | 意图 | 专题 | 优先级 | 目标 URL | 页面 H1 | 页面 Title | 建设状态 | 冲突检查 |
|---|---|---|---|---|---|---|---|---|---|
${rows.map((r) => { const p = byUrl.get(r.url); const partial = /打不开|更新订阅失败|无法上网|停更原因|便携版|换电脑|流量计算/.test(r.k); return `| ${String(r.n).padStart(3, '0')} | ${r.k} | ${r.intent} | ${r.topic} | ${r.pri} | ${r.url} | ${esc(p?.h1[0] ?? '')} | ${esc(p?.title ?? '')} | ${p ? (partial ? '部分覆盖' : '页面已建') : '缺页'} | ${conflict(r)} |`; }).join('\n')}
`;
fs.writeFileSync('docs/seo-keyword-map.md', md);
console.log(`keywords=${rows.length} urls=${urls.size} errors=${errors.length}`, ranges);
errors.forEach((e) => console.error(e));
if (errors.length) process.exit(1);
