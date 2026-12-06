// 供浏览器端工具使用的精简套餐数据（构建时生成）
import { rankedAirports, needsMihomo, cfwCompatible, CATEGORY } from './airports';
export const toolData = () =>
  rankedAirports().map((a) => ({
    slug: a.slug, name: a.name, en: a.englishName, order: a.order, cat: a.category!, catText: CATEGORY[a.category!].copy,
    access: a.subscriptionAccess, eligible: a.eligibleNote, notes: a.subscriptionNotes, service: a.service, dataNote: a.dataNote,
    protocols: a.protocols, mihomoOnly: needsMihomo(a), cfw: cfwCompatible(a), named: a.namedClients,
    plans: a.plans.filter((p) => !p.limited && p.kind !== 'custom').map((p) => ({ n: p.name, k: p.kind, t: p.trafficGB, tl: p.trafficLabel, pm: p.perMonth, ...p.prices })),
  }));
