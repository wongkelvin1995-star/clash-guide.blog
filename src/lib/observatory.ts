// 把机场 MD 里已有的实测与节点分布文字解析成图表数据；解析不到就返回空，绝不补造。
import type { Airport } from './airports';

export interface RegionRow { region: string; total: number; responded: number; avg: number | null; min: number | null; max: number | null }
export interface LatencyRecord { date: string; slot: string; rows: RegionRow[]; summary: { label: string; value: string }[] }

export function latencyOf(a: Airport): LatencyRecord | null {
  const block = a.speedtests.find((s) => /宽带节点实测图/.test(s.title) && s.lines.some((l) => l.startsWith('各地区延迟')));
  if (!block) return null;
  const rows: RegionRow[] = [];
  for (const line of block.lines) {
    const m = line.match(/^([^\s（：]+)（(\d+) 个(?:，(\d+) 个响应)?）：(?:(超时)|(?:平均 )?([\d.]+) ms(?:（([\d.]+)–([\d.]+) ms）)?)/);
    if (!m) continue;
    const [, region, total, responded, timeout, avg, min, max] = m;
    rows.push({
      region, total: Number(total), responded: timeout ? 0 : Number(responded ?? total),
      avg: avg ? Number(avg) : null, min: min ? Number(min) : avg ? Number(avg) : null, max: max ? Number(max) : avg ? Number(avg) : null,
    });
  }
  if (!rows.length) return null;
  const nodes = block.lines.find((l) => l.startsWith('节点：')) ?? '';
  const pick = (re: RegExp) => nodes.match(re)?.[1];
  const summary = [
    { label: '全部节点平均延迟', value: pick(/平均延迟 ([\d.]+ ms)/) },
    { label: '最低', value: pick(/最低 ([\d.]+ ms)/) },
    { label: '最高', value: pick(/最高 ([\d.]+ ms)/) },
  ].filter((x): x is { label: string; value: string } => Boolean(x.value));
  const title = block.title.replace('【宽带节点实测图】', '');
  return { date: title.split('，北京时间')[0], slot: title.match(/北京时间 ([\d:–]+)/)?.[1] ?? '', rows, summary };
}

export function nodeSpreadOf(a: Airport): { region: string; count: number }[] {
  const line = a.nodeSummary.split('\n').find((l) => l.startsWith('各地区节点数：'));
  if (!line) return [];
  return line
    .replace('各地区节点数：', '')
    .replace(/（[^）]*）/g, '')
    .split('、')
    .map((part) => part.trim().match(/^(\D+?)\s*(\d+)$/))
    .filter((m): m is RegExpMatchArray => Boolean(m))
    .map((m) => ({ region: m[1].trim(), count: Number(m[2]) }));
}

/** 各地区被多少家机场资料列出（资料记录，非实时可用性） */
export function regionCoverage(list: Airport[]) {
  const map = new Map<string, string[]>();
  for (const a of list) for (const r of new Set(a.regions)) map.set(r, [...(map.get(r) ?? []), a.name]);
  return [...map.entries()].map(([region, brands]) => ({ region, brands })).sort((x, y) => y.brands.length - x.brands.length);
}
