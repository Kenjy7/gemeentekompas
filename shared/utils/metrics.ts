import type { Area, Municipality, Summary } from "../types/statbel";

export const IMMO = {
  houses: { n: 0, median: 1, label: "Huizen" },
  closed: { n: 2, median: 3, label: "Huizen met 2 of 3 gevels" },
  open: { n: 4, median: 5, label: "Huizen met 4 of meer gevels" },
  apartments: { n: 6, median: 7, label: "Appartementen" },
} as const;
export type ImmoKind = keyof typeof IMMO;

export function latestYear(record: Record<string, unknown>): string | null {
  const years = Object.keys(record).sort();
  return years.at(-1) ?? null;
}

export function incomePerResident(a: Area, year: string): number | null {
  const row = a.inc[year];
  if (!row || row[1] == null || !row[2]) return null;
  return row[1] / row[2];
}

export function incomePerDeclaration(a: Area, year: string): number | null {
  const row = a.inc[year];
  if (!row || row[1] == null || !row[0]) return null;
  return row[1] / row[0];
}

export function immoMedian(a: Area, year: string, kind: ImmoKind = "houses"): number | null {
  return a.immo[year]?.[IMMO[kind].median] ?? null;
}

export function immoSales(a: Area, year: string, kind: ImmoKind = "houses"): number | null {
  return a.immo[year]?.[IMMO[kind].n] ?? null;
}

export function pctChange(from: number | null, to: number | null): number | null {
  if (from == null || to == null || from === 0) return null;
  return ((to - from) / from) * 100;
}

/** Share of the population in each 5-year band, in percent. */
export function pyramidShares(a: Area): { m: number[]; f: number[] } {
  return { m: a.m.map((n) => (n / a.pop) * 100), f: a.f.map((n) => (n / a.pop) * 100) };
}

export function ageGroups(a: Area): { young: number; working: number; old: number } {
  const total = (from: number, to: number) =>
    a.m.slice(from, to).reduce((s, n) => s + n, 0) + a.f.slice(from, to).reduce((s, n) => s + n, 0);
  // Bands 0-3 cover 0-19, 4-12 cover 20-64, 13+ cover 65 and older.
  return {
    young: (total(0, 4) / a.pop) * 100,
    working: (total(4, 13) / a.pop) * 100,
    old: (total(13, 20) / a.pop) * 100,
  };
}

export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function summarize(m: Municipality, slug: string, incomeYear: string, immoYear: string): Summary {
  const houseMedian = immoMedian(m, immoYear);
  const perDecl = incomePerDeclaration(m, incomeYear);
  const fiveBack = String(Number(immoYear) - 5);
  return {
    code: m.code,
    slug,
    name: m.name,
    provName: m.provName,
    rgn: m.rgn,
    rgnName: m.rgnName,
    pop: m.pop,
    medianAge: m.medianAge,
    foreignPct: (m.foreign / m.pop) * 100,
    incomePerResident: incomePerResident(m, incomeYear),
    incomePerDeclaration: perDecl,
    houseMedian,
    houseSales: immoSales(m, immoYear),
    apartmentMedian: immoMedian(m, immoYear, "apartments"),
    apartmentSales: immoSales(m, immoYear, "apartments"),
    houseChange5y: pctChange(immoMedian(m, fiveBack), houseMedian),
    affordability: houseMedian != null && perDecl ? houseMedian / perDecl : null,
  };
}
