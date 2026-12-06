---
title: "Clash 与 Mihomo 的技术关系"
description: "Clash、Clash.Meta、Mihomo 和各种图形客户端经常被混为一谈。本文区分代理内核与图形界面，说明原版仓库现状、Mihomo 的由来、协议支持差异，以及旧配置迁移时需要注意的地方。"
section: wiki
topic: tech
order: 19
updated: 2026-12-05
sources:
  - label: "MetaCubeX/mihomo 项目仓库"
    url: "https://github.com/MetaCubeX/mihomo"
  - label: "Mihomo 官方文档"
    url: "https://wiki.metacubex.one/"
  - label: "clash-verge-rev 项目仓库"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
related:
  - "/clients/mihomo/"
  - "/clients/clash-core/"
  - "/wiki/mihomo-vs-gui-client/"
---

「我用的是 Clash」这句话可能指三种不同的东西：最初的 Clash 内核、某个带 Clash 字样的图形客户端，或者一种配置文件格式。理清这层关系，才能判断一份教程或订阅是否适用于自己的软件。

## 内核与界面是两回事

代理内核是实际处理网络连接的程序：读取配置、匹配规则、按协议与节点通信。它通常以命令行方式运行。图形客户端负责界面操作，例如管理订阅、切换节点、开关系统代理，然后把配置交给内核执行。

所以同一个内核可以被多个客户端使用，客户端更新与内核更新也是两条独立的版本线。

## 原版 Clash 的现状

原版内核仓库 Dreamacro/clash 已于 2023 年 11 月删除，现在访问返回 404。第三方开发者 Fndroid 制作的图形客户端 [Clash for Windows](/clients/clash-for-windows/)，其发布仓库 Fndroid/clash_for_windows_pkg 也在同一时期删除，公开记录中的最后版本是 0.20.39，项目已停止维护。本站不提供其安装包。

这里要注意区分：Clash for Windows 是基于内核的图形客户端，与内核作者并不是同一个项目。

## Mihomo 从哪里来

Mihomo 原名 Clash.Meta，是在 Clash 基础上发展出来的分支内核，目前由 MetaCubeX 组织维护，仓库地址是 github.com/MetaCubeX/mihomo ，采用 MIT 许可证。截至 2026-12-05，版本为 v1.19.34（2026-11-11 发布）。

改名之后，旧文章里的「Clash.Meta」「Meta 内核」一般指的就是现在的 Mihomo 这一条线。

## 能力上的主要差异

对普通使用者影响最大的是协议支持：

| 协议 | 原版 Clash 内核 | Mihomo |
| --- | --- | --- |
| Shadowsocks（经典 AEAD） | 支持 | 支持 |
| VMess、Trojan | 支持 | 支持 |
| VLESS、Hysteria2 | 不支持 | 支持 |
| AnyTLS | 不支持 | 较新版本支持 |

这意味着兼容方向并不对称。多数写法传统的 Clash 配置可以在 Mihomo 中使用；反过来，一份使用了 Mihomo 扩展协议或扩展字段的配置，交给原版内核时可能解析失败，或者相应节点无法使用。

## 常见客户端使用什么

- [Clash Verge Rev](/clients/clash-verge-rev/)：支持 Windows、macOS、Linux，使用 Mihomo 内核。截至 2026-12-05 为 v2.5.10。它不是 Clash for Windows 的官方新版。
- Clash Party（原 Mihomo Party）：截至 2026-12-05 为 v2.0.5。
- FlClash：支持 Android、Windows、macOS、Linux，截至 2026-12-05 为 v0.9.5。
- Clash Meta for Android、ClashX Meta：分别面向 Android 与 macOS，由 MetaCubeX 名下仓库发布。
- OpenClash：运行在 OpenWrt 路由系统上的插件。

名称里带 Clash，并不表示这些项目属于同一开发团队，也不表示彼此有官方继承关系。版本号会持续变化，请以各项目的 Releases 页面为准。内核与界面如何搭配，可进一步阅读 [Mihomo 与图形客户端的区别](/wiki/mihomo-vs-gui-client/)。

## 阅读教程和求助时怎么分辨

看到一篇标题写着「Clash 设置方法」的文章，可以先找三条线索：文中提到的客户端名称、发布日期、示例里出现的字段或协议。如果截图是 Clash for Windows 界面，其中的菜单位置不适用于其他客户端；如果示例包含 VLESS 或 Hysteria2 节点，它假定的就是扩展内核。

向他人求助或提交问题时，也应分别写明客户端版本和内核版本。界面相关的问题，例如按钮无响应、订阅列表显示异常，通常应反馈给客户端项目；配置解析、协议连接、规则匹配方面的问题则更接近内核层面。把两者分清，能更快找到对应的文档和问题记录。

## 从旧环境迁移时的注意点

1. 保留原配置的备份，不要直接在唯一副本上修改。
2. 确认新客户端内置的内核版本，遇到未知字段报错时优先核对文档。
3. 订阅链接可能根据客户端标识返回不同格式的内容，导入后检查节点是否完整。
4. 旧客户端里的界面专属设置（例如某些预处理功能）不属于内核配置标准，不应假定能原样带过去。
5. 迁移完成后关闭旧客户端的开机启动，避免两个程序争用端口或系统代理设置。

选择内核相关资料时，建议以仍在维护的官方文档为准。针对原版内核的老教程依然能帮助理解基本概念，但涉及新协议、TUN 或 DNS 的细节，应当以当前使用版本的说明为依据。
