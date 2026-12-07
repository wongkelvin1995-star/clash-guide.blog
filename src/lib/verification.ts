// 统一的核实数据读取层：首页、列表页、详情页、对比页都经过这里，状态不可能互相不一致。
import data from '../data/verification.json';
import { ITEM_KEYS, ITEM_LABEL, type Item, type ItemKey, type State } from './verification-rules';

export type { State, ItemKey, Item };
export { ITEM_KEYS, ITEM_LABEL };

export interface Verification {
  verificationStatus: State;
  officialWebsiteVerified: boolean;
  pricingVerified: boolean;
  operationalStatus: 'normal' | 'outdated' | 'unknown';
  protocolVerified: boolean;
  clientVerified: boolean;
  speedTestVerified: boolean;
  couponVerified: boolean;
  verifiedAt: string;
  verificationSource: string;
  items: Record<ItemKey, Item>;
}

const brands = data.brands as unknown as Record<string, { verificationStatus: State; verifiedAt: string; verificationSource: string; items: Record<ItemKey, Item> }>;

export function getVerification(slug: string): Verification {
  const b = brands[slug];
  if (!b) throw new Error(`缺少核实数据：${slug}。请运行 npm run verify:airports`);
  const ok = (k: ItemKey) => b.items[k].state === 'verified';
  return {
    verificationStatus: b.verificationStatus,
    officialWebsiteVerified: ok('officialWebsite'),
    pricingVerified: ok('pricing'),
    operationalStatus: b.items.operation.state === 'verified' ? 'normal' : b.items.operation.state === 'outdated' ? 'outdated' : 'unknown',
    protocolVerified: ok('protocol'),
    clientVerified: ok('client'),
    speedTestVerified: ok('speedtest'),
    couponVerified: ok('coupon'),
    verifiedAt: b.verifiedAt,
    verificationSource: b.verificationSource,
    items: b.items,
  };
}

export const VERIFIED_AT: string = data.checkedAt;

export const STATE_TEXT: Record<State, string> = { verified: '已核实', recorded: '已记录', outdated: '待更新', pending: '待核实' };

/** 卡片 / 表格上的紧凑标签：文案与状态在此集中定义 */
export type ChipKind = 'official' | 'price' | 'operation' | 'speed' | 'data';
const TEXT: Record<ChipKind, Record<State, string>> = {
  official: { verified: '官网已核实', recorded: '官网 · 已记录', outdated: '官网待更新', pending: '官网待核实' },
  price: { verified: '价格已核实', recorded: '价格 · 已记录', outdated: '价格待更新', pending: '价格待核实' },
  operation: { verified: '正常运营', recorded: '运营 · 已记录', outdated: '运营待更新', pending: '运营待核实' },
  speed: { verified: '站长实测 · 已记录', recorded: '测速 · 已记录', outdated: '测速待更新', pending: '测速待核实' },
  data: { verified: '资料已核实', recorded: '资料 · 已记录', outdated: '资料待更新', pending: '资料待核实' },
};
export const chipText = (kind: ChipKind, s: State) => TEXT[kind][s];
export const chipItem = (v: Verification, kind: ChipKind): Item => v.items[{ official: 'officialWebsite', price: 'pricing', operation: 'operation', speed: 'speedtest', data: 'brandData' }[kind] as ItemKey];

export const DISCLAIMER =
  '本站依据品牌公开资料、官方网站信息、套餐资料及站长实际测试记录，对各项机场资料进行整理与核实。核实状态代表对应资料在记录时获得确认，不代表对未来价格、网络稳定性或服务质量作出永久保证。';
export const DISCLOSURE_SHORT = '本站为独立整理，非第三方认证机构；机场链接含推广参数，通过链接购买本站可能获得佣金。';
