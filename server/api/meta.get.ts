import { loadDataset } from "../utils/dataset";

/** Small payload for the layout and the about page. */
export default defineEventHandler(() => {
  const { data, incomeYear, immoYear } = loadDataset();
  return {
    sample: data.sample,
    count: data.municipalities.length,
    generatedAt: data.generatedAt,
    sources: data.sources,
    incomeYear,
    immoYear,
  };
});
