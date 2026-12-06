// 将 source-assets/speedtests/ 下站长提供的节点实测图转为 WebP（原图保留）。
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const map = { 暮光加速: 'twilight', 隐形人: 'invisible', 飞猫云: 'flycat', 梯子云: 'laddercloud', FLYV: 'flyv', 灵动云: 'lingdongyun' };
const src = 'source-assets/speedtests';
const out = 'public/images/speedtests';
fs.mkdirSync(out, { recursive: true });
const manifest = {};
for (const file of fs.readdirSync(src).filter((f) => f.endsWith('.png'))) {
  const key = Object.keys(map).find((k) => file.includes(k));
  if (!key) { console.warn('未识别的图片，请在 prepare-images.mjs 中登记：' + file); continue; }
  const slug = map[key];
  const full = await sharp(path.join(src, file)).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(`${out}/${slug}.webp`);
  const small = await sharp(path.join(src, file)).resize({ width: 640 }).webp({ quality: 78 }).toFile(`${out}/${slug}-640.webp`);
  manifest[slug] = { width: full.width, height: full.height, smallHeight: small.height };
  console.log(slug, full.width, full.height, full.size, small.size);
}
fs.writeFileSync('src/data/speedtest-images.json', JSON.stringify(manifest, null, 2));
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#172554"/><stop offset=".55" stop-color="#1D4ED8"/><stop offset="1" stop-color="#6D28D9"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/><text x="80" y="270" font-family="Segoe UI, Arial" font-size="92" font-weight="700" fill="#fff">Clash Guide</text><text x="80" y="370" font-family="Microsoft YaHei, sans-serif" font-size="46" fill="#dbeafe">Clash for Windows 软件资源与兼容机场指南</text><text x="80" y="520" font-family="Segoe UI, Arial" font-size="32" fill="#c7d2fe">clash-guide.blog</text></svg>`)).png().toFile('public/images/og-default.png');
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><rect width="180" height="180" rx="40" fill="#2563EB"/><path d="M120 56a48 48 0 1 0 0 68" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round"/><circle cx="130" cy="90" r="13" fill="#fff"/></svg>`)).png().toFile('public/apple-touch-icon.png');
