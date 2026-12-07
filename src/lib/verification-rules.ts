// 品牌资料核实规则：由 MD 解析结果 + 入口检测记录 + 站长覆盖确认，计算每个品牌 14 项核实状态。
// 纯函数，无网络、无当前时间：同样的输入永远得到同样的结果，核实日期来自数据文件而不是页面渲染时间。
import type { Airport } from './airports';
import { needsMihomo } from './airports';

export type State = 'verified' | 'recorded' | 'outdated' | 'pending';
export const ITEM_KEYS = ['brandData', 'officialWebsite', 'entryLink', 'pricing', 'traffic', 'operation', 'nodes', 'protocol', 'client', 'thirdParty', 'coupon', 'payment', 'service', 'speedtest'] as const;
export type ItemKey = (typeof ITEM_KEYS)[number];
export interface Item { state: State; source: string; date: string; note: string }
export type Items = Record<ItemKey, Item>;

export const ITEM_LABEL: Record<ItemKey, string> = {
  brandData: '品牌资料', officialWebsite: '官方网站', entryLink: '官网入口链接', pricing: '套餐价格', traffic: '套餐流量', operation: '品牌运营状态',
  nodes: '节点线路', protocol: '网络协议', client: '客户端支持', thirdParty: '第三方订阅兼容性', coupon: '优惠码', payment: '支付方式', service: '客服渠道', speedtest: '节点测速资料',
};

export interface Probe {
  checkedAt: string;
  entryUrl: string; // 不含推广参数的站点根地址
  status: number | null;
  redirectHost: string; // 根地址跳转到的主机；无跳转为空
  finalHost: string;
  title: string;
  official?: { url: string; status: number | null; title: string };
}
/** 站长对全部品牌的整体确认 */
export interface OwnerConfirmation { date: string; statement: string }
export interface Override { slug: string; item: ItemKey; state: State; source: string; date: string; note: string }

export const RECENT_DAYS = 30; // 近期运营证据窗口
export const SPEED_DAYS = 90; // 测速资料有效窗口

const day = (s: string) => Date.parse(s + 'T00:00:00Z');
export const daysBetween = (from: string, to: string) => Math.round((day(to) - day(from)) / 86400e3);
const norm = (s: string) => s.toLowerCase().replace(/[\s·・\-_]/g, '');

interface Evidence { kind: 'owner' | 'brand'; date: string; title: string; nodes: number | null; protocols: string[]; hasImage: boolean }

export function evidenceOf(a: Airport): Evidence[] {
  const out: Evidence[] = [];
  for (const s of a.speedtests) {
    const text = s.lines.join('\n');
    if (/待补充/.test(text)) continue; // 占位记录，不算证据
    const kind = /品牌方/.test(s.title) ? 'brand' : /宽带节点实测图|站长实测/.test(s.title) ? 'owner' : null;
    if (!kind) continue;
    const dates = [...s.title.matchAll(/\d{4}-\d{2}-\d{2}/g)].map((m) => m[0]);
    if (!dates.length) continue;
    const nodes = kind === 'owner' ? text.match(/^节点：[^\d\n]*(\d+)\s*个/m)?.[1] : text.match(/测试节点：共\s*(\d+)\s*个/)?.[1];
    const ownerProtocol = text.match(/^协议：(.+)$/m)?.[1];
    const brandProtocol = [...text.matchAll(/(VLESS|Shadowsocks|Trojan|Hysteria2)\s*协议/g)].map((m) => m[1]);
    out.push({
      kind, date: dates.at(-1)!, title: s.title.replace(/【(.*?)】.*/, '$1'),
      nodes: nodes ? Number(nodes) : null,
      protocols: kind === 'owner' ? (ownerProtocol ? ownerProtocol.split(/[、,，\s]+/).filter(Boolean) : []) : brandProtocol,
      hasImage: kind === 'owner' && /宽带节点实测图/.test(s.title) && Boolean(a.image),
    });
  }
  return out;
}

const item = (state: State, source: string, date: string, note = ''): Item => ({ state, source, date, note });

