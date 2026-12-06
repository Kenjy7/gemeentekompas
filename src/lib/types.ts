/** [declarations, total net taxable income (€), residents] per income year. */
export type IncomeYear = [number, number | null, number | null];

/**
 * Sales per year: [houses n, houses median, 2-3 facades n, median,
 * 4+ facades n, median, apartments n, apartments median]. Statbel only
 * publishes a median from 16 sales with a valid price; below that it is null.
 */
export type ImmoYear = (number | null)[];

export interface Area {
  code: string;
  name: string;
  pop: number;
  foreign: number;
  medianAge: number | null;
  /** Men and women per 5-year age band: 0-4, 5-9, … 95+. */
  m: number[];
  f: number[];
  inc: Record<string, IncomeYear>;
  immo: Record<string, ImmoYear>;
}

export interface Municipality extends Area {
  nameFr: string;
  dstr: string;
  dstrName: string;
  prov: string;
  provName: string;
  rgn: string;
  rgnName: string;
}

export interface Source {
  key: string;
  title: string;
  file: string;
  period: string;
  url: string;
}

export interface Dataset {
  generatedAt: string;
  sample: boolean;
  sources: Source[];
  belgium: Area;
  regions: Record<string, Area>;
  municipalities: Municipality[];
}

/** Flat, serialisable figures per municipality for tables and filters. */
export interface Summary {
  code: string;
  slug: string;
  name: string;
  provName: string;
  rgn: string;
  rgnName: string;
  pop: number;
  medianAge: number | null;
  foreignPct: number;
  incomePerResident: number | null;
  incomePerDeclaration: number | null;
  houseMedian: number | null;
  houseSales: number | null;
  apartmentMedian: number | null;
  apartmentSales: number | null;
  /** Change in the median house price over five years, in percent. */
  houseChange5y: number | null;
  /** Median house price divided by the average income per declaration. */
  affordability: number | null;
}
