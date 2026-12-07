# SEO 审计报告

由 `npm run validate:seo` 对构建产物自动检查生成（2026-12-07）。

| 项目 | 结果 |
|---|---|
| HTML 页面总数（含 404、搜索） | 97 |
| 可索引页面 | 95 |
| Sitemap URL | 95 |
| 机场详情页 | 20 |
| 客户端档案页 | 12 |
| 工具页 | 6 |
| 工具逻辑测试 | 8/8 通过 |
| 错误 | 0 |
| 提醒 | 0 |

检查项：Title / Description / Canonical 唯一性、单一 H1、zh-CN、Open Graph、Twitter Card、图片 alt、JSON-LD 可解析且无虚构评分、Sitemap 与可索引页一致、robots.txt、搜索索引、孤立页面、敏感信息特征、机场链接与价格一致性。

未覆盖：线上 HTTP 状态码、301 跳转、Bing 抓取与收录（需部署后验证）；Lighthouse / Core Web Vitals 未测量。

## 错误
无

## 提醒
无
