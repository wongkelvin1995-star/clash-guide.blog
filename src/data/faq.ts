import { getAirports, CATEGORY, cfwCompatible, needsMihomo, NOTICE_2026_11 } from '../lib/airports';

export type Faq = { q: string; a: string; group: string; link?: [string, string] };

const list = getAirports();
const names = (f: (x: (typeof list)[number]) => boolean) => list.filter(f).map((x) => x.name).join('、');

export const faqs: Faq[] = ([
  ['Clash for Windows', 'Clash for Windows 是什么？', '它是第三方开发者 Fndroid 发布的一款图形代理客户端，把配置导入、节点切换、系统代理和日志集中在一个界面里，底层调用 Clash 核心。软件本身不提供任何节点。', '/clients/clash-for-windows/', '历史档案'],
  ['Clash for Windows', 'Clash for Windows 是否仍在更新？', '不再更新。原项目仓库在 2023 年 11 月删除，本站 2026-12-05 复核时仍返回 404。公开记录中最后的版本号是 0.20.39，不存在原版的“2027 最新版”。', '/tutorials/after-cfw-discontinued/', '停更后怎么选'],
  ['Clash for Windows', '原版 Clash for Windows 官网在哪里？', '目前没有可核实的原版官网。原发布渠道是 GitHub 仓库，该仓库已不可访问。自称官网或中文官网的站点无法证明与原作者有关，本站也不是官方网站。', '/security/cfw-chinese-resources-sources/', '来源辨认'],
  ['Clash for Windows', 'Clash for Windows 是否收费？', '原版软件当年是免费发布的。如果有人向你出售“正版授权”“激活码”或付费安装包，应当视为风险信号。机场套餐费用与客户端软件无关。'],
  ['Clash for Windows', 'Clash for Windows 是否自带节点？', '不自带。客户端只负责按配置建立连接，节点来自你自己搭建的服务器或所购买服务商提供的订阅。'],
  ['Clash for Windows', 'Clash 和 Clash for Windows 有什么区别？', 'Clash 原本指代理核心（负责连接与分流规则），Clash for Windows 是包在核心外面的图形界面。口语中的“Clash”还常泛指整个客户端生态。', '/wiki/clash-and-mihomo-history/', '生态关系'],
  ['客户端', 'Clash Verge Rev 是什么？', '一个社区维护的跨平台桌面客户端，支持 Windows、macOS 和 Linux，使用 Mihomo 核心。截至 2026-12-05，最新稳定版为 v2.5.10。', '/clients/clash-verge-rev/', '客户端档案'],
  ['客户端', 'Mihomo 是什么？', 'Mihomo 是原 Clash.Meta 项目的现名，是一个代理核心，不是图形软件。多数现役 Clash 系客户端基于它构建。', '/clients/mihomo/', 'Mihomo 档案'],
  ['客户端', 'Clash Verge Rev 是原版 CFW 的官方新版吗？', '不是。两者的开发团队、代码和内核都不同。可以把它当作替代软件之一，但不能称为 Clash for Windows 的官方更新版本。', '/tutorials/cfw-vs-clash-verge-rev/', '区别说明'],
  ['客户端', 'Windows 11 可以使用哪些 Clash 客户端？', '仍在发布版本的选择包括 Clash Verge Rev、Clash Party 和 FlClash。三者都在最新发布页提供 Windows x64 与 ARM64 构建。', '/download/windows/', 'Windows 指南'],
  ['客户端', 'x64 与 ARM64 如何区分？', '在 Windows 打开“设置 → 系统 → 关于”，查看“系统类型”。显示基于 x64 的处理器选 x64 安装包，显示基于 ARM 的处理器选 ARM64 安装包。', '/tutorials/windows-x64-vs-arm64/', '详细说明'],
  ['客户端', 'macOS 应如何选择客户端版本？', '在“关于本机”查看芯片：Apple M 系列选 arm64（aarch64）版本，Intel 处理器选 x64（amd64）版本。', '/tutorials/macos-intel-vs-apple-silicon/', 'macOS 指南'],
  ['客户端', 'Android 是否支持 Clash 系客户端？', '支持。仍在发布版本的有 Clash Meta for Android 与 FlClash。旧的 Clash for Android 原仓库已不可访问。', '/download/android/', 'Android 指南'],
  ['安全', '如何辨认 GitHub 原始项目？', '核对仓库的“所有者/仓库名”是否与可信资料一致，查看提交历史、发布记录和归档标记，不要只看 Star 数或页面外观。', '/security/verify-github-project/', '辨认方法'],
  ['安全', '软件历史版本应该如何理解？', '历史版本代表过去某一时间点的功能，不再获得漏洞修复，也可能无法支持新协议。归档只读不等于安全可用。', '/security/cfw-old-versions-safety/', '历史版本注意事项'],
  ['安全', '为什么不建议使用来源不明的安装包？', '代理客户端能接触系统网络设置，TUN 模式还需要较高权限。二次打包的安装包可能植入额外程序，且很难从界面上发现。', '/security/unknown-installer-risk/', '风险说明'],
  ['安全', '软件 SHA-256 校验值有什么作用？', '用于确认你拿到的文件与发布方给出校验值时的文件一致。哈希一致不代表软件经过恶意软件检测；校验值本身也必须来自可信来源。', '/tools/sha256/', '本地校验工具'],
  ['机场与订阅', 'Clash 机场是什么？', '“机场”是对提供代理节点订阅服务商的俗称。支持 Clash 通常指它能提供可导入 Clash 系客户端的订阅，但具体条件各家不同。', '/tutorials/what-is-clash-airport/', '概念说明'],
  ['机场与订阅', 'Clash 软件与机场服务有什么区别？', '软件是运行在你设备上的客户端或核心；机场是另行付费的节点服务。客户端项目不销售节点，机场也不代表任何客户端项目。'],
  ['机场与订阅', '本站推荐机场为什么需要进行兼容性核实？', '“可导入 Clash”并没有说明是哪一种内核。VLESS、Hysteria2 等协议原版 Clash for Windows 无法使用，所以本站把资料原文、协议层面判断和未核实项分开标注。', '/airports/cfw-compatible/', '核实现状'],
  ['机场与订阅', '什么是 A 类机场？', `${CATEGORY.A.copy} 当前资料中的 A 类机场：${names((x) => x.category === 'A')}。`, '/airports/category-a/', 'A 类目录'],
  ['机场与订阅', '什么是 B 类机场？', `${CATEGORY.B.copy} 当前资料中的 B 类机场：${names((x) => x.category === 'B')}。`, '/airports/category-b/', 'B 类目录'],
  ['机场与订阅', 'A 类机场是否比 B 类机场更好？', '不是。A 类与 B 类只区分客服协助方式和订阅获取方式，与速度、稳定性和价格没有对应关系。', '/tutorials/airport-category-a-vs-b/', '分类解释'],
  ['机场与订阅', '购买 A 类机场后需要做什么？', '确认购买的套餐适用后联系该机场客服，按照其指引开通并导入第三方客户端。也可以直接使用该机场的官方客户端登录账号。'],
  ['机场与订阅', 'B 类机场为什么需要联系客服？', '这些机场的资料写明订阅链接不在用户中心直接显示，需要向客服获取对应链接。资料同时提醒链接不要外传。具体原因以各品牌说明为准。', '/tutorials/why-subscription-via-support/', '延伸说明'],
  ['机场与订阅', '所有套餐都提供 Clash 订阅链接吗？', '不能这样假定。例如灵动云资料提到订阅链接申请渠道针对符合条件的高流量套餐；其他机场资料虽未列出档位限制，付款前仍应向客服确认。', '/subscription/', '订阅指南'],
  ['机场与订阅', '购买前如何确认订阅获取条件？', `向客服问清四件事：所选套餐能否开通、订阅格式、适用的客户端与协议、开通方式。另请注意：${NOTICE_2026_11}`, '/tutorials/before-buying-subscription-conditions/', '确认清单'],
  ['机场与订阅', '为什么部分机场限制第三方订阅？', '站长提供的官网客户端说明列出的理由包括降低订阅接口暴露风险、减少配置差异造成的故障、方便统一维护。这是服务方的说法，本站未独立核实。', '/subscription/', '订阅指南'],
  ['机场与订阅', '支持 Mihomo 是否等于支持原版 CFW？', `不等于。Mihomo 支持的协议多于原版内核。目前明确写出支持原版 Clash for Windows 的机场资料为 ${list.filter(cfwCompatible).length} 份。`, '/airports/cfw-compatible/', '兼容性核实'],
  ['技术', 'Shadowsocks 是否一定兼容所有客户端？', '不一定。不同内核支持的加密方式和插件不同，较新的 Shadowsocks 2022 系列加密不能假定原版内核支持。', '/wiki/shadowsocks-compatibility/', 'Shadowsocks 说明'],
  ['技术', 'AnyTLS 是否适用于原版 CFW？', '不适用。AnyTLS 出现在原版内核停止维护之后，需要支持它的现代内核，例如较新版本的 Mihomo。', '/wiki/anytls-compatibility/', 'AnyTLS 说明'],
  ['技术', '什么是 YAML 配置文件？', 'YAML 是一种用缩进表达层级的文本格式。Clash 系软件用它描述代理节点、策略组、分流规则和端口等设置。', '/wiki/yaml-config-basics/', 'YAML 基础'],
  ['技术', '什么是订阅链接？', '订阅链接是服务商提供的一个地址，客户端访问它可以下载并定期更新节点配置。地址中通常带有识别账户的令牌。'],
  ['安全', '为什么订阅链接不能公开分享？', '拿到链接的人通常可以直接使用你的流量，还可能导致账户受限。不要把它贴到群聊、论坛、截图或在线转换网站。', '/security/protect-subscription-link/', '保护方法'],
  ['套餐与测试', '如何理解机场套餐的流量额度？', '先看计量周期：周期套餐通常按月重置且不结转；不限时流量包用完为止；年付小包多为每 30 天刷新固定额度。再看节点是否有倍率。', '/compare/airports/', '套餐对比'],
  ['套餐与测试', '年付折算月均价是什么意思？', '把年付总额除以 12 得到的参考值，用来比较成本。它不能按月支付，下单时需要一次性付清年付金额。', '/tools/cost-calculator/', '成本计算器'],
  ['套餐与测试', '机场延迟低是否代表下载速度快？', '不代表。延迟反映一次往返所需时间，下载速度还受节点带宽、负载、你的本地网络和目标服务器影响。', '/tutorials/read-latency-test/', '如何读测试结果'],
  ['套餐与测试', '本站机场测速资料来自哪里？', '全部来自站长提供的资料，其中包括节点延迟实测图、站长实测记录和品牌方提供的测速。每条记录标注来源与时间，品牌方数据与站长数据分开呈现；本站没有自动实时检测。', '/lab/', '测试实验室'],
  ['关于本站', '本站是否为 Clash 官方网站？', '不是。Clash 指南是独立中文技术资源门户，与 Clash、Clash for Windows、Mihomo 及各客户端项目没有隶属或授权关系。', '/about/', '关于本站'],
  ['关于本站', '如何向本站提交错误资料及更新建议？', '请通过联系与纠错页面公布的渠道提交，并附上页面地址、错误内容和可核对的资料来源。请勿发送订阅链接、密码或支付信息。', '/about/contact/', '联系纠错'],
] as [string, string, string, string?, string?][]).map(([group, q, a, href, label]) => ({ group, q, a, link: href ? [href, label!] : undefined }));

export const needsMihomoNames = names(needsMihomo);
