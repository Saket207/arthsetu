/** "$12,340" for big amounts, "$12.34" for small ones, "<$0.01" for crumbs. */
export function formatUsd(n: number): string {
  if (n > 0 && n < 0.01) return "<$0.01";
  const digits = Math.abs(n) >= 100 ? 0 : 2;
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** Whole dollars for headlines: "$60", never "$59.85". */
export function formatWholeUsd(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

/** "6M", "40k", "950" */
export function formatCount(n: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

/** Price per 1M tokens: "$0.075", "$0.10", "$2.50", "$40" */
export function formatRate(n: number): string {
  if (n >= 1) return `$${n.toFixed(n % 1 === 0 ? 0 : 2)}`;
  const short = String(Number(n.toPrecision(3)));
  return `$${short.length < 4 ? n.toFixed(2) : short}`;
}

/** Short money for chart axes: "$0", "$500", "$20K", "$1.5M" */
export function formatAxisUsd(n: number): string {
  return n > 0 && n < 1 ? `$${Number(n.toPrecision(1))}` : `$${formatCount(n)}`;
}

/** "Use a cheaper AI model" -> "use a cheaper AI model", to put a label inside a sentence. */
export function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}
