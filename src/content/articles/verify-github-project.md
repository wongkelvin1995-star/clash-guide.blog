---
title: "如何辨别真实的 Clash GitHub 项目地址"
description: "搜索结果里有大量带 Clash 名字的仓库和下载页。本文列出常用项目的仓库地址，说明如何核对所有者与仓库名、识别分叉与仿冒页面、确认 Releases 下载来源，以及发现可疑仓库后的处理。"
section: security
topic: safety
order: 25
updated: 2026-12-05
sources:
  - label: "MetaCubeX/mihomo 项目仓库"
    url: "https://github.com/MetaCubeX/mihomo"
  - label: "clash-verge-rev 项目仓库"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
  - label: "mihomo-party-org/clash-party 项目仓库"
    url: "https://github.com/mihomo-party-org/clash-party"
  - label: "concord-net/FlClash 项目仓库"
    url: "https://github.com/concord-net/FlClash"
related:
  - "/security/unknown-installer-risk/"
  - "/security/sha256-verification/"
  - "/releases/"
---

GitHub 是代码托管平台，任何人都能注册账号、创建名称相近的仓库。「在 GitHub 上」本身不能说明一个项目是真的，关键在于**完整路径**：`github.com/所有者/仓库名`。

## 常用项目地址对照

以下地址与版本信息截至 2026-12-05，版本会继续变化。

| 项目 | 仓库路径 | 版本 |
| --- | --- | --- |
| Mihomo（内核） | MetaCubeX/mihomo | v1.19.34 |
| Clash Verge Rev | clash-verge-rev/clash-verge-rev | v2.5.10 |
| Clash Party | mihomo-party-org/clash-party | v2.0.5 |
| FlClash | concord-net/FlClash | v0.9.5 |
| Clash Meta for Android | MetaCubeX/ClashMetaForAndroid | v2.11.37 |
| ClashX Meta | MetaCubeX/ClashX.Meta | v1.4.48 |
| OpenClash | vernesong/OpenClash | v0.48.002 |

FlClash 的原地址 chen08209/FlClash 现在会跳转到 concord-net/FlClash。通过 GitHub 自身的跳转到达新地址属于正常现象；由某个第三方网页声称「项目搬家了」并给出链接，则需要自行验证。

## 已经删除的仓库

Clash for Windows 的原发布仓库 Fndroid/clash_for_windows_pkg 和原版内核仓库 Dreamacro/clash 都在 2023 年 11 月删除，现在返回 404。

因此，凡是自称「CFW 官方仓库」「官方最新版」的页面，都与这一事实矛盾。可能存在他人保存的副本或镜像，但它们无法仅凭名称获得原作者的身份背书。Clash Verge Rev 是独立项目，也不是 CFW 的官方新版。相关背景见 [Clash for Windows 页面](/clients/clash-for-windows/)。

## 核对步骤

1. **逐字读地址栏。** 注意连字符、点号、字母与数字的替换，以及多出来的前后缀。确认域名确实是 github.com，而不是外观相似的其他域名。
2. **看有没有分叉标记。** 仓库名下方出现 forked from 字样，说明它是分叉。分叉本身合法，但不是上游项目的发布来源。
3. **看提交历史和发布记录。** 长期维护的项目有连续的提交、版本标签和问题讨论。只有一两次提交、内容仅为一张说明图和外部网盘链接的仓库应高度警惕。
4. **看下载放在哪里。** 正规发布通常在该仓库的 Releases 页面提供附件。README 引导你到短链接、网盘或要求关注账号后取密码，是明显的危险信号。
5. **交叉验证。** 从项目官方文档或多个独立可靠的入口指向同一地址时，可信度更高。

## 内核与客户端要分别认清

有些仿冒页面利用名称混淆做文章，例如把某个图形客户端说成内核的「官方界面」，或者把几个独立项目打包成一个不存在的名字。核对时记住：MetaCubeX/mihomo 是代理内核；上表中的图形客户端和路由器插件各有自己的仓库与维护者。下载界面软件时应到界面软件自己的仓库，而不是任意一个声称集合了全部版本的页面。

文件列表也值得看一眼。Releases 中的附件通常按系统和处理器架构分别命名。GitHub 自动生成的 Source code 压缩包是源代码，不是可直接安装的程序。如果某个页面只提供一个体积和格式都与发布说明对不上的文件，应当回到正式仓库重新确认。

## 不能单独依赖的指标

- 星标数量：可以被人为刷高，仿冒者也会展示他人的数字截图。
- 搜索排名与广告位：付费推广位置不代表身份认证。
- 精美的独立网站：页面设计很容易复制。
- 仓库名称或头像：随意可改。

## 把确认过的地址固定下来

第一次核对完成后，可以把仓库的 Releases 页面加入浏览器收藏夹。以后更新时直接从收藏进入，不必每次重新搜索，也就减少了点到广告或仿冒结果的机会。对客户端内弹出的更新链接，同样可以看一眼它最终指向哪个仓库路径。

## 关于本站

本站是独立的中文技术门户，不是上述任何项目的官方网站。[版本动态页](/releases/)可作为查找入口，下载前仍建议在地址栏中确认最终到达的仓库路径。

## 发现可疑仓库怎么办

不要下载运行。可以使用 GitHub 页面提供的举报功能报告冒充行为，并向被冒充项目的正式仓库查看是否已有相关提醒。如果已经运行了可疑程序，应断开网络、用可靠的安全软件检查，从另一台可信设备修改重要账号密码，并重置订阅链接。

确认地址之后，还可以进一步[核对安装包的 SHA-256](/security/sha256-verification/)，它能帮助发现下载过程中的损坏或替换。
