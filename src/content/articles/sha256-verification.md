---
title: "如何核对安装包的 SHA-256 校验值"
description: "分别给出 Windows、macOS、Linux 计算 SHA-256 的命令和比对方法，说明校验值应从哪里获取、结果不一致时怎么处理，并解释哈希一致能证明什么、不能证明什么。"
section: security
topic: safety
order: 27
updated: 2026-12-05
sources:
  - label: "Microsoft Learn：Get-FileHash"
    url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash"
  - label: "MetaCubeX/mihomo 项目仓库"
    url: "https://github.com/MetaCubeX/mihomo"
related:
  - "/tools/sha256/"
  - "/security/verify-github-project/"
  - "/security/unknown-installer-risk/"
---

SHA-256 是一种哈希算法：对任意文件计算出一个固定长度的结果，通常写成 64 个十六进制字符。文件内容只要发生变化，结果就会明显不同。用它可以判断手上的文件与发布方描述的文件是否一致。

## 先找到可信的参照值

没有参照值，计算出来的结果没有意义。参照值应当来自项目的正式发布渠道，例如 GitHub Releases 页面的资源信息、发布说明，或随版本附带的校验文件。

请注意：从某个转载页面同时下载安装包和它给出的哈希值，两者自然一致，这并不能增加可信度。先按[辨别真实项目地址](/security/verify-github-project/)确认来源。不是每个项目的每个版本都提供校验值，找不到时不要用别处抄来的数字代替。

## Windows

打开 PowerShell，执行（路径替换为实际文件）：

```powershell
Get-FileHash -Algorithm SHA256 "$env:USERPROFILE\Downloads\example-setup.exe"
```

输出中的 `Hash` 字段就是结果。直接比较两个字符串可以避免肉眼看错：

```powershell
(Get-FileHash -Algorithm SHA256 ".\example-setup.exe").Hash -eq "把官方给出的64位值粘贴在这里"
```

返回 `True` 表示一致。PowerShell 的 `-eq` 比较字符串时不区分大小写，十六进制大小写差异不影响结果。

## macOS

在终端中执行：

```bash
shasum -a 256 ~/Downloads/example.dmg
```

## Linux

```bash
sha256sum ~/Downloads/example.AppImage
```

如果发布方提供了校验文件（常见格式是每行「哈希值、两个空格、文件名」），把它与安装包放在同一目录后可以直接验证：

```bash
sha256sum -c SHA256SUMS --ignore-missing
```

文件名以实际发布内容为准。输出 `OK` 表示该文件匹配。

## 浏览器内计算

不熟悉命令行时，可以使用本站的 [SHA-256 工具](/tools/sha256/)，它在浏览器本地完成计算。得到结果后仍需与官方参照值比对。

## 比对时的细节

- 比较完整的 64 个字符，不要只看开头和结尾几位就下结论。
- 复制参照值时注意不要带上前缀（例如 `sha256:`）、多余空格或换行。
- 路径中含有空格或中文时，给路径加引号，避免命令找错文件。
- 压缩包与解压出来的程序是两个不同的文件，哈希不同。发布方给的是哪一个的值，就对哪一个计算。
- 不需要为了计算哈希而打开或运行文件，应当在运行之前完成校验。

## 结果不一致怎么办

按顺序排查：

1. 确认比较的是同一版本、同一系统、同一处理器架构的文件。这是最常见的原因，例如拿 ARM64 的值去比 x64 的包。
2. 确认下载已经完成，没有中断或被下载工具改名混淆。
3. 确认用的算法是 SHA-256，而不是 MD5、SHA-1 或 SHA-512。
4. 删除文件，从正式发布页重新下载后再算一次。
5. 仍然不一致就不要运行，可以在项目的问题页面查看是否有人报告，或者等待维护者说明。

还应注意参照值的时效：同一版本号的附件偶尔可能被重新上传，以发布页当前信息和发布说明为准。

## 哈希一致意味着什么

| 能说明 | 不能说明 |
| --- | --- |
| 文件与给出该校验值的版本内容一致 | 软件通过了恶意软件检测 |
| 下载过程没有造成损坏 | 软件没有安全缺陷 |
| 文件在传输中未被替换（前提是参照值来源可信） | 发布者本身值得信任 |

换句话说，校验解决的是「是不是同一个文件」，不是「这个文件好不好」。如果仿冒站点从一开始就发布了有问题的程序并附上对应哈希，校验照样会通过。因此它应与来源确认、系统安全提示和良好的使用习惯结合起来，相关风险见[不要随意下载来源不明的安装包](/security/unknown-installer-risk/)。

如果通过邮件或聊天工具把安装包转给自己的另一台设备，到达后也可以再算一次，确认传递过程中拿到的仍是同一个文件。

养成顺手的流程很简单：确认仓库、下载文件、计算哈希、比对一致、再安装。更新版本时重复一次即可。
