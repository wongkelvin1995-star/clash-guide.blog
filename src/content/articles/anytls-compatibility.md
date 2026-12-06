---
title: "AnyTLS 协议与现代客户端兼容性"
description: "AnyTLS 是一种基于 TLS 的较新代理协议，原版 Clash 内核无法使用。本文介绍它的基本思路、在 Mihomo 类客户端中的配置要点、导入后节点缺失或连接失败的原因，以及升级时的核对方法。"
section: wiki
topic: tech
order: 22
updated: 2026-12-05
sources:
  - label: "anytls/anytls-go 项目仓库"
    url: "https://github.com/anytls/anytls-go"
  - label: "MetaCubeX/mihomo 项目仓库"
    url: "https://github.com/MetaCubeX/mihomo"
  - label: "Mihomo 官方文档"
    url: "https://wiki.metacubex.one/"
related:
  - "/clients/mihomo/"
  - "/wiki/shadowsocks-compatibility/"
  - "/releases/"
---

当订阅里出现类型为 AnyTLS 的节点，而客户端提示不认识这个类型时，通常不是节点写错了，而是内核太旧或根本不支持。

## AnyTLS 想解决什么

AnyTLS 建立在 TLS 之上。它的项目说明关注一类问题：在 TLS 隧道里再传输 TLS 流量时，数据包的长度和时序可能呈现出可识别的特征。协议尝试通过可调整的填充方案和会话复用来改变这些特征。参考实现位于 github.com/anytls/anytls-go 。

需要保持清醒的是：协议的设计目标不等于任何环境下的实际效果，也不构成匿名或安全保证。本站不对其抗识别能力作结论。

## 哪些内核可以使用

| 内核 | AnyTLS |
| --- | --- |
| 原版 Clash 内核 | 不支持 |
| 较新版本的 Mihomo | 支持 |

截至 2026-12-05，Mihomo 的版本为 v1.19.34。这里不列出具体从哪个版本开始支持，判断时以官方文档和你所用版本的实际表现为准。使用原版内核的 Clash for Windows 无法通过修改配置文字来获得这一协议能力。

## 客户端层面的确认方法

图形客户端本身不实现协议，能否使用取决于它携带的内核。建议依次确认：

1. 在客户端的关于或设置页面查看内核名称与版本。
2. 确认客户端版本较新。部分客户端允许单独更新内核，部分随安装包一起更新。
3. 对照项目的 Releases 页面，而不是依赖第三方转载的版本号。本站[版本动态页面](/releases/)可作为入口。

[Clash Verge Rev](/clients/clash-verge-rev/)、Clash Meta for Android 等客户端属于 Mihomo 体系，但安装的旧版本携带的仍是旧内核，名称对了不代表版本够新。

## 配置示例

以下全部为虚构值：

```yaml
proxies:
  - name: "anytls-demo"
    type: anytls
    server: node.example.com
    port: 443
    password: "placeholder-only"
    sni: node.example.com
    skip-cert-verify: false
    udp: true
```

几点说明：

- `sni` 是 TLS 握手中声明的服务器名称，应与服务端证书的设置相匹配。
- `skip-cert-verify` 设为 `true` 会跳过证书校验，使中间人冒充服务器变得可能。除非在自己完全掌控的测试环境，否则不应开启。
- 字段名称和可选项以当前版本文档为准。

## 常见现象与可能原因

| 现象 | 优先检查 |
| --- | --- |
| 配置整体加载失败，提示未知类型 | 内核不支持或版本过旧 |
| 其他节点正常，AnyTLS 节点从列表消失 | 订阅按客户端类型返回了过滤后的内容，或转换过程丢弃了该节点 |
| 握手失败、证书错误 | `sni` 不匹配、证书过期、系统时间错误 |
| 一直超时 | 服务端状态、端口可达性、本地网络限制 |

排查时打开较详细的日志级别，先分清是「解析阶段失败」还是「连接阶段失败」。前者看内核与配置，后者看网络和服务端。

## 多设备环境怎么核对

同一条订阅在电脑上正常、在手机或路由器上缺节点，是协议更新阶段常见的情况。建议为每台设备记录三项信息：客户端名称、客户端版本、内核版本。然后挑一个 AnyTLS 节点在各设备上分别尝试。能解析并显示、但无法连通的设备，问题在网络或参数；根本无法解析的设备，问题在内核。

路由器插件要单独留意，插件版本和它实际调用的内核可能分开更新。只升级了插件界面，并不能说明内核也换成了新版本。

## 订阅与协议选择的建议

如果订阅同时提供多种协议，而部分设备的客户端无法更新，可以向服务方确认是否提供不含 AnyTLS 的配置，或让旧设备使用其支持的协议节点，例如经典 AEAD 的 [Shadowsocks](/wiki/shadowsocks-compatibility/)。不要为了让某个节点出现而下载来源不明的「魔改内核」，内核程序能够接触到全部经过它的流量设置，来源可信是前提。

协议和实现仍在演进。升级内核前备份配置，升级后检查日志中是否出现字段弃用或格式变化的提示。若新版本带来异常，应参考项目的发布说明和问题记录，而不是长期停留在无人维护的旧版本上。
