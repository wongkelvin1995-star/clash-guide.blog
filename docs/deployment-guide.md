# 部署与维护指南

本项目尚未部署，也没有执行任何 Git 提交或 IndexNow 提交。

## 1. 上传到 GitHub

建议使用**私有仓库**（含推广链接与内部资料）。`.gitignore` 已排除 `node_modules/`、`dist/`。

## 2. Cloudflare Pages

| 设置 | 值 |
|---|---|
| 构建命令 | `npm run build` |
| 输出目录 | `dist` |
| 环境变量 | `NODE_VERSION=22`（或更高） |

`public/_headers`（安全头与缓存）和 `public/_redirects` 会随构建发布。

## 3. 域名与跳转（需在 Cloudflare 控制台完成）

- 绑定自定义域名 `clash-guide.blog`。
- 开启 Always Use HTTPS。
- `www.clash-guide.blog` → `https://clash-guide.blog` 用 Bulk Redirects 或 Redirect Rules 做 301（`_redirects` 无法处理主机名跳转）。
- `*.pages.dev` 默认域名同样建议 301 到主域名。
- 尾斜杠：页面按目录格式生成，Pages 会把无斜杠地址跳到带斜杠地址（默认状态码为 308）。

## 4. 上线后检查

1. 首页、任一机场页、任一文章返回 200；不存在地址返回 404。
2. `/robots.txt`、`/sitemap.xml`、`/c1a5b9e24f7d4a08b3e6d92f51c7a8e4.txt` 可访问。
3. HTTP、www 跳转为单次 301。
4. 手机实机检查；运行 Lighthouse。
5. 逐个人工点击机场推广链接确认可打开（本次开发没有自动访问推广链接）。

## 5. Bing

1. 在 Bing Webmaster Tools 添加并验证站点，提交 sitemap。
2. 先预览，再提交 IndexNow：

```powershell
npm run indexnow
```

```powershell
npm run indexnow -- --submit
```

脚本会先确认线上 Key 文件可访问。提交成功只代表接收，不代表收录。状态保存在 `.indexnow-state.json`（已忽略，请在同一台机器上运行）。

## 6. 例行维护

- 每周：`npm run sync:releases`，`npm test`，发布。匿名 GitHub API 每小时 60 次；可设环境变量 `GITHUB_TOKEN`（不要写入文件）。
- 资料变化时：见 README「日常维护」。
- 每月：查看 Bing 查询数据，修正关键词表与页面内容。
- 回滚：Cloudflare Pages 可直接回退到上一次部署。

## 关于排名目标

技术配置不能保证任何排名或收录结果。「Clash for Windows」首页前三是长期目标，取决于内容更新、外部引用与竞争情况。
