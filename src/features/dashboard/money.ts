/** Exact amount, always with cents. */
export function money(n: number): string {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Whole dollars, for SummaryCard figures on phones. */
export function roundMoney(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}
