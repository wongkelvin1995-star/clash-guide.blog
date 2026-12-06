---
title: "Clash for Windows 是什么？完整中文认识指南"
description: "从开发者、内核、界面功能到停止维护现状，用中文讲清 Clash for Windows 到底是什么、它与 Clash 内核和订阅服务的关系，以及今天看到相关教程和下载页时应该注意哪些问题。"
section: tutorials
topic: cfw
order: 1
updated: 2026-12-05
sources:
  - label: "Mihomo 核心仓库（MetaCubeX/mihomo）"
    url: "https://github.com/MetaCubeX/mihomo"
  - label: "Clash Verge Rev 仓库"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
related:
  - "/clients/clash-for-windows/"
  - "/tutorials/after-cfw-discontinued/"
  - "/security/cfw-old-versions-safety/"
---
## 一句话理解 Clash for Windows

Clash for Windows（常缩写为 CFW）是第三方开发者 Fndroid 开发的图形客户端。它使用 Electron 构建界面，在后台运行 Clash（Premium）内核，让用户不必手写命令就能导入配置、切换节点和开关系统代理。

很多中文教程把「Clash」「CFW」「订阅」混着说，初次接触时容易以为它们是同一个东西。实际上，它们处在不同的层次。

## 三个常被混淆的概念

| 名称 | 它是什么 | 负责什么 |
| --- | --- | --- |
| Clash 内核 | 命令行代理程序 | 读取配置，按规则处理网络连接 |
| Clash for Windows | 图形客户端 | 提供窗口界面，管理内核与系统设置 |
| 订阅 | 一个返回配置内容的链接 | 向客户端提供节点和规则 |

也就是说，安装客户端并不会自带可用的节点。订阅由服务提供方给出，客户端只负责读取和使用。反过来，拿到订阅链接也不代表任何客户端都能读懂其中的内容。

另外需要说明：Clash 原版核心仓库 Dreamacro/clash 在 2023 年 11 月被删除，如今访问返回 404。社区现在活跃维护的相近核心是 [Mihomo](/clients/mihomo/)（原名 Clash.Meta），它是另一个项目，并不等于原版核心。

## 界面上常见的功能

阅读旧教程时，你大概会遇到下面这些名词。理解它们的含义，有助于判断教程在讲什么。

### 配置与代理

- **Profiles**：配置文件列表。订阅链接下载下来的内容、本地导入的 YAML 文件都在这里管理。
- **Proxies**：策略组与节点列表，用于手动选择或查看自动选择的结果。
- **Mode**：常见的有全局、规则、直连三类思路，决定流量按什么方式分配。

### 系统接管方式

- **System Proxy**：修改系统代理设置，只对遵循系统代理的程序生效。
- **TUN Mode**：通过虚拟网卡接管流量，覆盖范围更广，同时需要更高的系统权限。

两者的区别可以参考 [系统代理与 TUN 模式](/wiki/system-proxy-vs-tun/)。

### 进阶定制

CFW 还提供过 Mixin、Parsers 一类对配置做二次处理的功能。这些写法带有 CFW 自身的特点，换用其他客户端时通常不能原样照搬。

## 现在的状态：已经停止维护

这是认识 CFW 时最重要的一点。

1. 原仓库 Fndroid/clash_for_windows_pkg 在 2023 年 11 月被删除，今天访问返回 404。
2. 公开记录中最后的版本号为 0.20.39。
3. 项目已经停止维护，不存在原版的「2027 最新版」。
4. 目前没有可信的原版官网。

因此，任何声称提供「CFW 官方新版」「官网最新下载」的页面，都应当先按可疑来源看待。本站不提供 CFW 安装包，也不给出第三方镜像链接或安装包哈希值。辨认方法见 [中文资源与可信下载来源辨认](/security/cfw-chinese-resources-sources/)。

## 停止维护意味着什么

软件不会在停止维护的当天突然打不开，但会逐渐暴露几类问题：

- 发现漏洞后没有官方修复渠道。
- 原版 Clash 内核不支持 VLESS、Hysteria2、AnyTLS 等协议，含有这类节点的配置无法正常使用。
- Shadowsocks 2022 系列加密也不能假定原版 CFW 支持。
- 操作系统持续更新，旧程序的兼容情况没有人负责跟进。
- 遇到问题时，缺少可以提交反馈的原项目。

经典 AEAD 加密的 Shadowsocks、VMess、Trojan 等属于原版内核支持的范围，但「能连上」与「值得继续长期使用」是两个问题。

## 不同读者接下来该做什么

**刚听说 CFW 的新用户**：不必专门寻找它。直接从仍在维护的客户端开始，会省去很多辨别来源的麻烦。可以浏览 [客户端总览](/clients/)。

**电脑里还装着 CFW 的老用户**：先备份自己手写的配置与规则，再规划迁移。具体步骤思路见 [停止维护后如何选择客户端](/tutorials/after-cfw-discontinued/)。

**只是想看懂旧教程的读者**：把教程中关于配置结构、规则分流的原理当作知识来读；涉及下载地址和版本更新的部分，则应视为过时信息。

## 常见疑问

### Clash Verge Rev 是 CFW 的新版本吗

不是。Clash Verge Rev 是独立项目，开发团队与 CFW 原作者不同，使用的是 Mihomo 内核。它常被当作替代选择之一，但不是官方继任者。

### 本站是 CFW 官网吗

不是。Clash 指南是独立的中文技术门户，不代表任何客户端项目。

使用任何网络代理类软件时，请遵守所在地的法律法规以及所在单位、学校的网络管理规定。
