---
title: "Mihomo 核心与 Clash GUI 客户端有什么区别"
description: "Mihomo 是代理核心，不是图形客户端。本文用分层方式解释核心、图形界面、配置文件和订阅之间的关系，以及版本号、协议支持和故障排查应该看哪一层。"
section: wiki
topic: client
order: 12
updated: 2026-12-05
sources:
  - label: "Mihomo 核心仓库"
    url: "https://github.com/MetaCubeX/mihomo"
  - label: "Mihomo 文档站"
    url: "https://wiki.metacubex.one/"
  - label: "Clash Verge Rev 仓库"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
related:
  - "/clients/mihomo/"
  - "/wiki/clash-and-mihomo-history/"
  - "/wiki/yaml-config-basics/"
---
## 核心结论

Mihomo（原名 Clash.Meta）是负责实际处理网络连接的代理核心，采用 MIT 许可证。它本身不是图形客户端。Clash Verge Rev 这类 GUI 客户端则是在核心外面加上界面、系统集成和配置管理。

截至 2026-12-05，Mihomo 的最新稳定版是 v1.19.34（2026-11-11）。

## 用分层来理解

| 层次 | 示例 | 主要职责 |
| --- | --- | --- |
| 订阅 | 服务方提供的链接 | 下发节点与规则内容 |
| 配置文件 | YAML | 描述端口、节点、策略组、规则、DNS |
| 代理核心 | Mihomo | 解析配置、建立连接、按规则分流 |
| 图形客户端 | Clash Verge Rev、FlClash 等 | 界面操作、启动核心、设置系统代理与 TUN |
| 操作系统 | Windows、macOS、Linux、Android | 提供网络接口和权限控制 |

上层依赖下层。订阅内容写得再完整，核心不认识其中的字段，也无法使用；核心支持某项能力，客户端没有提供入口，普通用户也未必能方便地开启。

## 只用核心是什么体验

直接运行 Mihomo 时，你需要自己准备配置文件，在命令行或系统服务中启动它，通过日志判断状态。它提供外部控制接口，可以配合网页控制面板查看和切换节点，但系统代理设置、开机启动、订阅定时更新等事项往往要自行处理。

这种方式适合服务器、无桌面环境的 Linux 设备，或希望完全掌控配置的用户。

## 图形客户端额外做了什么

- 下载和管理订阅，保存多份配置。
- 以表单和开关代替手工编辑常用选项。
- 一键开关系统代理，协助安装 TUN 所需的服务。
- 展示节点、连接和日志。
- 随客户端发布捆绑的核心版本。

客户端有时会在加载订阅后覆盖部分设置，例如端口或 DNS。因此「配置文件里写的值」和「实际生效的值」可能不同，排查时要看客户端生成的最终配置或设置页。

## 两个版本号不要混在一起

客户端版本号与核心版本号是两套体系。例如 Clash Verge Rev 的 v2.5.10 是客户端版本，它内部使用的 Mihomo 有自己的版本号。查看客户端的关于页面或日志，一般能找到核心版本。

反馈问题时同时提供这两个版本号，能让问题归属更清楚。随意手动替换客户端内的核心文件，可能带来兼容问题，不熟悉时不建议操作。

## 哪些项目属于哪一类

- **核心**：Mihomo。原版 Clash 核心仓库 Dreamacro/clash 已返回 404。
- **桌面或移动图形客户端**：Clash Verge Rev、Clash Party、FlClash、ClashX Meta、Clash Meta for Android 等。
- **路由器插件**：OpenClash 是 OpenWrt 上的管理组件，不是桌面客户端。

各项目的入口可以在 [客户端总览](/clients/) 查看。

## 协议支持看哪一层

协议支持首先取决于核心。原版 Clash 内核不支持 VLESS、Hysteria2、AnyTLS；Mihomo 在协议方面做了扩展。因此，「支持 Mihomo」和「支持原版 Clash for Windows」是两个不同的判断，使用原版核心的 CFW 无法因为订阅标注支持 Mihomo 就自动获得这些能力。

某项协议的具体参数写法，以 Mihomo 文档为准。相关说明还可以参考 [AnyTLS 兼容性](/wiki/anytls-compatibility/)。

## 出问题时从哪一层查起

1. **订阅层**：链接能否下载，返回内容是否为 YAML 配置。
2. **核心层**：日志中是否有解析错误、不支持的类型或端口占用。
3. **客户端层**：系统代理、TUN 开关是否实际生效，服务是否安装成功。
4. **系统层**：是否有其他代理软件、防火墙策略或权限限制。

按层定位，比反复重装客户端有效。如果日志指向 YAML 语法问题，可先阅读 [YAML 配置基础](/wiki/yaml-config-basics/)。

## 怎样选择

大多数个人电脑和手机用户使用图形客户端即可。需要在无界面环境运行、做自动化部署或学习配置原理时，再直接接触 Mihomo。两种方式并不互斥，理解核心的工作方式，也有助于更好地使用图形客户端。
