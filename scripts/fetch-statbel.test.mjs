import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  buildIncome,
  buildPopulation,
  medianFromAges,
  parseImmoSheet,
  parsePipe,
  readXlsxSheet,
} from "./fetch-statbel.mjs";

const fx = (f) => new URL(`./__fixtures__/${f}`, import.meta.url);

describe("Statbel parsers", () => {
  it("aggregates population per municipality, sex, age band and nationality", () => {
    const m = buildPopulation(parsePipe(readFileSync(fx("population.txt"), "utf8"))).get("24041");
    expect(m).toMatchObject({ name: "Hoegaarden", rgn: "02000", pop: 16, foreign: 5 });
    expect(m.f[0]).toBe(10);
    expect(m.m[8]).toBe(5);
    expect(m.m[19]).toBe(1); // 101 is capped in the 95+ band
    expect(medianFromAges(m.ages)).toBe(3);
  });

  it("reads fiscal income, treating a suppressed * as missing", () => {
    const inc = buildIncome(parsePipe(readFileSync(fx("income.txt"), "utf8")))["24041"];
    expect(inc["2024"]).toEqual([4250, 204929043, 6963]);
    expect(inc["2023"]).toEqual([4222, null, 6873]);
  });

  it("reads yearly sales per municipality from the workbook and skips semesters", () => {
    const buf = new Uint8Array(readFileSync(fx("immo.xlsx")));
    const rows = parseImmoSheet(readXlsxSheet(buf, "Per gemeente"))["24041"];
    expect(Object.keys(rows)).toEqual(["2024", "2025"]);
    expect(rows["2025"]).toEqual([83, 336000, 63, 299000, 20, 406000, 27, 304000]);
    expect(rows["2024"][5]).toBeNull();
    expect(parseImmoSheet(readXlsxSheet(buf, "België"))["01000"]["2025"][1]).toBe(315000);
  });
});
