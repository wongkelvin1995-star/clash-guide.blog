# 客户端来源核实记录

方法：GitHub REST API，核实日期 2026-12-05；之后可用 `npm run sync:releases` 更新 `src/data/releases.json`。支持架构依据当日最新发布页的安装包文件名。

| 档案 | 类型 | 仓库 | 结果 | 稳定版 |
|---|---|---|---|---|
| Clash for Windows | GUI | Fndroid/clash_for_windows_pkg | 404 | — |
| Clash Verge Rev | GUI | clash-verge-rev/clash-verge-rev | 活跃 | v2.5.10（2026-11-03） |
| Clash Verge | GUI | zzzgydi/clash-verge | 已归档 | v1.3.8（2023-10-30） |
| Clash Party | GUI | mihomo-party-org/clash-party（mihomo-party 跳转至此） | 活跃 | v2.0.5（2026-11-20） |
| FlClash | GUI | concord-net/FlClash（chen08209/FlClash 跳转至此） | 活跃 | v0.9.5（2026-11-26） |
| Clash for Android | GUI | Kr328/ClashForAndroid | 404 | — |
| Clash Meta for Android | GUI | MetaCubeX/ClashMetaForAndroid | 活跃 | v2.11.37（2026-11-11） |
| Mihomo | 核心 | MetaCubeX/mihomo | 活跃 | v1.19.34（2026-11-11） |
| Clash 原版核心 | 核心 | Dreamacro/clash | 404 | — |
| OpenClash | 路由器组件 | vernesong/OpenClash | 活跃 | v0.48.002（2026-10-12） |
| ClashX | GUI | yichengchen/clashX | 404 | — |
| ClashX Meta | GUI | MetaCubeX/ClashX.Meta | 活跃 | v1.4.48（2026-11-13） |

## 未经本次 API 核实、依据通用技术知识的内容（建议抽查）

- CFW 最后版本号 0.20.39、2023 年 11 月删除时间（本次只核实到当前返回 404）。
- 原版 Clash 内核的协议支持范围（不支持 VLESS、Hysteria2、AnyTLS）。
- 文章中的界面菜单名称、系统设置路径、Windows on ARM 与 macOS 细节、YAML / TUN / DNS 配置示例、AnyTLS 设计说明、Shadowsocks 2022 要求。

非推广类外链（GitHub、文档站等）在构建后做过一次 HTTP 检查，当时 60 个全部返回正常；此后版本同步新增的发布标签链接未复查。
