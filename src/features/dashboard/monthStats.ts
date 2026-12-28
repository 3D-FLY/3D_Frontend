/** Helpers for "this month vs last month" figures. */

export function isSameMonth(iso: string, ref: Date): boolean {
  const d = new Date(iso);
  return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
}

export function previousMonth(ref: Date): Date {
  return new Date(ref.getFullYear(), ref.getMonth() - 1, 1);
}

export function pctChange(curr: number, prev: number): string {
  if (prev === 0) return curr > 0 ? "+100%" : "0%";
  const pct = Math.round(((curr - prev) / prev) * 100);
  return `${pct >= 0 ? "+" : ""}${pct}%`;
}

/** Trend line of a figure. None when both months are 0, as in a new account. */
export function monthTrend(curr: number, prev: number): { trend?: string; trendUp?: boolean } {
  if (curr === 0 && prev === 0) return {};
  return { trend: `${pctChange(curr, prev)} from last month`, trendUp: curr > prev };
}
