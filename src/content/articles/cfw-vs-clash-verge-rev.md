---
title: "Clash for Windows 与 Clash Verge Rev 有什么区别"
description: "从开发团队、技术框架、代理内核、协议支持、维护状态和配置迁移六个角度对比 Clash for Windows 与 Clash Verge Rev，帮助老用户判断换用时哪些习惯需要调整。"
section: tutorials
topic: cfw
order: 4
updated: 2026-12-05
sources:
  - label: "Clash Verge Rev 仓库"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
  - label: "原版 Clash Verge 仓库（已归档）"
    url: "https://github.com/zzzgydi/clash-verge"
  - label: "Mihomo 核心仓库"
    url: "https://github.com/MetaCubeX/mihomo"
related:
  - "/clients/clash-verge-rev/"
  - "/clients/clash-for-windows/"
  - "/tutorials/after-cfw-discontinued/"
---
## 结论先说

两者都是把代理内核包装成图形界面的客户端，也都围绕 Clash 风格的 YAML 配置工作。但它们是两个独立项目：开发者不同、技术框架不同、内核不同，维护状态也完全不同。Clash Verge Rev 并不是 Clash for Windows 的官方新版。

## 总体对照

| 对比项 | Clash for Windows | Clash Verge Rev |
| --- | --- | --- |
| 开发者 | 第三方开发者 Fndroid | clash-verge-rev 社区团队，与前者不同 |
| 界面框架 | Electron | Tauri |
| 代理内核 | Clash（Premium） | Mihomo |
| 桌面平台 | 以 Windows 使用场景最为人熟知 | Windows、macOS、Linux |
| 问题反馈渠道 | 原仓库已无法访问 | 项目 GitHub 仓库 |
| 维护状态 | 已停止维护，原仓库 404 | 仍在发布版本 |
| 版本参考（截至 2026-12-05） | 公开记录最后为 0.20.39 | 稳定版 v2.5.10（2026-11-03） |

## 名称容易混淆：还有一个 Clash Verge

搜索时常见三个相近的名字。原版 Clash Verge 来自 zzzgydi/clash-verge，仓库已经归档，最后版本是 v1.3.8（2023-10-30）。Clash Verge Rev 是在此之后由另一个团队继续开发的分支项目。如果某个页面给你的版本停在 1.x，那很可能是归档的旧项目，可以对照 [Clash Verge 页面](/clients/clash-verge/) 区分。

## 内核差异带来的实际影响

内核决定了「配置里的节点能不能被理解」，这是换用时感受最明显的部分。

### 协议支持

原版 Clash 内核支持经典 AEAD 加密的 Shadowsocks、VMess、Trojan 等，不支持 VLESS、Hysteria2、AnyTLS。Shadowsocks 2022 系列加密也不能假定原版 CFW 可用。

Clash Verge Rev 使用的 Mihomo 内核在协议和规则方面做了扩展。具体某个节点能否使用，仍要看你安装版本所带的内核以及服务端参数是否匹配。

### 配置兼容是单向的

多数常规的 Clash 配置可以被 Mihomo 读取。但使用了 Mihomo 扩展字段的配置，放回 CFW 往往无法加载。因此「在新客户端上能用的订阅」并不能推出「在 CFW 上也能用」。

## 操作习惯上要重新适应的地方

### 配置预处理

CFW 老用户常用 Parsers 和 Mixin 修改订阅内容。Clash Verge Rev 有自己的配置增强机制，写法和生效顺序并不相同。迁移时应当先搞清原有脚本想达到什么效果，例如「追加一条规则」或「改写某个策略组」，再按新机制重新实现。

### 系统权限

两者都区分系统代理与 TUN。开启 TUN 通常需要安装系统服务或授予管理员权限。从 CFW 切换前，应先关闭旧程序的 TUN 与服务，避免两套虚拟网卡和路由设置互相干扰。

### 界面布局

菜单名称、设置项位置会有差别。找不到某个开关时，优先查阅项目仓库的说明和对应版本的更新记录，而不是套用旧版 CFW 截图教程。

## 迁移时可以带走什么

- **订阅链接**：一般可以直接重新导入，由新客户端下载。
- **自写规则**：规则语法大体通用，但要逐条核对是否生效。
- **端口习惯**：如果其他软件里手动填过代理端口，换客户端后需要核对端口号是否一致。
- **不宜直接复制**：程序目录、缓存数据和 CFW 专有的预处理脚本。

建议保留一份迁移前的备份，直到确认日常使用的场景全部正常。

## 换用后的验证方法

导入订阅后，不要只看界面是否正常，建议依次确认以下几点：

1. 节点数量与服务方说明是否大致一致，有没有整组缺失。
2. 规则模式下，需要直连和需要代理的网站是否走了预期的策略组，可以在连接列表中查看命中的规则。
3. 关闭系统代理并退出客户端后，浏览器能否照常直接联网。
4. 手动更新一次订阅，检查自己追加的规则是否仍然存在。
5. 重启电脑后，开机启动和代理状态是否符合设置。

任何一项不符合预期时，先查看日志，再决定是调整配置还是向项目反馈。

## 应该换吗

对大多数仍在寻找可维护方案的 Windows 用户来说，继续依赖停止维护的软件并无长期优势。Clash Verge Rev 是常见候选之一，但并非唯一选项，Clash Party 和 FlClash 也值得按需求比较，见 [客户端对比](/compare/clients/)。如果你的电脑是 Windows 11，还可以参考 [Windows 11 客户端选择](/tutorials/windows-11-clash-client/)。

下载任何版本时，请从项目自己的 GitHub 发布页进入，并留意版本号会随时间变化。
