export const SITE = {
  name: 'Clash 指南',
  en: 'Clash Guide',
  url: 'https://clash-guide.blog',
  updated: '2026-12-05',
  // 站长配置公开的纠错邮箱后，联系页会自动显示。
  contactEmail: '',
  indexNowKey: 'c1a5b9e24f7d4a08b3e6d92f51c7a8e4',
};

export const NAV: { label: string; href: string; children?: [string, string][] }[] = [
  { label: '首页', href: '/' },
  { label: 'Clash 下载', href: '/download/', children: [['下载总览', '/download/'], ['Windows', '/download/windows/'], ['macOS', '/download/macos/'], ['Android', '/download/android/'], ['Linux', '/download/linux/'], ['客户端档案库', '/clients/'], ['版本观测', '/releases/']] },
  { label: '机场推荐', href: '/airports/', children: [['全部机场', '/airports/'], ['A 类机场', '/airports/category-a/'], ['B 类机场', '/airports/category-b/'], ['原版 CFW 兼容核实', '/airports/cfw-compatible/']] },
  { label: '使用教程', href: '/tutorials/', children: [['新手指南', '/tutorials/#beginner'], ['安装与客户端选择', '/tutorials/#install'], ['配置知识', '/wiki/yaml-config-basics/'], ['常见问题', '/faq/']] },
  { label: '订阅指南', href: '/subscription/', children: [['订阅获取方式', '/subscription/#access'], ['兼容性说明', '/subscription/#compat'], ['保护订阅链接', '/security/protect-subscription-link/']] },
  { label: '对比评测', href: '/compare/clients/', children: [['客户端比较', '/compare/clients/'], ['机场套餐比较', '/compare/airports/']] },
  { label: '工具箱', href: '/tools/' },
  { label: '实验室', href: '/lab/', children: [['节点测试档案', '/lab/#nodes'], ['客户端测试', '/lab/#clients']] },
  { label: '技术百科', href: '/wiki/', children: [['Clash 与 Mihomo', '/wiki/clash-and-mihomo-history/'], ['协议兼容性', '/wiki/shadowsocks-compatibility/'], ['YAML 配置', '/wiki/yaml-config-basics/'], ['下载安全', '/security/']] },
  { label: '关于本站', href: '/about/', children: [['资料来源与编辑原则', '/about/editorial/'], ['收录标准与 A/B 分类', '/about/standards/'], ['联系纠错', '/about/contact/'], ['推广披露', '/about/disclosure/'], ['隐私政策', '/about/privacy/']] },
];
