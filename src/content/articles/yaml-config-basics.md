---
title: "Clash YAML 配置文件基础知识"
description: "从缩进、列表、映射讲起，说明 Clash 配置中 proxies、proxy-groups、rules 三大部分如何配合，用虚构示例展示最小结构，并整理常见语法错误的排查顺序与安全修改习惯。"
section: wiki
topic: tech
order: 20
updated: 2026-12-05
sources:
  - label: "YAML 1.2.2 规范"
    url: "https://yaml.org/spec/1.2.2/"
  - label: "Mihomo 官方文档"
    url: "https://wiki.metacubex.one/"
related:
  - "/tools/yaml-check/"
  - "/wiki/clash-and-mihomo-history/"
  - "/subscription/"
---

Clash 类内核用 YAML 文件描述「有哪些节点、怎么分组、什么流量走哪里」。即使平时只靠订阅链接自动下载配置，看懂它的结构也有助于定位导入失败和分流异常。

## YAML 的三条基本规则

**用空格缩进表示层级。** 不能用 Tab。同一层级的内容缩进必须一致。

**映射写作「键: 值」。** 冒号后面要有一个空格。

**列表项以短横线开头。** 短横线后同样需要空格。

```yaml
# 映射
mode: rule

# 列表，列表项内部又是映射
proxies:
  - name: "示例节点"
    type: ss
```

另外，以 `#` 开头的部分是注释。值里含有冒号、井号、星号、方括号等特殊字符时，用引号包起来可以避免被误解析。密码一类的字符串尤其建议加引号，否则纯数字内容可能被当作数值。

## 配置的主要组成

| 键名 | 作用 |
| --- | --- |
| `mixed-port` | 同时接受 HTTP 与 SOCKS 请求的本地端口 |
| `mode` | 运行模式，常见为 `rule`、`global`、`direct` |
| `log-level` | 日志详细程度 |
| `external-controller` | 控制接口监听地址，供界面或面板调用 |
| `proxies` | 节点定义列表 |
| `proxy-groups` | 策略组，决定从哪些节点中选择 |
| `rules` | 分流规则，自上而下匹配 |
| `dns`、`tun` | DNS 处理与虚拟网卡相关设置 |

不同内核支持的字段不完全相同，Mihomo 增加了不少扩展项。

## 一个最小示例

下面全部是虚构占位值，无法实际连接：

```yaml
mixed-port: 7890
mode: rule
log-level: info

proxies:
  - name: "node-a"
    type: ss
    server: server.example.com
    port: 8388
    cipher: aes-256-gcm
    password: "replace-with-your-own"

proxy-groups:
  - name: "PROXY"
    type: select
    proxies:
      - "node-a"
      - DIRECT

rules:
  - DOMAIN-SUFFIX,example.org,PROXY
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - MATCH,DIRECT
```

三部分靠**名称**关联：规则指向策略组名称，策略组列出节点名称。任何一处拼写不一致，内核都会报找不到对应项。

## 策略组与规则怎么理解

常见的策略组类型有 `select`（手动选择）、`url-test`（按延迟测试结果自动选择）、`fallback`（按顺序取可用项）和 `load-balance`（分散到多个节点）。

规则按书写顺序匹配，命中即停止。因此范围小、要求精确的规则应放在前面，兜底的 `MATCH` 必须放在最后。若某网站走向不符合预期，先检查是否被更靠前的规则提前命中，再查看客户端的连接日志确认实际匹配项。

## 用 proxy-providers 引入节点

除了把节点逐个写在 `proxies` 里，还可以用 `proxy-providers` 声明一个节点来源，由内核定期下载。策略组通过 `use` 字段引用它。以下同样是虚构示例：

```yaml
proxy-providers:
  demo-provider:
    type: http
    url: "https://sub.example.com/nodes.yaml"
    path: ./providers/demo.yaml
    interval: 86400

proxy-groups:
  - name: "AUTO"
    type: url-test
    use:
      - demo-provider
    url: "https://test.example.com/generate_204"
    interval: 600
```

`interval` 的单位是秒。`url` 往往带有账号令牌，应按密码对待。测试地址需要换成实际可用的地址，间隔也不宜设得过短。

## 常见错误排查顺序

1. 缩进中混入 Tab，或层级错位。
2. 冒号、短横线后缺少空格。
3. 中文全角冒号、引号混入配置。
4. 同一层级出现重复的键。
5. 节点名称重复，或引用了不存在的名称。
6. 使用了当前内核不支持的协议类型。例如原版内核无法识别 VLESS、Hysteria2、AnyTLS 节点。

语法层面的问题可以用本站的 [YAML 检查工具](/tools/yaml-check/)初步定位。语法通过只说明文件结构合法，字段是否被内核接受仍要看客户端的实际提示。

## 阅读一份陌生配置的顺序

拿到一份很长的配置时，不必从第一行读到最后。可以先看 `rules` 末尾的 `MATCH` 指向哪里，弄清默认流量的去向；再到 `proxy-groups` 中查这个组包含哪些成员；最后按需要回到节点定义。沿着引用关系阅读，比逐行浏览更容易发现问题。

## 安全的修改习惯

订阅下载的配置在下次更新时通常会被覆盖，直接改动容易丢失。优先使用客户端提供的覆写、合并或增强配置功能，具体名称和用法因客户端而异。修改前复制一份备份，一次只改一处，便于回退。

完整配置包含节点地址和密码，不要原样贴到论坛或聊天群求助。分享前删除 `proxies` 中的敏感字段、`proxy-providers` 里的链接以及控制接口的 `secret`。更多注意事项见[保护私人订阅链接](/security/protect-subscription-link/)。如果开放了 `allow-lan` 或把控制接口监听到局域网地址，请确认自己清楚谁能访问它。