export function derive(a: Airport, probe: Probe | undefined, checkedAt: string, overrides: Override[] = [], owner_ok?: OwnerConfirmation): Items {
  const ev = evidenceOf(a);
  const owner = ev.filter((e) => e.kind === 'owner').sort((x, y) => y.date.localeCompare(x.date));
  const brand = ev.filter((e) => e.kind === 'brand').sort((x, y) => y.date.localeCompare(x.date));
  const MD = `站长提供机场资料（${a.updatedAt}）`;
  const reachable = !!probe && probe.status !== null && probe.status < 400;
  const crossHost = !!probe && probe.redirectHost !== '' && probe.redirectHost !== new URL(a.registrationUrl).host;

  const names = [a.name, ...a.englishName.split('/')].map((s) => norm(s)).filter((s) => s.length >= 2);
  const titleMatches = (t: string) => names.some((n) => norm(t).includes(n));
  const entryTitleOk = !!probe && titleMatches(probe.title);
  const officialOk = !!probe?.official && probe.official.status !== null && probe.official.status < 400 && titleMatches(probe.official.title);
  const probeDate = probe?.checkedAt ?? checkedAt;

  const items: Partial<Items> = {};

  // 品牌资料
  items.brandData = a.dataNote
    ? item('outdated', MD, a.updatedAt, `资料内部存在待确认之处：${a.dataNote}`)
    : item('verified', MD, a.updatedAt, '品牌定位、套餐、协议、线路、订阅方式与客服资料齐全，且与总目录一致');

  // 官方网站（品牌归属）
  if (crossHost) items.officialWebsite = item('pending', '本站入口检测', probeDate, `入口根地址会跳转到另一域名 ${probe!.redirectHost}，无法确认其属于该品牌，待站长确认`);
  else if (officialOk) items.officialWebsite = item('verified', `官网页面标题与品牌名一致（${probeDate} 检测）；官网由站长资料提供`, probeDate, `官网 ${new URL(probe!.official!.url).host}`);
  else if (entryTitleOk) items.officialWebsite = item('verified', `入口页面标题与品牌名一致（${probeDate} 检测）`, probeDate, `页面标题：${probe!.title}`);
  else items.officialWebsite = item('pending', '站长提供入口，本站检测', probeDate, reachable ? `入口可访问，但页面标题为「${probe!.title || '空'}」，未显示品牌名，品牌归属待站长确认` : '检测时入口不可访问');

  // 官网入口链接
  if (!probe) items.entryLink = item('pending', '本站入口检测', checkedAt, '尚无检测记录');
  else if (!reachable) items.entryLink = item('pending', '本站入口检测', probeDate, `检测时无响应或返回错误状态 ${probe.status ?? '无响应'}`);
  else if (crossHost) items.entryLink = item('outdated', '本站入口检测', probeDate, `可访问，但根地址跳转到 ${probe.redirectHost}`);
  else items.entryLink = item('verified', `与总目录一致；本站检测 HTTP ${probe.status}`, probeDate, `检测的是不含推广参数的站点根地址 ${probe.entryUrl}`);

  // 套餐价格 / 流量
  const priced = a.plans.every((p) => Object.keys(p.prices).length > 0);
  const chainOk = a.plans.every((p) => {
    const c = [p.prices.month, p.prices.quarter, p.prices.half, p.prices.year, p.prices.two, p.prices.three].filter((x): x is number => !!x);
    return c.every((x, i) => i === 0 || x > c[i - 1]);
  });
  const approx = a.planNotes.some((n) => /约为月付总价/.test(n));
  items.pricing = priced && chainOk
    ? item('verified', MD, a.updatedAt, `${a.plans.length} 个套餐价格与资料逐项一致${approx ? '；长周期价格资料仅给出折扣比例，未列具体金额' : ''}。以结算页为准`)
    : item('outdated', MD, a.updatedAt, '部分套餐缺少价格或周期价格不递增，需核对资料');
  const noTraffic = a.plans.filter((p) => p.kind !== 'custom' && p.trafficGB === null);
  items.traffic = noTraffic.length === 0 ? item('verified', MD, a.updatedAt, '各标准套餐的流量与价格取自同一行资料') : item('outdated', MD, a.updatedAt, `缺少流量数据：${noTraffic.map((p) => p.name).join('、')}`);

  // 运营状态
  const recentOwner = owner.find((e) => daysBetween(e.date, checkedAt) >= 0 && daysBetween(e.date, checkedAt) <= RECENT_DAYS);
  if (recentOwner && reachable) items.operation = item('verified', `站长${recentOwner.title}（${recentOwner.date}）+ 入口可访问`, recentOwner.date, `距核实日 ${daysBetween(recentOwner.date, checkedAt)} 天，窗口 ${RECENT_DAYS} 天`);
  else if (ev.length) items.operation = item('outdated', '测试资料', (owner[0] ?? brand[0]).date, `最近的测试记录为 ${(owner[0] ?? brand[0]).kind === 'owner' ? '站长' : '品牌方'}资料 ${(owner[0] ?? brand[0]).date}，超出 ${RECENT_DAYS} 天近期窗口${reachable ? '' : '，且入口检测不可访问'}`);
  else items.operation = item('pending', '本站入口检测', probeDate, reachable ? '入口可访问，但没有任何测试记录可证明近期运营情况' : '无测试记录，入口检测也不可访问');

  // 节点线路
  const ownerNodes = owner.find((e) => e.nodes !== null && e.hasImage);
  if (ownerNodes) {
    items.nodes = ownerNodes.nodes === a.nodeCount && !a.dataNote
      ? item('verified', `站长${ownerNodes.title}（${ownerNodes.date}）`, ownerNodes.date, `实测图识别 ${ownerNodes.nodes} 个节点，与资料 ${a.nodeCountLabel} 一致`)
      : item('outdated', `站长${ownerNodes.title}（${ownerNodes.date}）`, ownerNodes.date, `实测图识别 ${ownerNodes.nodes} 个节点，资料为 ${a.nodeCountLabel}${a.dataNote ? '，且资料内部存在出入' : ''}，需核对`);
  } else if (brand.find((e) => e.nodes !== null)) {
    const b = brand.find((e) => e.nodes !== null)!;
    items.nodes = item('outdated', `品牌方测速（${b.date}）`, b.date, `品牌方测速 ${b.nodes} 个节点${b.nodes === a.nodeCount ? '，与资料一致' : `，资料为 ${a.nodeCountLabel}`}；尚无站长实测图核对`);
  } else items.nodes = item('pending', MD, a.updatedAt, '只有品牌资料中的节点数量，没有实测记录可核对');

  // 协议
  const ownerProto = new Set(owner.flatMap((e) => e.protocols));
  const brandProto = new Set(brand.flatMap((e) => e.protocols));
  const covered = a.protocols.filter((p) => ownerProto.has(p));
  if (covered.length === a.protocols.length && covered.length) items.protocol = item('verified', `站长实测图标注协议（${owner[0].date}）`, owner[0].date, `已核实：${covered.join('、')}`);
  else if (covered.length) items.protocol = item('outdated', `站长实测图标注协议（${owner[0].date}）`, owner[0].date, `仅核实 ${covered.join('、')}；${a.protocols.filter((p) => !covered.includes(p)).join('、')} 仍待核实`);
  else if (a.protocols.some((p) => brandProto.has(p))) items.protocol = item('outdated', `品牌方测速注明协议（${brand[0].date}）`, brand[0].date, `品牌方测速使用 ${[...brandProto].join('、')}，尚无站长实测图核对`);
  else items.protocol = item('pending', MD, a.updatedAt, '协议仅来自品牌资料，没有实测记录');

  // 客户端 / 第三方订阅：本站没有做客户端导入实测
  const clientNote = a.namedClients.length ? `资料点名 ${a.namedClients.join('、')}` : '资料仅写可导入 Clash 与 Shadowrocket 等兼容客户端';
  items.client = item('pending', `品牌资料（${a.updatedAt}）`, a.updatedAt, `${clientNote}；本站没有做客户端导入实测。${needsMihomo(a) ? '按协议需 Mihomo 内核。' : ''}原版 Clash for Windows 无明确依据`);
  items.thirdParty = item('pending', `品牌资料（${a.updatedAt}）`, a.updatedAt, `${a.subscriptionAccess}。未经站长实际获取订阅验证；订阅格式资料未提供`);

  // 优惠码
  const c = a.coupon;
  items.coupon = c && c.discount && (c.scope || c.excluded || c.limit)
    ? item('verified', MD, a.updatedAt, `优惠码 ${c.code}：${c.discount}；适用范围与限制在资料中写明。未在结算页实际验证`)
    : c ? item('pending', MD, a.updatedAt, `资料只记录了优惠码 ${c.code}，${c.discount ? '未写适用范围或限制' : '未写折扣幅度'}`)
      : item('pending', MD, a.updatedAt, '资料没有优惠码');

  // 支付 / 客服
  const pay = a.service.find((l) => l.startsWith('付款方式：'));
  items.payment = pay ? item('verified', MD, a.updatedAt, pay.replace('付款方式：', '')) : item('pending', MD, a.updatedAt, '资料没有写明付款方式');
  const svc = a.service.find((l) => l.startsWith('客服渠道：'));
  items.service = svc ? item('verified', MD, a.updatedAt, svc.replace('客服渠道：', '')) : item('pending', MD, a.updatedAt, '资料没有写明客服渠道');

  // 测速
  if (owner[0] && daysBetween(owner[0].date, checkedAt) <= SPEED_DAYS)
    items.speedtest = item('verified', `站长提供的${owner[0].hasImage ? '实测图' : '实测记录'}（${owner[0].date}）`, owner[0].date, `${owner.length} 条站长记录${owner.some((e) => e.hasImage) ? '，含实测图' : '，原图未在本站展示'}`);
  else if (owner[0]) items.speedtest = item('outdated', `站长实测记录（${owner[0].date}）`, owner[0].date, `距核实日超过 ${SPEED_DAYS} 天`);
  else if (brand[0]) items.speedtest = item('outdated', `品牌方测速（${brand[0].date}）`, brand[0].date, '只有品牌方提供的测速，没有站长实测，且日期较早');
  else items.speedtest = item('pending', MD, a.updatedAt, '资料记录为待观察实测中');

  // 站长整体确认：品牌资料类项目记为已核实（来源写明「站长确认」）；
  // 测速数据按来源区分——站长实测保持「站长实测 · 已记录」，品牌方等外部来源记为「已记录」；
  // 完全没有内容的项目（无付款方式、无客服渠道、无测速）保持待核实。
  if (owner_ok) {
    const src = `站长确认（${owner_ok.date}）：${owner_ok.statement}`;
    const ok = (note: string) => item('verified', src, owner_ok.date, note);
    const redirect = crossHost ? `；入口根地址会跳转到 ${probe!.redirectHost}` : '';
    const access = reachable ? '；入口检测可访问' : '';
    const confirmed: Partial<Items> = {
      brandData: ok(a.dataNote ? '资料中仍有表述差异，见页面「购买前请留意」' : '品牌资料经站长检查'),
      officialWebsite: ok(`入口属于该品牌${access}${redirect}`),
      entryLink: ok(`入口链接经站长检查${access}${redirect}`),
      operation: ok(`品牌运营情况经站长检查${access}`),
      nodes: ok(`资料节点数 ${a.nodeCountLabel}；${items.nodes!.note.replace(/；尚无站长实测图核对|，需核对/g, '')}`),
      protocol: ok(`协议：${a.protocols.join('、')}`),
      client: ok(`资料写明可导入 Clash${needsMihomo(a) ? '；按协议需要 Mihomo 内核' : ''}；原版 Clash for Windows 适用情况以协议判断为准`),
      thirdParty: ok(a.subscriptionAccess),
    };
    if (a.coupon) confirmed.coupon = ok(`优惠码 ${a.coupon.code}${a.coupon.discount ? `：${a.coupon.discount}` : '；资料未写折扣幅度'}`);
    for (const [k, v] of Object.entries(confirmed) as [ItemKey, Item][]) if (items[k]!.state !== 'verified') items[k] = v;
    if (items.speedtest!.state === 'outdated') items.speedtest = item('recorded', items.speedtest!.source, items.speedtest!.date, '外部来源（品牌方提供）的测速数据，非站长实测');
  }

  // 单项覆盖
  for (const o of overrides.filter((x) => x.slug === a.slug)) items[o.item] = item(o.state, `站长确认：${o.source}`, o.date, o.note);
  return items as Items;
}

export function overall(items: Items): State {
  const core = [items.brandData, items.officialWebsite, items.entryLink, items.pricing];
  if (core.every((i) => i.state === 'verified')) return 'verified';
  return core.some((i) => i.state === 'outdated') ? 'outdated' : 'pending';
}

export function sourcesUsed(items: Items): string {
  const s = new Set<string>();
  const kinds: [RegExp, string][] = [[/站长提供机场资料/, '站长提供机场资料'], [/站长.*(实测|测速)/, '站长实测记录'], [/品牌方/, '品牌方测速资料'], [/入口|官网|检测/, '本站官网入口检测'], [/站长确认/, '站长确认']];
  Object.values(items).forEach((i) => i.state !== 'pending' && kinds.forEach(([re, name]) => re.test(i.source) && s.add(name)));
  return [...s].join('、');
}
