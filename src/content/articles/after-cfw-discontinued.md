---
title: "Clash for Windows 停止维护后应该如何选择客户端"
description: "Clash for Windows 已停止维护。本文按系统平台、协议需求和使用习惯梳理 Clash Verge Rev、Clash Party、FlClash 等选项，并给出备份、迁移与回退的操作顺序。"
section: tutorials
topic: cfw
order: 2
updated: 2026-12-05
sources:
  - label: "Clash Verge Rev 仓库"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
  - label: "Clash Party 仓库"
    url: "https://github.com/mihomo-party-org/clash-party"
  - label: "FlClash 仓库"
    url: "https://github.com/concord-net/FlClash"
related:
  - "/compare/clients/"
  - "/tutorials/cfw-vs-clash-verge-rev/"
  - "/tools/client-picker/"
---
## 先判断是否需要马上更换

Clash for Windows 的原仓库已在 2023 年 11 月删除，公开记录中的最后版本号是 0.20.39，此后不会再有原版更新。已经装好的程序可能还能运行，但「能运行」不代表适合继续依赖。

如果出现以下任一情况，建议尽快迁移：

- 订阅更新后部分节点无法识别，或整个配置加载报错。
- 需要使用 VLESS、Hysteria2、AnyTLS 等原版 Clash 内核不支持的协议。
- 安装文件来自网盘、群文件或无法追溯的网站。
- 更换了电脑或重装系统，需要重新获取安装包。

最后一种情况尤其值得注意：重装时再去搜索 CFW 安装包，等于主动进入来源最混乱的区域。

## 选择时看哪几件事

与其问「哪个最好」，不如先回答下面四个问题。

1. **用什么系统**：只用 Windows，还是同时有 macOS、Linux、Android？
2. **需要什么协议**：看订阅实际包含的节点类型。
3. **习惯什么操作方式**：希望界面简单，还是需要大量自定义？
4. **能否跟进更新**：项目是否仍在发布版本，源码仓库是否可访问。

## 仍在发布版本的几个选择

以下版本号均为截至 2026-12-05 的情况，之后会继续变化。

| 客户端 | 支持平台 | 技术与内核 | 版本（截至 2026-12-05） |
| --- | --- | --- | --- |
| Clash Verge Rev | Windows、macOS、Linux | Tauri，Mihomo 内核 | v2.5.10 |
| Clash Party | Windows、macOS、Linux | Electron，GPL-3.0 | v2.0.5 |
| FlClash | Android、Windows、macOS、Linux | Flutter，基于 ClashMeta | v0.9.5 |

### Clash Verge Rev

适合以桌面电脑为主、希望使用 Mihomo 内核的用户。它是社区独立维护的项目，并非 CFW 的官方新版。详情见 [Clash Verge Rev 介绍页](/clients/clash-verge-rev/)。需要留意不要和已归档的原版 Clash Verge 混淆，后者最后版本是 2023-10-30 的 v1.3.8。

### Clash Party

原名 Mihomo Party。旧教程或收藏夹里出现旧名称时，指的是同一项目改名前的叫法。下载时以当前仓库的发布页为准。

### FlClash

如果你同时使用电脑和安卓手机，并希望两边的界面逻辑接近，可以把它列入考虑。它与 Clash Verge Rev 的差异见 [两者功能比较](/tutorials/clash-verge-rev-vs-flclash/)。

路由器用户另当别论：OpenClash 是 OpenWrt 上的插件，用途和桌面客户端不同，不能作为 Windows 上的替代品。

## 迁移的建议顺序

### 第一步：盘点旧配置

记录当前使用的订阅来源、手动添加的规则、Mixin 或 Parsers 内容、端口设置以及是否开启 TUN。把这些内容另存一份。订阅链接相当于账户凭据，备份时不要放进公开的网盘分享目录。

### 第二步：从项目发布页获取新客户端

从对应项目的 GitHub 仓库进入 Releases，按系统与架构选择文件。下载前可以先过一遍 [下载前的确认清单](/tutorials/before-download-checklist/)。

### 第三步：避免两个客户端同时接管网络

安装新客户端前，先在 CFW 中关闭系统代理与 TUN，然后完全退出（包括托盘图标）。两个程序同时修改系统代理或虚拟网卡，常会造成「明明开了却没有网络」的现象。

### 第四步：导入订阅，再逐项恢复自定义

先只导入订阅，确认节点能够加载、规则模式工作正常，再把自定义内容一项项加回去。CFW 特有的预处理写法需要按新客户端的机制改写。

### 第五步：稳定后卸载旧程序

观察一段时间，确认日常需要的功能都已覆盖，再卸载 CFW，并检查系统代理设置是否已经复原。

## 容易踩的坑

- **搜索「CFW 最新版」**：停止维护的软件没有新版，这类结果多数不可信。
- **只看界面相似度**：界面像不代表内核、权限处理和配置机制相同。
- **直接复制整个旧配置目录**：不同客户端的设置文件结构不同，应以订阅和 YAML 内容为迁移单位。
- **忘记确认订阅类型**：部分服务需要向客服获取订阅链接，迁移前先确认你手里有可用的链接。

如果仍然拿不定主意，可以使用 [客户端选择工具](/tools/client-picker/) 按系统和需求缩小范围，再阅读各项目自己的说明。使用代理类软件时请遵守当地法律法规。
