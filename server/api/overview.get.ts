import { loadDataset, regionOptions } from "../utils/dataset";

/** Everything the home and budget pages need: Belgium, regions and one summary row per municipality. */
export default defineEventHandler(() => {
  const { data, summaries, incomeYear, immoYear } = loadDataset();
  return { belgium: data.belgium, regions: regionOptions(data), summaries, incomeYear, immoYear };
});
