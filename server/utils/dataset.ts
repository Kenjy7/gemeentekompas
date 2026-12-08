import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { latestYear, slugify, summarize } from "#shared/utils/metrics";
import type { Dataset, Municipality, Summary } from "#shared/types/statbel";

interface Loaded {
  data: Dataset;
  incomeYear: string;
  immoYear: string;
  bySlug: Map<string, Municipality>;
  slugOf: Map<string, string>;
  summaries: Summary[];
}

let cache: Loaded | null = null;

/**
 * data/statbel.json is created by `pnpm data` (all 565 municipalities).
 * Without it the site falls back to a bundled sample of 12 municipalities,
 * so it runs straight after cloning.
 */
export function loadDataset(): Loaded {
  if (cache) return cache;
  const dir = path.join(process.cwd(), "data");
  const full = path.join(dir, "statbel.json");
  const file = existsSync(full) ? full : path.join(dir, "statbel.sample.json");
  const data = JSON.parse(readFileSync(file, "utf8")) as Dataset;
  data.municipalities.sort((a, b) => a.name.localeCompare(b.name, "nl"));

  const incomeYear = latestYear(data.belgium.inc) ?? "";
  const immoYear = latestYear(data.belgium.immo) ?? "";

  // Slugs from the Dutch name; on a clash the NIS code keeps them unique.
  const counts = new Map<string, number>();
  for (const m of data.municipalities) counts.set(slugify(m.name), (counts.get(slugify(m.name)) ?? 0) + 1);
  const bySlug = new Map<string, Municipality>();
  const slugOf = new Map<string, string>();
  for (const m of data.municipalities) {
    const base = slugify(m.name);
    const slug = counts.get(base)! > 1 ? `${base}-${m.code}` : base;
    bySlug.set(slug, m);
    slugOf.set(m.code, slug);
  }

  const summaries = data.municipalities.map((m) => summarize(m, slugOf.get(m.code)!, incomeYear, immoYear));
  cache = { data, incomeYear, immoYear, bySlug, slugOf, summaries };
  return cache;
}

/** Region list for filters, with the shorter Brussels name. */
export function regionOptions(data: Dataset): { code: string; name: string }[] {
  return Object.values(data.regions).map((r) => ({ code: r.code, name: r.name.replace(" Hoofdstedelijk", "") }));
}
