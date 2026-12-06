// IndexNow 增量提交：对比构建页面内容哈希，只提交新增 / 修改 / 删除的 URL。
// 默认 dry-run；部署完成并确认 Key 文件可访问后加 --submit。
import fs from 'node:fs';
import crypto from 'node:crypto';
import { pages, ORIGIN } from './lib';
import { SITE } from '../src/data/site';

const STATE = '.indexnow-state.json';
const submit = process.argv.includes('--submit');
const current: Record<string, string> = {};
for (const p of pages().filter((p) => !p.noindex)) {
  const main = p.html.match(/<main[\s\S]*<\/main>/)?.[0] ?? p.html;
  current[ORIGIN + p.url] = crypto.createHash('sha256').update(p.title + p.description + main.replace(/\/_astro\/[^"']+/g, '')).digest('hex').slice(0, 16);
}
const previous: Record<string, string> = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
const changed = Object.keys(current).filter((u) => current[u] !== previous[u]);
const removed = Object.keys(previous).filter((u) => !current[u]);
const urlList = [...changed, ...removed];
console.log(`新增/修改 ${changed.length}，删除 ${removed.length}`);
if (!urlList.length) process.exit(0);
if (!submit) { console.log(urlList.slice(0, 20).join('\n')); console.log('dry-run：未发送。使用 --submit 实际提交。'); process.exit(0); }

const keyLocation = `${ORIGIN}/${SITE.indexNowKey}.txt`;
const check = await fetch(keyLocation);
if (!check.ok || (await check.text()).trim() !== SITE.indexNowKey) { console.error('线上 Key 文件不可访问或内容不符，已取消提交。'); process.exit(1); }
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(ORIGIN).host, key: SITE.indexNowKey, keyLocation, urlList }),
});
console.log('IndexNow 响应', res.status, '（200/202 仅表示已接收，不代表收录）');
if (res.ok) fs.writeFileSync(STATE, JSON.stringify(current, null, 2));
else process.exit(1);
