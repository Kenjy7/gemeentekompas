import { loadDataset } from "../../utils/dataset";

export default defineEventHandler((event) => {
  const slug = getRouterParam(event, "slug") ?? "";
  const { data, bySlug, summaries, incomeYear, immoYear } = loadDataset();
  const m = bySlug.get(slug);
  if (!m) throw createError({ statusCode: 404, statusMessage: "Gemeente niet gevonden" });

  const summary = summaries.find((s) => s.code === m.code)!;
  const districtCodes = new Set(data.municipalities.filter((x) => x.dstr === m.dstr).map((x) => x.code));
  const sameDistrict = summaries
    .filter((s) => s.code !== m.code && districtCodes.has(s.code))
    .sort((a, b) => b.pop - a.pop)
    .map((s) => ({ slug: s.slug, name: s.name }));

  const ranked = summaries
    .filter((s) => s.incomePerResident != null)
    .sort((a, b) => b.incomePerResident! - a.incomePerResident!);
  const incomeRank = { pos: ranked.findIndex((s) => s.code === m.code) + 1, of: ranked.length };

  return {
    municipality: m,
    region: data.regions[m.rgn]!,
    belgium: data.belgium,
    summary,
    sameDistrict,
    incomeRank,
    incomeYear,
    immoYear,
  };
});
