import { immoMedian, incomePerResident } from "#shared/utils/metrics";
import { loadDataset } from "../utils/dataset";

/**
 * Names of all municipalities for the pickers, plus full yearly series for
 * the (at most three) chosen ones: ?g=leuven,hoegaarden
 */
export default defineEventHandler((event) => {
  const { data, summaries, bySlug } = loadDataset();
  const incomeYears = Object.keys(data.belgium.inc).sort();
  const immoYears = Object.keys(data.belgium.immo).sort();
  const wanted = String(getQuery(event).g ?? "")
    .split(",")
    .filter((slug) => bySlug.has(slug))
    .slice(0, 3);

  const chosen = wanted.map((slug) => {
    const m = bySlug.get(slug)!;
    return {
      ...summaries.find((s) => s.code === m.code)!,
      income: Object.fromEntries(incomeYears.map((y) => [y, incomePerResident(m, y)])),
      house: Object.fromEntries(immoYears.map((y) => [y, immoMedian(m, y)])),
    };
  });

  return { options: summaries.map((s) => ({ slug: s.slug, name: s.name })), chosen, incomeYears, immoYears };
});
