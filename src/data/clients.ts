// 客户端档案。状态与版本号来自 releases.json（GitHub API 核实）；架构依据各项目 2026-12-05 最新发布页的安装包文件名。
import releases from './releases.json';

export type ClientType = 'GUI 客户端' | '代理核心' | '路由器管理组件';
export interface Client {
  slug: string;
  name: string;
  type: ClientType;
  platforms: ('Windows' | 'macOS' | 'Android' | 'Linux' | 'OpenWrt')[];
  arch: string;
  core: string;
  summary: string;
  intro: string[];
  install: string[];
  subscription: string;
  alternatives: string[];
  tutorials: [string, string][];
  history?: string;
}

export const clients: Client[] = [
  {
    slug: 'clash-for-windows', name: 'Clash for Windows', type: 'GUI 客户端', platforms: ['Windows', 'macOS', 'Linux'],
    arch: '历史版本曾提供 x64、ARM64 等构建（原发布页已无法访问，无法逐一复核）',
    core: 'Clash Premium 核心（原版内核，已停更）',
    summary: '原版项目仓库于 2023 年 11 月删除，已停止维护。本页为历史与安全档案，不提供安装包。',
    intro: [
      'Clash for Windows（常简称 CFW）是第三方开发者 Fndroid 发布的图形客户端，使用 Electron 构建，底层调用 Clash 核心。它的名字里带 Windows，但历史上也发布过 macOS 与 Linux 版本。',
      '它之所以长期被大量中文用户使用，是因为把配置导入、策略组切换、系统代理开关、日志查看这些操作集中在一个界面里，降低了直接编写配置文件的门槛。许多机场教程也以它的菜单名称（Profiles、Proxies、General）编写，至今仍在网络上流传。',
      '2023 年 11 月，原仓库与其依赖的 Clash 核心仓库先后从 GitHub 删除。公开记录中最后的版本号为 0.20.39。此后不存在任何由原作者发布的更新，也不存在可核实的原版官网。',
    ],
    install: [
      '本站不提供、不托管、也不链接任何 Clash for Windows 安装包：原始发布源已消失，第三方镜像的文件无法与原始发布做可信比对。',
      '搜索结果中自称「Clash for Windows 官网」「2027 最新版」「汉化增强版」的站点均无法证明与原作者有关。',
      '如果电脑上仍运行着旧版本，请注意它不再获得安全修复，也无法支持 VLESS、Hysteria2、AnyTLS 等后续协议。',
    ],
    subscription: '只能解析原版 Clash 核心支持的配置与协议（如 Shadowsocks 经典 AEAD 加密、VMess、Trojan）。含 VLESS、Hysteria2、AnyTLS 节点的订阅无法按预期工作。',
    alternatives: ['clash-verge-rev', 'clash-party', 'flclash'],
    tutorials: [['/tutorials/what-is-clash-for-windows/', 'Clash for Windows 是什么'], ['/tutorials/after-cfw-discontinued/', '停止维护后如何选择客户端'], ['/security/cfw-old-versions-safety/', '历史版本安全注意事项']],
    history: '最后公开版本号 0.20.39；原仓库当前返回 HTTP 404。',
  },
  {
    slug: 'clash-verge-rev', name: 'Clash Verge Rev', type: 'GUI 客户端', platforms: ['Windows', 'macOS', 'Linux'],
    arch: 'Windows x64 / ARM64；macOS x64 / Apple 芯片；Linux amd64 / arm64 / armhf', core: 'Mihomo',
    summary: '基于 Tauri 的跨平台桌面客户端，使用 Mihomo 核心，仍在持续发布版本。',
    intro: [
      'Clash Verge Rev 是一个由社区维护的桌面图形客户端，项目起点是已归档的 Clash Verge，之后独立持续开发。',
      '它不是 Clash for Windows 的官方续作：开发团队、代码基础与内核都不同。把它称作「CFW 新版」是不准确的。',
      '界面包含订阅（配置）管理、代理组切换、连接与日志、规则查看、系统代理与 TUN 开关等，适合希望在 Windows、macOS、Linux 上使用统一界面的用户。',
    ],
    install: [
      'Windows 提供安装程序，另有内置固定版本 WebView2 的安装包，适合系统缺少 WebView2 运行时的环境。',
      '只从项目 GitHub Releases 页面下载，并按处理器架构选择 x64 或 arm64 文件。',
      'TUN 模式需要额外的系统权限，开启前先确认系统代理模式能否满足需求。',
    ],
    subscription: '使用 Mihomo 核心，可解析 Clash 格式订阅及 VLESS、Hysteria2、AnyTLS 等 Mihomo 支持的协议；某个机场订阅能否使用仍取决于服务商提供的格式。',
    alternatives: ['clash-party', 'flclash'],
    tutorials: [['/tutorials/cfw-vs-clash-verge-rev/', '与 Clash for Windows 的区别'], ['/tutorials/clash-verge-rev-vs-flclash/', '与 FlClash 的比较'], ['/tutorials/windows-11-clash-client/', 'Windows 11 客户端选择']],
  },
  {
    slug: 'clash-verge', name: 'Clash Verge（历史版本）', type: 'GUI 客户端', platforms: ['Windows', 'macOS', 'Linux'],
    arch: '历史发布包含多种桌面架构，以归档仓库发布页为准', core: 'Clash / Clash.Meta（随版本而异）',
    summary: '原版 Clash Verge 仓库已归档（只读），最后版本 v1.3.8。',
    intro: ['Clash Verge 是基于 Tauri 的早期 Clash 图形客户端。其仓库 zzzgydi/clash-verge 目前为归档状态，代码与历史发布仍可查看，但不会再有更新。', '名称相近的 Clash Verge Rev 是另一个仍在维护的项目，下载时请核对仓库所有者。'],
    install: ['归档软件不再获得漏洞修复，不建议新装。', '如需研究历史版本，请只从归档仓库的 Releases 页面获取。'],
    subscription: '协议支持停留在最后版本所带核心的能力范围，新协议不保证可用。',
    alternatives: ['clash-verge-rev', 'clash-party'], tutorials: [['/security/verify-github-project/', '如何辨别真实项目地址']],
    history: '最后版本 v1.3.8（2023-10-30）。',
  },
  {
    slug: 'clash-party', name: 'Clash Party（原 Mihomo Party）', type: 'GUI 客户端', platforms: ['Windows', 'macOS', 'Linux'],
    arch: 'Windows x64 / ARM64 / ia32；macOS x64 / ARM64；Linux x64 / ARM64（另有 Win7 与 Catalina 专用包）', core: 'Mihomo',
    summary: 'Mihomo Party 更名而来的 Electron 桌面客户端，旧仓库地址会跳转到新名称。',
    intro: ['该项目原名 Mihomo Party，现仓库为 mihomo-party-org/clash-party。访问旧地址会被 GitHub 自动重定向，发布页中同时保留新旧两套文件名。', '它是使用 Mihomo 核心的图形界面，与 Clash for Windows、Clash Verge Rev 均无隶属关系。'],
    install: ['按系统与架构选择安装版或便携版。', '发布页为多数文件附带 .sha256 文件，可用于核对下载完整性。', 'Windows 7 与旧版 macOS 请使用带 win7、catalina 字样的专用包。'],
    subscription: '使用 Mihomo 核心，支持 Clash 格式订阅及 Mihomo 支持的协议。',
    alternatives: ['clash-verge-rev', 'flclash'], tutorials: [['/security/sha256-verification/', '核对 SHA-256'], ['/wiki/mihomo-vs-gui-client/', '核心与客户端的区别']],
  },
  {
    slug: 'flclash', name: 'FlClash', type: 'GUI 客户端', platforms: ['Android', 'Windows', 'macOS', 'Linux'],
    arch: 'Android arm64 / armv7 / amd64；Windows amd64 / arm64；macOS amd64 / arm64；Linux amd64 / arm64', core: 'ClashMeta（Mihomo）',
    summary: '覆盖手机与桌面的开源客户端，仓库已从 chen08209 迁移到 concord-net。',
    intro: ['FlClash 是基于 ClashMeta 的多平台代理客户端。原仓库地址 chen08209/FlClash 目前跳转到 concord-net/FlClash。', '它的特点是同一套界面覆盖 Android 与三大桌面系统，适合在多种设备间保持一致操作习惯的用户。'],
    install: ['发布页提供 SHA256SUMS 清单文件。', '文件名带 dev 的构建为开发渠道，日常使用请选择不带 dev 的正式版本。'],
    subscription: '支持 Clash 格式订阅；具体机场能否导入取决于服务商是否提供订阅及其格式。',
    alternatives: ['clash-verge-rev', 'clash-meta-for-android'], tutorials: [['/tutorials/clash-verge-rev-vs-flclash/', '与 Clash Verge Rev 的比较'], ['/tutorials/android-clash-clients/', 'Android 客户端选择']],
  },
  {
    slug: 'clash-for-android', name: 'Clash for Android（历史版本）', type: 'GUI 客户端', platforms: ['Android'],
    arch: '原发布页已无法访问', core: '原版 Clash 核心',
    summary: '原仓库 Kr328/ClashForAndroid 当前返回 404，已无可信的原始发布源。',
    intro: ['Clash for Android 曾是常见的安卓图形客户端。原仓库已无法访问，网络上流传的 APK 无法与原始发布进行比对。', '它与仍在维护的 Clash Meta for Android 是两个不同的项目。'],
    install: ['不建议安装来源不明的历史 APK，Android 应用一旦被二次打包很难从外观辨认。'],
    subscription: '仅支持原版内核协议。', alternatives: ['clash-meta-for-android', 'flclash'], tutorials: [['/security/unknown-installer-risk/', '来源不明安装包的风险']],
    history: '原仓库当前返回 HTTP 404。',
  },
  {
    slug: 'clash-meta-for-android', name: 'Clash Meta for Android', type: 'GUI 客户端', platforms: ['Android'],
    arch: 'arm64-v8a / armeabi-v7a / x86 / x86_64 / universal', core: 'Mihomo（Clash.Meta）',
    summary: 'MetaCubeX 组织维护的 Android 图形客户端。',
    intro: ['Clash Meta for Android（常缩写 CMFA）由 MetaCubeX 组织维护，是搭载 Mihomo 核心的 Android 客户端。'],
    install: ['多数近年手机使用 arm64-v8a 包；不确定架构时可选 universal 包。', 'Android 安装外部 APK 需要临时授予安装权限，装完后建议关闭。'],
    subscription: '支持 Clash 格式订阅与 Mihomo 协议。', alternatives: ['flclash'], tutorials: [['/tutorials/android-clash-clients/', 'Android 客户端选择指南']],
  },
  {
    slug: 'mihomo', name: 'Mihomo 核心', type: '代理核心', platforms: ['Windows', 'macOS', 'Linux', 'Android', 'OpenWrt'],
    arch: '发布页提供多种操作系统与处理器架构的二进制文件', core: '自身即核心（原 Clash.Meta）',
    summary: '代理核心而非图形软件，是多数现役 Clash 系客户端的底层。',
    intro: ['Mihomo 是原 Clash.Meta 项目的现名，由 MetaCubeX 组织维护。它负责读取配置、建立代理连接和执行分流规则，本身没有面向新手的图形界面。', '普通用户通常通过 Clash Verge Rev、Clash Party、FlClash 等图形客户端间接使用它。'],
    install: ['直接使用核心需要自行编写 YAML 配置并管理进程。', '按系统和 CPU 架构选择文件，x86-64 还区分指令集级别，老处理器请阅读发布说明。'],
    subscription: '支持 Clash 格式配置，并扩展了 VLESS、Hysteria2、AnyTLS 等协议。支持 Mihomo 不代表支持原版 Clash for Windows。',
    alternatives: ['clash-verge-rev'], tutorials: [['/wiki/clash-and-mihomo-history/', 'Clash 与 Mihomo 的关系'], ['/wiki/yaml-config-basics/', 'YAML 配置基础']],
  },
  {
    slug: 'clash-core', name: 'Clash 原版核心', type: '代理核心', platforms: ['Windows', 'macOS', 'Linux'],
    arch: '原发布页已无法访问', core: '自身即核心',
    summary: '原仓库 Dreamacro/clash 于 2023 年 11 月删除。',
    intro: ['Clash 原版核心是整个生态的起点，定义了广泛沿用的 YAML 配置结构与基于规则的分流方式。', '原仓库目前返回 404，不再维护。现役项目主要基于 Mihomo。'],
    install: ['不建议新部署原版核心。'], subscription: '支持 Shadowsocks、VMess、Trojan 等协议，不支持 VLESS、Hysteria2、AnyTLS。',
    alternatives: ['mihomo'], tutorials: [['/wiki/clash-and-mihomo-history/', 'Clash 与 Mihomo 的关系']], history: '原仓库当前返回 HTTP 404。',
  },
  {
    slug: 'openclash', name: 'OpenClash', type: '路由器管理组件', platforms: ['OpenWrt'],
    arch: '以 LuCI 插件包（ipk / apk）发布，另需匹配路由器架构的核心', core: 'Mihomo 等（在插件内管理）',
    summary: '运行在 OpenWrt 路由器上的 Clash 管理插件，不是电脑端软件。',
    intro: ['OpenClash 是 OpenWrt 的 LuCI 插件，用网页界面管理运行在路由器上的 Clash 系核心。它与桌面 GUI 客户端属于不同类别。'],
    install: ['安装前确认固件版本、剩余存储空间与 CPU 架构。', '改动路由器网络前先备份配置，避免全屋断网后无法恢复。'],
    subscription: '支持 Clash 格式订阅；路由器上使用时请确认套餐设备政策。', alternatives: ['mihomo'], tutorials: [['/wiki/system-proxy-vs-tun/', '系统代理与 TUN']],
  },
  {
    slug: 'clashx', name: 'ClashX（历史版本）', type: 'GUI 客户端', platforms: ['macOS'],
    arch: '原发布页已无法访问', core: '原版 Clash 核心',
    summary: '原仓库 yichengchen/clashX 当前返回 404。',
    intro: ['ClashX 是曾广泛使用的 macOS 菜单栏客户端。原仓库已无法访问。', 'ClashX Meta 是另一个仍在发布版本的项目。'],
    install: ['不建议从第三方网盘获取历史 DMG。'], subscription: '仅支持原版内核协议。',
    alternatives: ['clashx-meta', 'clash-verge-rev'], tutorials: [['/tutorials/macos-intel-vs-apple-silicon/', 'macOS 客户端选择']], history: '原仓库当前返回 HTTP 404。',
  },
  {
    slug: 'clashx-meta', name: 'ClashX Meta', type: 'GUI 客户端', platforms: ['macOS'],
    arch: '发布页提供单一压缩包 ClashX.Meta.zip', core: 'Mihomo（Clash.Meta）',
    summary: '使用 Mihomo 核心的 macOS 菜单栏客户端。',
    intro: ['ClashX Meta 由 MetaCubeX 组织维护，延续菜单栏操作方式，底层换为 Mihomo 核心。'],
    install: ['从项目 Releases 下载后解压放入「应用程序」。', '系统安全提示出现时先核对下载来源，不要盲目绕过。'],
    subscription: '支持 Clash 格式订阅与 Mihomo 协议。', alternatives: ['clash-verge-rev', 'clash-party'], tutorials: [['/tutorials/macos-intel-vs-apple-silicon/', 'macOS 客户端选择']],
  },
];

export type Release = {
  repo: string; status: 'active' | 'archived' | 'removed'; checkedAt: string; pushedAt?: string; license?: string;
  stable?: { tag: string; date: string } | null; prerelease?: { tag: string; date: string } | null; recent?: string[][];
};
export const releaseOf = (slug: string) => (releases.projects as unknown as Record<string, Release>)[slug];
export const releasesCheckedAt = releases.checkedAt;
export const STATUS = { active: '持续发布中', archived: '仓库已归档', removed: '原仓库已不可访问' } as const;
export const repoUrl = (r: Release) => `https://github.com/${r.repo}`;
export const clientBySlug = (s: string) => clients.find((c) => c.slug === s)!;
