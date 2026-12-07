# Clash 指南 · Clash Guide（clash-guide.blog）

独立中文软件资源与技术知识门户，主题为 Clash for Windows 及相关客户端生态。非任何客户端项目的官方网站。

技术栈：Astro 7（静态输出）· TypeScript · Content Collections · Zod · 手写 CSS · Pagefind。需要 Node.js 22.12 及以上。

## 常用命令

```powershell
npm install
```

```powershell
npm test
```

```powershell
npm run preview
```

| 命令 | 作用 |
|---|---|
| `npm run build` | 校验机场数据 → 构建 → 生成搜索索引（输出 `dist/`） |
| `npm test` | 构建 + 链接检查 + SEO 与工具逻辑检查 |
| `npm run keywords` | 生成 `docs/seo-keyword-map.md`（需先构建） |
| `npm run verify:airports` | 检测官网入口并重算 14 项品牌核实状态，更新核实日期，生成 `docs/verification-report.md`；加 `-- --recompute` 只按最新 MD 重算、日期不变 |
| `npm run sync:releases` | 同步 GitHub 版本资料（12 小时缓存，`-- --force` 强制） |
| `npm run images` | 处理 `source-assets/speedtests/` 中的实测图 |
| `npm run indexnow` | IndexNow 增量提交（默认只预览，`-- --submit` 实际发送） |
| `npm run dev` | 本地开发（站内搜索需用 build + preview） |

## 日常维护

- **改价格、优惠码、订阅政策**：直接编辑或替换 `src/content/airports/` 里的 MD，然后 `npm test`。首页卡片、分类页、详情页、对比表、筛选器、工具、FAQ、SEO 描述会一起更新。
- **品牌核实状态**：数据在 `src/data/verification.json`（由脚本生成，勿手改；构建会校验它与 MD 同步）。改了机场 MD 后运行 `npm run verify:airports -- --recompute`；想刷新入口检测与核实日期时运行 `npm run verify:airports`。站长对某一项的确认写入 `src/data/verification-overrides.json`。有意修改页面 Title / H1 时用 `npm run validate:seo -- --update-baseline` 更新 SEO 基线。
- **新增机场**：放入 `NN_名称.md`（沿用现有十段格式），在 `00_总目录.md` 表格中加一行决定排序；可在 `src/data/airport-meta.json` 指定网址别名。
- **指定分类**：默认按第五部分「订阅链接获取」原文判断；也可在 MD 中加一行 `分类：A类` 或 `分类：B类`。无法判断的机场不会进入推荐榜。
- **下架机场**：移走其 MD 文件，并从总目录删除对应行；同时检查文章与关键词表中指向它的链接。
- **新增实测图**：放入 `source-assets/speedtests/`，在 `scripts/prepare-images.mjs` 登记，运行 `npm run images`，在 `airport-meta.json` 填 `image`。
- **文章**：`src/content/articles/*.md`。**FAQ**：`src/data/faq.ts`。**客户端档案**：`src/data/clients.ts`。
- **纠错邮箱**：`src/data/site.ts` 的 `contactEmail`。
- 修改内容后请同步更新 `site.ts` 的 `updated`（固定页面的 sitemap 日期）。

## 注意

不要把订阅链接、令牌、密码或密钥放进任何内容文件。`src/content/airports/` 含推广链接与站长内部说明文件，建议代码仓库设为私有。

## 文档

见 `docs/`：关键词映射、机场 MD 结构、数据校验、客户端来源核实、内容清单、SEO 审计、UI 验收、构建验收、部署指南。
