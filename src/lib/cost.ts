// 套餐成本计算（浏览器与测试共用）
export type Cycle = 'month' | 'quarter' | 'half' | 'year' | 'once';
export const MONTHS: Record<Exclude<Cycle, 'once'>, number> = { month: 1, quarter: 3, half: 6, year: 12 };

/** trafficGB：周期套餐为每月流量；一次性流量包为总流量 */
export function cost(price: number, cycle: Cycle, trafficGB: number, usageMonths = 12) {
  if (!(price > 0) || !(trafficGB > 0)) return null;
  if (cycle === 'once') {
    const months = Math.max(1, usageMonths);
    return { upfront: price, monthly: price / months, yearly: null, perGB: price / trafficGB };
  }
  const months = MONTHS[cycle];
  const monthly = price / months;
  return { upfront: price, monthly, yearly: monthly * 12, perGB: monthly / trafficGB };
}
