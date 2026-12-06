const int = new Intl.NumberFormat("nl-BE", { maximumFractionDigits: 0 });
const one = new Intl.NumberFormat("nl-BE", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const euro = new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export const fmtInt = (n: number | null | undefined) => (n == null ? "–" : int.format(n));
export const fmtEuro = (n: number | null | undefined) => (n == null ? "–" : euro.format(n));
export const fmtPct = (n: number | null | undefined) => (n == null ? "–" : `${one.format(n)}%`);
export const fmtOne = (n: number | null | undefined) => (n == null ? "–" : one.format(n));

/** "€ 315.000" → "€ 315k" for chart axes. */
export function fmtCompactEuro(n: number): string {
  if (n >= 1_000_000) return `€ ${one.format(n / 1_000_000)} mln`;
  if (n >= 1_000) return `€ ${int.format(n / 1_000)}k`;
  return euro.format(n);
}

export function fmtSigned(n: number | null | undefined, suffix = "%"): string {
  if (n == null) return "–";
  const s = one.format(Math.abs(n));
  return `${n > 0 ? "+" : n < 0 ? "−" : ""}${s}${suffix}`;
}
