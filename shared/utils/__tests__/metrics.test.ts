import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ageGroups, immoMedian, incomePerDeclaration, incomePerResident, pctChange, slugify, summarize } from "../metrics";
import type { Dataset } from "../../types/statbel";

const data = JSON.parse(readFileSync(new URL("../../../data/statbel.sample.json", import.meta.url), "utf8")) as Dataset;
const hoegaarden = data.municipalities.find((m) => m.name === "Hoegaarden")!;

describe("metrics", () => {
  it("computes income per resident and per declaration", () => {
    expect(incomePerResident(hoegaarden, "2024")).toBeCloseTo(204929043 / 6963, 6);
    expect(incomePerDeclaration(hoegaarden, "2024")).toBeCloseTo(204929043 / 4250, 6);
    expect(incomePerResident(hoegaarden, "1999")).toBeNull();
  });

  it("reads medians and respects Statbel's suppressed values", () => {
    expect(immoMedian(hoegaarden, "2025")).toBe(336000);
    expect(immoMedian(hoegaarden, "2024", "apartments")).toBeNull();
  });

  it("age groups add up to 100%", () => {
    const g = ageGroups(hoegaarden);
    expect(g.young + g.working + g.old).toBeCloseTo(100, 6);
  });

  it("summarises a municipality", () => {
    const s = summarize(hoegaarden, "hoegaarden", "2024", "2025");
    expect(s.houseChange5y).toBeCloseTo(pctChange(280000, 336000)!, 6);
    expect(s.affordability).toBeCloseTo(336000 / (204929043 / 4250), 6);
    expect(s.foreignPct).toBeCloseTo((428 / 7016) * 100, 6);
  });

  it("makes URL-safe slugs from Dutch and French names", () => {
    expect(slugify("Knokke-Heist")).toBe("knokke-heist");
    expect(slugify("Fontaine-l’Evêque")).toBe("fontaine-leveque");
    expect(slugify("Sint-Genesius-Rode")).toBe("sint-genesius-rode");
  });
});

describe("sample dataset", () => {
  it("has consistent regional and national totals", () => {
    const regions = Object.values(data.regions);
    expect(regions.reduce((s, r) => s + r.pop, 0)).toBe(data.belgium.pop);
    for (const m of data.municipalities) expect(m.m.reduce((a, b) => a + b, 0) + m.f.reduce((a, b) => a + b, 0)).toBe(m.pop);
  });
});
