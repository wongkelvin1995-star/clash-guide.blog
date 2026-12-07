// 机场数据解析器：构建时读取 src/content/airports/ 下的原始 MD（只读，不改写）。
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'astro/zod';
import meta from '../data/airport-meta.json';

export const AIRPORT_DIR = path.join(process.cwd(), 'src', 'content', 'airports');

const planSchema = z.object({
  name: z.string(),
  kind: z.enum(['cycle', 'yearly', 'permanent', 'custom']),
  trafficGB: z.number().positive().nullable(),
  trafficLabel: z.string(),
  perMonth: z.boolean(),
  prices: z.object({
    month: z.number().positive().optional(),
    quarter: z.number().positive().optional(),
    half: z.number().positive().optional(),
    year: z.number().positive().optional(),
    two: z.number().positive().optional(),
    three: z.number().positive().optional(),
    once: z.number().positive().optional(),
  }),
  limited: z.boolean(),
  raw: z.string(),
});
export type Plan = z.infer<typeof planSchema>;

export const airportSchema = z.object({
  id: z.string(),
  file: z.string(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  mark: z.string(),
  name: z.string().min(1),
  englishName: z.string(),
  order: z.number().int().positive(),
  category: z.enum(['A', 'B']).nullable(),
  categoryEvidence: z.string(),
  officialUrl: z.string().url().nullable(),
  registrationUrl: z.string().url(),
  description: z.string(),
  positioning: z.string(),
  strengths: z.string(),
  audience: z.string(),
  brandIntro: z.array(z.string()),
  nodeSummary: z.string(),
  nodeCount: z.number().nullable(),
  nodeCountLabel: z.string(),
  regions: z.array(z.string()),
  lineType: z.string(),
  lineTags: z.array(z.string()),
  protocols: z.array(z.string()).min(1),
  plans: z.array(planSchema).min(1),
  planNotes: z.array(z.string()),
  trafficRules: z.array(z.string()),
  deviceInfo: z.array(z.string()),
  platforms: z.string(),
  clashImport: z.boolean(),
  subscriptionAccess: z.string(),
  subscriptionNotes: z.array(z.string()),
  eligibleNote: z.string(),
  namedClients: z.array(z.string()),
  streaming: z.array(z.string()),
  coupon: z.object({ code: z.string(), discount: z.string(), scope: z.string(), excluded: z.string(), limit: z.string() }).nullable(),
  service: z.array(z.string()),
  steps: z.array(z.string()),
  speedtests: z.array(z.object({ title: z.string(), lines: z.array(z.string()) })),
  limitations: z.array(z.string()),
  dataNote: z.string(),
  image: z.string(),
  updatedAt: z.string(),
  missing: z.array(z.string()),
});
export type Airport = z.infer<typeof airportSchema>;

type Meta = { slug?: string; mark?: string; image?: string; officialSite?: string; eligibleNote?: string; dataNote?: string };

const read = (f: string) => fs.readFileSync(path.join(AIRPORT_DIR, f), 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');

function sections(text: string) {
  const re = /^([一二三四五六七八九十]+)、(.+)\n-{6,}\n/gm;
  const found = [...text.matchAll(re)];
  const map = new Map<string, string[]>();
  found.forEach((m, i) => {
    const body = text.slice(m.index! + m[0].length, found[i + 1]?.index ?? text.length);
    map.set(m[2].trim(), body.split('\n').map((l) => l.trimEnd()).filter((l) => l.trim()));
  });
  return { intro: text.slice(0, found[0]?.index ?? 0), map };
}

const value = (lines: string[], key: string) => {
  const hit = lines.find((l) => l.startsWith(key + '：') || l.startsWith(key + ': '));
  return hit ? hit.slice(key.length + 1).trim() : '';
};

const kindOf = (heading: string): Plan['kind'] | null => {
  if (heading.startsWith('周期套餐')) return 'cycle';
  if (heading.startsWith('年付')) return 'yearly';
  if (heading.startsWith('不限时')) return 'permanent';
  if (heading.startsWith('独享')) return 'custom';
  return null;
};

export function parsePlans(lines: string[]) {
  const plans: Plan[] = [];
  const notes: string[] = [];
  let kind: Plan['kind'] | null = null;
  for (const line of lines) {
    if (!line.startsWith(' ')) {
      kind = kindOf(line.trim());
      if (!kind) notes.push(line.trim());
      continue;
    }
    const row = line.trim();
    const cut = row.indexOf('：');
    if (!kind || cut < 0 || !row.includes('¥')) {
      notes.push(row);
      continue;
    }
    const name = row.slice(0, cut).trim();
    const rest = row.slice(cut + 1);
    const traffic = rest.match(/([\d.]+)\s*(GB|TB)(\/月)?/);
    const prices: Plan['prices'] = {};
    const keys = { 月付: 'month', 季付: 'quarter', 半年付: 'half', 年付: 'year', 两年付: 'two', 二年付: 'two', 三年付: 'three' } as const;
    for (const m of rest.matchAll(/(半年付|两年付|二年付|三年付|月付|季付|年付)\s*¥([\d.]+)/g)) {
      prices[keys[m[1] as keyof typeof keys]] = Number(m[2]);
    }
    if (!Object.keys(prices).length) {
      const p = rest.match(/¥([\d.]+)(\/(月|年))?/);
      if (p) prices[p[3] === '月' ? 'month' : p[3] === '年' ? 'year' : 'once'] = Number(p[1]);
    }
    plans.push({
      name,
      kind,
      trafficGB: traffic ? Math.round(Number(traffic[1]) * (traffic[2] === 'TB' ? 1000 : 1)) : null,
      trafficLabel: traffic ? `${traffic[1]} ${traffic[2]}${traffic[3] ? '/月' : ''}` : '按需定制或以客服报价为准',
      perMonth: Boolean(traffic?.[3]),
      prices,
      limited: /限时开放|节假日限时/.test(row),
      raw: row,
    });
  }
  return { plans, notes };
}

export interface IndexInfo {
  order: Map<string, { order: number; name: string; english: string; url: string }>;
  updated: string;
}

export function readIndex(): IndexInfo {
  const text = read('00_总目录.md');
  const order: IndexInfo['order'] = new Map();
  let n = 0;
  for (const m of text.matchAll(/^\|\s*(\d{2})\s*\|([^|]*)\|([^|]*)\|\s*(https?:\/\/[^\s|]+)\s*\|\s*([^|]+?\.md)\s*\|/gm)) {
    order.set(m[5].trim(), { order: ++n, name: m[2].trim(), english: m[3].trim(), url: m[4] });
  }
  return { order, updated: text.match(/更新：(\d{4}-\d{2}-\d{2})/)?.[1] ?? '' };
}

export function parseAirport(file: string, index: IndexInfo): Airport {
  const text = read(file);
  const id = file.slice(0, 2);
  const extra = ((meta as unknown as Record<string, Meta>)[id] ?? {}) as Meta;
  const { intro, map } = sections(text);
  const get = (title: string) => map.get(title) ?? [];
  const basic = get('基本信息');
  const net = get('线路与节点');
  const device = get('设备与客户端');
  const service = get('客服与防骗');
  const row = index.order.get(file);

  const name = value(basic, '中文名') || row?.name || file;
  let english = value(basic, '英文名') || value(basic, '英文品牌') || (row && row.english !== '—' ? row.english : '');
  english = english.trim();

  const subscription = value(device, '订阅链接获取');
  let category: 'A' | 'B' | null = null;
  const explicit = text.match(/^分类[：:]\s*([AB])\s*类/m)?.[1] as 'A' | 'B' | undefined;
  if (explicit) category = explicit;
  else if (/购买套餐后联系客服/.test(subscription)) category = 'A';
  else if (/需联系客服获取对应的订阅链接/.test(subscription)) category = 'B';

  const brandIntro = intro
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 40 && !/^品牌(使命|愿景|核心价值|价值观|口号)/.test(l));

  const { plans, notes } = parsePlans(get('套餐与价格'));

  const regionLine = value(net, '节点地区');
  const countMatch = regionLine.match(/(\d+)(\+?)\s*个节点/);
  const regions = regionLine.replace(/[，,]?\s*共.*$/, '').split('、').map((r) => r.replace(/（.*?）|等$/g, '').trim()).filter(Boolean);
  const lineType = value(net, '线路类型') || (net.some((l) => l.includes('专线')) ? '分地区专线（见节点说明）' : '资料未列明');
  const lineText = lineType + net.join(' ');
  const lineTags = ['IEPL', 'IPLC', 'BGP'].filter((t) => lineText.includes(t));
  const protocolLine = value(net, '协议').replace(/（.*?）/g, '');
  const protocols = protocolLine.split('、').map((p) => p.trim()).filter(Boolean);

  const code = value(get('优惠码'), '优惠码');
  const coupon = code
    ? {
        code,
        discount: value(get('优惠码'), '折扣'),
        scope: value(get('优惠码'), '适用套餐'),
        excluded: value(get('优惠码'), '不适用'),
        limit: value(get('优惠码'), '使用限制'),
      }
    : null;

  const speedLines = get('节点测速与实测');
  const speedtests: Airport['speedtests'] = [];
  for (const l of speedLines) {
    if (l.startsWith('【')) speedtests.push({ title: l.trim(), lines: [] });
    else if (speedtests.length) speedtests.at(-1)!.lines.push(l.trim());
  }

  const namedClients = ['Clash for Windows', 'Clash Verge', 'Mihomo'].filter((c) =>
    (brandIntro.join(' ') + device.join(' ') + basic.join(' ') + get('适合人群').join(' ') + text).includes(c),
  );

  const limitations = [
    ...service.filter((l) => /(无免费试用|不支持退款|不提供试用|未见|未公布|无固定|需联系客服)/.test(l)),
    ...get('流量规则').filter((l) => /(不结转|未说明)/.test(l)),
    ...device.filter((l) => /限 1/.test(l)),
    ...speedtests.flatMap((s) => s.lines.filter((l) => l.startsWith('异常节点')).map((l) => `${s.title.replace(/【(.*?)】.*/, '$1')}记录的${l}`)),
    ...(get('套餐与价格').some((l) => l.includes('没有半年付')) ? ['周期套餐没有半年付'] : []),
  ];

  const missing: string[] = [];
  if (!english) missing.push('英文名');
  missing.push('Logo 图片');
  if (!countMatch) missing.push('节点数量');
  if (!value(device, '支持系统')) missing.push('支持系统');
  if (!service.some((l) => l.startsWith('客服渠道'))) missing.push('客服渠道');
  if (!service.some((l) => l.startsWith('退款'))) missing.push('退款政策');
  if (!coupon?.discount && coupon) missing.push('优惠码折扣');
  if (!speedtests.some((s) => s.lines.length > 1)) missing.push('测速资料');
  if (namedClients.every((c) => c !== 'Clash for Windows')) missing.push('原版 Clash for Windows 兼容依据');
  missing.push('订阅格式', '资料核实时间');

  const slug = extra.slug ?? (english.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `airport-${id}`);

  return airportSchema.parse({
    id,
    file,
    slug,
    mark: extra.mark ?? name.slice(0, 1),
    name,
    englishName: english,
    order: row?.order ?? 1000 + Number(id),
    category,
    categoryEvidence: explicit ? `资料中直接标注分类：${explicit} 类` : subscription,
    officialUrl: extra.officialSite ?? (value(basic, '官网') || null),
    registrationUrl: value(basic, '推广链接') || row?.url,
    description: value(basic, '品牌定位'),
    positioning: value(basic, '品牌定位'),
    strengths: value(basic, '最大优势') || basic[basic.findIndex((l) => l.startsWith('最大优势')) + 1] || '',
    audience: value(basic, '适合人群'),
    brandIntro,
    nodeSummary: net.map((l) => l.trim()).join('\n'),
    nodeCount: countMatch ? Number(countMatch[1]) : null,
    nodeCountLabel: countMatch ? `${countMatch[1]}${countMatch[2]} 个` : '未列明',
    regions,
    lineType,
    lineTags,
    protocols,
    plans,
    planNotes: notes,
    trafficRules: get('流量规则'),
    deviceInfo: device.filter((l) => !/订阅链接|可导入 Clash|第三方客户端/.test(l)),
    platforms: value(device, '支持系统') || '资料未列明',
    clashImport: value(device, '可导入 Clash') === '支持',
    subscriptionAccess: subscription,
    subscriptionNotes: device.filter((l) => /订阅|第三方客户端|Clash/.test(l)),
    eligibleNote: extra.eligibleNote ?? '资料未列出限定档位；购买前请向客服确认所选套餐能否开通。',
    namedClients,
    streaming: get('流媒体与 AI'),
    coupon,
    service,
    steps: get('购买流程').map((l) => l.replace(/^\d+\.\s*/, '')),
    speedtests,
    limitations: [...new Set(limitations.map((l) => l.trim()))],
    dataNote: extra.dataNote ?? '',
    image: extra.image ?? '',
    updatedAt: index.updated,
    missing,
  });
}

let cache: Airport[] | null = null;
export function getAirports(): Airport[] {
  if (cache && process.env.NODE_ENV === 'production') return cache;
  const index = readIndex();
  const files = fs.readdirSync(AIRPORT_DIR).filter((f) => /^(?!00)\d{2}_.+\.md$/.test(f));
  cache = files.map((f) => parseAirport(f, index)).sort((a, b) => a.order - b.order);
  return cache;
}

/** 推荐榜仅包含已明确 A/B 分类的机场 */
export const rankedAirports = () => getAirports().filter((a) => a.category);

export type Headline = { price: number; unit: string; plan: Plan };

/** 最低月付套餐：价格与流量一定来自同一个套餐；限时套餐不参与。 */
export function entryPlan(a: Airport): Headline {
  const monthly = a.plans.filter((p) => p.kind === 'cycle' && !p.limited && p.prices.month);
  const plan = monthly.sort((x, y) => x.prices.month! - y.prices.month!)[0];
  if (plan) return { price: plan.prices.month!, unit: '月付', plan };
  const any = a.plans[0];
  const [k, v] = Object.entries(any.prices)[0] as [string, number];
  return { price: v, unit: k === 'year' ? '年付' : '一次性', plan: any };
}

export const cheapestYearlyPack = (a: Airport) =>
  a.plans.filter((p) => p.kind === 'yearly' && p.prices.year).sort((x, y) => x.prices.year! - y.prices.year!)[0];

/** 按协议类型做的内核层面判断（不是逐一实测） */
const CFW_CORE = ['Shadowsocks', 'Trojan', 'VMess'];
export function protocolNote(a: Airport) {
  const legacy = a.protocols.filter((p) => CFW_CORE.includes(p));
  const modern = a.protocols.filter((p) => !CFW_CORE.includes(p));
  if (!legacy.length)
    return `资料列出的协议为 ${modern.join('、')}，原版 Clash 内核不支持，需要 Mihomo 内核客户端。`;
  if (modern.length)
    return `资料列出 ${a.protocols.join('、')}：其中 ${modern.join('、')} 节点需要 Mihomo 内核；${legacy.join('、')} 属于原版内核支持的协议类型，订阅格式和加密方式请向客服确认。`;
  return `资料列出的协议为 ${legacy.join('、')}，属于原版内核支持的协议类型，订阅格式和加密方式请向客服确认。`;
}
export const needsMihomo = (a: Airport) => a.protocols.every((p) => !CFW_CORE.includes(p));
export const cfwCompatible = (a: Airport) => a.namedClients.includes('Clash for Windows');

export const CATEGORY = {
  A: {
    label: 'A 类机场',
    short: '购买后联系客服',
    copy: '购买适用套餐后，请联系该机场客服，并按照品牌提供的操作指引完成 Clash 客户端使用。',
  },
  B: {
    label: 'B 类机场',
    short: '联系客服获取订阅链接',
    copy: '该机场的 Clash 订阅链接需要通过客服渠道获取。购买前请确认套餐是否符合订阅链接的提供条件。',
  },
} as const;

export const NOTICE_2026_11 =
  '站长提供的《官网客户端说明》（2026-11-06 收录）提到：因安全事件，平台暂停公开提供第三方客户端订阅链接、推荐使用官网客户端，恢复时间未承诺。各机场资料（2026-12-03 更新）写明可通过客服办理。能否实际取得订阅链接，请在付款前以客服实时答复为准。';
