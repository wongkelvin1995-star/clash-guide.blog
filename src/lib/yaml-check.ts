// YAML 语法与常见 Clash 结构检查（纯本地函数，浏览器与测试共用）
import { parseDocument } from 'yaml';

export function checkYaml(text: string): { ok: boolean; messages: string[] } {
  if (!text.trim()) return { ok: false, messages: ['内容为空。'] };
  const messages: string[] = [];
  text.split('\n').forEach((l, i) => { if (/^\s*\t/.test(l)) messages.push(`第 ${i + 1} 行：缩进使用了 Tab，YAML 缩进必须用空格。`); });
  const doc = parseDocument(text, { prettyErrors: true });
  for (const e of doc.errors) messages.push(`语法错误（第 ${e.linePos?.[0].line ?? '?'} 行，第 ${e.linePos?.[0].col ?? '?'} 列）：${e.code}`);
  if (messages.length) return { ok: false, messages };
  let data: any;
  try { data = doc.toJS({ maxAliasCount: 100 }); } catch { return { ok: false, messages: ['无法展开别名（引用过多或引用了不存在的锚点）。'] }; }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, messages: ['顶层应当是键值映射（key: value）。'] };
  for (const key of ['proxies', 'proxy-groups', 'rules'] as const)
    if (data[key] != null && !Array.isArray(data[key])) messages.push(`${key} 应当是列表（以 - 开头的条目）。`);
  if (data.proxies == null && data['proxy-providers'] == null) messages.push('提示：没有 proxies 或 proxy-providers，配置中没有节点来源。');
  const names = new Set<string>();
  const items = (k: string): any[] => (Array.isArray(data[k]) ? data[k] : []);
  items('proxies').forEach((p, i) => {
    if (!p?.name) messages.push(`proxies 第 ${i + 1} 项缺少 name。`);
    else if (names.has(p.name)) messages.push(`proxies 第 ${i + 1} 项的 name 与前面重复。`);
    else names.add(p.name);
    if (!p?.type) messages.push(`proxies 第 ${i + 1} 项缺少 type。`);
    if (!p?.server || !p?.port) messages.push(`proxies 第 ${i + 1} 项缺少 server 或 port。`);
  });
  const groups = new Set(items('proxy-groups').map((g) => g?.name));
  const builtin = new Set(['DIRECT', 'REJECT', 'REJECT-DROP', 'PASS', 'COMPATIBLE', 'GLOBAL']);
  items('proxy-groups').forEach((g, i) => {
    if (!g?.name || !g?.type) messages.push(`proxy-groups 第 ${i + 1} 项缺少 name 或 type。`);
    const missing = (Array.isArray(g?.proxies) ? g.proxies : []).filter((n: string) => !names.has(n) && !groups.has(n) && !builtin.has(n)).length;
    if (missing) messages.push(`proxy-groups 第 ${i + 1} 项引用了 ${missing} 个未定义的节点或策略组。`);
  });
  items('rules').forEach((r, i) => { if (typeof r !== 'string' || !r.includes(',')) messages.push(`rules 第 ${i + 1} 项格式异常，应为逗号分隔的字符串。`); });
  const hard = messages.filter((m) => !m.startsWith('提示'));
  return { ok: hard.length === 0, messages: [...messages.slice(0, 50), ...(hard.length ? [] : ['YAML 语法与常见结构检查通过。通过检查不代表节点可用或配置安全。'])] };
}
