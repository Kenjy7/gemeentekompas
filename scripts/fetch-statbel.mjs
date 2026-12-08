// Downloads the three Statbel open-data files this site uses and turns them
// into one compact data/statbel.json (about 1 MB, all 565 municipalities).
//
//   pnpm data
//
// Needs Node 20+ and internet access to statbel.fgov.be. Sources (CC BY 4.0,
// Statbel): population by municipality, fiscal income by municipality and
// real-estate sales by municipality. URLs change once a year when Statbel
// publishes a new edition; update SOURCES below when that happens.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { unzipSync, strFromU8 } from "fflate";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "data", "statbel.json");

const SOURCES = {
  population: {
    title: "Bevolking naar woonplaats, nationaliteit, burgerlijke staat, leeftijd en geslacht",
    file: "TF_SOC_POP_STRUCT_2026",
    period: "1 januari 2026",
    page: "https://statbel.fgov.be/nl/open-data/bevolking-naar-woonplaats-nationaliteit-burgerlijke-staat-leeftijd-en-geslacht-14",
    download:
      "https://statbel.fgov.be/sites/default/files/files/opendata/bevolking%20naar%20woonplaats%2C%20nationaliteit%20burgelijke%20staat%20%2C%20leeftijd%20en%20geslacht/TF_SOC_POP_STRUCT_2026.zip",
  },
  income: {
    title: "Fiscale statistiek van de inkomsten",
    file: "TF_PSNL_INC_TAX_MUNTY",
    period: "inkomstenjaren 2005-2024",
    page: "https://statbel.fgov.be/nl/open-data/fiscale-statistiek-van-de-inkomsten",
    download: "https://statbel.fgov.be/sites/default/files/files/opendata/arbeid/TF_PSNL_INC_TAX_MUNTY.zip",
  },
  immo: {
    title: "Verkoop van onroerende goederen per jaar",
    file: "NL_immo_statbel_jaar.xlsx",
    period: "2010-2025",
    page: "https://statbel.fgov.be/nl/themas/bouwen-wonen/vastgoedprijzen",
    download:
      "https://statbel.fgov.be/sites/default/files/files/documents/Bouwen%20%26%20wonen/2.1%20Vastgoedprijzen/NM/NL_immo_statbel_jaar.xlsx",
  },
};

const REGIONS = { "02000": "Vlaams Gewest", "03000": "Waals Gewest", "04000": "Brussels Hoofdstedelijk Gewest" };

async function download(url) {
  process.stdout.write(`  ${decodeURIComponent(url.split("/").pop())} … `);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  const buf = new Uint8Array(await res.arrayBuffer());
  console.log(`${(buf.length / 1e6).toFixed(1)} MB`);
  return buf;
}

/** First file inside a zip, as text. */
function unzipText(buf) {
  const files = unzipSync(buf);
  const name = Object.keys(files).find((n) => /\.(txt|csv)$/i.test(n)) ?? Object.keys(files)[0];
  return strFromU8(files[name]);
}

/** Pipe-separated Statbel text file to header-indexed rows. */
export function parsePipe(text) {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter(Boolean);
  const header = lines[0].split("|");
  const ix = Object.fromEntries(header.map((h, i) => [h.trim(), i]));
  return { ix, rows: lines.slice(1).map((l) => l.split("|")) };
}

const num = (v) => (v == null || v === "" || v === "*" || Number.isNaN(Number(v)) ? null : Number(v));
const unxml = (s) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

/** Minimal XLSX reader: shared strings + one sheet, returns rows of strings. */
export function readXlsxSheet(buf, sheetName) {
  const files = unzipSync(buf);
  const text = (p) => (files[p] ? strFromU8(files[p]) : "");
  const shared = [...text("xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
    unxml([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join("")),
  );
  const wb = text("xl/workbook.xml");
  const rels = text("xl/_rels/workbook.xml.rels");
  const sheet = [...wb.matchAll(/<sheet [^>]*name="([^"]+)"[^>]*r:id="([^"]+)"/g)].find((m) => unxml(m[1]) === sheetName);
  if (!sheet) throw new Error(`Sheet "${sheetName}" not found`);
  const target = new RegExp(`Id="${sheet[2]}"[^>]*Target="([^"]+)"`).exec(rels)?.[1] ??
    new RegExp(`Target="([^"]+)"[^>]*Id="${sheet[2]}"`).exec(rels)?.[1];
  const xml = text("xl/" + target.replace(/^\/?xl\//, ""));
  const colIndex = (ref) => ref.replace(/\d+/g, "").split("").reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1;
  return [...xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map((row) => {
    const out = [];
    for (const c of row[1].matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = c[1];
      const ref = /r="([A-Z]+\d+)"/.exec(attrs)?.[1];
      if (!ref) continue;
      const type = /t="(\w+)"/.exec(attrs)?.[1];
      const body = c[2] ?? "";
      const v = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1] ?? /<t[^>]*>([\s\S]*?)<\/t>/.exec(body)?.[1] ?? "";
      out[colIndex(ref)] = type === "s" ? shared[Number(v)] : unxml(v);
    }
    return out;
  });
}

/** Annual rows of the immo workbook: [houses n, median, 2-3 facades n, median, 4+ n, median, apartments n, median]. */
export function parseImmoSheet(rows) {
  const out = {};
  for (const r of rows) {
    if (!/^\d{4}$/.test(r[2] ?? "") || r[3] !== "Y") continue;
    const code = r[0];
    (out[code] ??= {})[r[2]] = [r[5], r[6], r[10], r[11], r[15], r[16], r[20], r[21]].map(num);
  }
  return out;
}

export function buildPopulation({ ix, rows }) {
  const muni = new Map();
  for (const r of rows) {
    const code = r[ix.CD_REFNIS];
    let m = muni.get(code);
    if (!m) {
      m = {
        code,
        name: r[ix.TX_DESCR_NL],
        nameFr: r[ix.TX_DESCR_FR],
        dstr: r[ix.CD_DSTR_REFNIS],
        dstrName: r[ix.TX_ADM_DSTR_DESCR_NL],
        prov: r[ix.CD_PROV_REFNIS],
        provName: r[ix.TX_PROV_DESCR_NL],
        rgn: r[ix.CD_RGN_REFNIS],
        rgnName: r[ix.TX_RGN_DESCR_NL],
        pop: 0,
        foreign: 0,
        m: new Array(20).fill(0),
        f: new Array(20).fill(0),
        ages: new Map(),
      };
      muni.set(code, m);
    }
    const n = Number(r[ix.MS_POPULATION]);
    const age = Number(r[ix.CD_AGE]);
    m.pop += n;
    if (r[ix.CD_NATLTY] !== "BEL") m.foreign += n;
    (r[ix.CD_SEX] === "M" ? m.m : m.f)[Math.min(19, Math.floor(age / 5))] += n;
    m.ages.set(age, (m.ages.get(age) ?? 0) + n);
  }
  return muni;
}

export function medianFromAges(ages) {
  const total = [...ages.values()].reduce((s, n) => s + n, 0);
  let acc = 0;
  for (const age of [...ages.keys()].sort((a, b) => a - b)) {
    acc += ages.get(age);
    if (acc >= total / 2) return age;
  }
  return null;
}

export function buildIncome({ ix, rows }) {
  const out = {};
  for (const r of rows) {
    const decl = (num(r[ix.MS_NBR_NON_ZERO_INC]) ?? 0) + (num(r[ix.MS_NBR_ZERO_INC]) ?? 0);
    const total = num(r[ix.MS_TOT_NET_TAXABLE_INC]);
    (out[r[ix.CD_MUNTY_REFNIS]] ??= {})[r[ix.CD_YEAR]] = [decl, total == null ? null : Math.round(total), num(r[ix.MS_TOT_RESIDENTS])];
  }
  return out;
}

function aggregate(members, code, name, immo) {
  const ages = new Map();
  const inc = {};
  const a = { code, name, pop: 0, foreign: 0, m: new Array(20).fill(0), f: new Array(20).fill(0) };
  for (const m of members) {
    a.pop += m.pop;
    a.foreign += m.foreign;
    m.m.forEach((v, i) => (a.m[i] += v));
    m.f.forEach((v, i) => (a.f[i] += v));
    for (const [age, n] of m.ages) ages.set(age, (ages.get(age) ?? 0) + n);
    for (const [y, [d, t, r]] of Object.entries(m.inc)) {
      const x = (inc[y] ??= [0, 0, 0]);
      x[0] += d;
      x[1] += t ?? 0;
      x[2] += r ?? 0;
    }
  }
  return { ...a, medianAge: medianFromAges(ages), inc, immo };
}

async function main() {
  console.log("Downloading Statbel open data…");
  // One at a time, so the progress lines stay readable.
  const popZip = await download(SOURCES.population.download);
  const incZip = await download(SOURCES.income.download);
  const immoXlsx = await download(SOURCES.immo.download);

  console.log("Parsing…");
  const population = buildPopulation(parsePipe(unzipText(popZip)));
  const income = buildIncome(parsePipe(unzipText(incZip)));
  const immoMunis = parseImmoSheet(readXlsxSheet(immoXlsx, "Per gemeente"));
  const immoBelgium = parseImmoSheet(readXlsxSheet(immoXlsx, "België"));
  const immoRegions = parseImmoSheet(readXlsxSheet(immoXlsx, "Per gewest"));

  const municipalities = [...population.values()].map((m) => ({ ...m, inc: income[m.code] ?? {}, immo: immoMunis[m.code] ?? {} }));
  const missing = municipalities.filter((m) => !income[m.code] || !immoMunis[m.code]).map((m) => m.name);
  if (missing.length) console.warn(`  ! no income or sales data for: ${missing.join(", ")}`);

  const dataset = {
    generatedAt: new Date().toISOString().slice(0, 10),
    sample: false,
    sources: Object.entries(SOURCES).map(([key, s]) => ({ key, title: s.title, file: s.file, period: s.period, url: s.page })),
    belgium: aggregate(municipalities, "01000", "België", Object.values(immoBelgium)[0] ?? {}),
    regions: Object.fromEntries(
      Object.entries(REGIONS).map(([code, name]) => [
        code,
        aggregate(municipalities.filter((m) => m.rgn === code), code, name, immoRegions[code] ?? {}),
      ]),
    ),
    municipalities: municipalities
      .map(({ ages, ...m }) => ({ ...m, medianAge: medianFromAges(ages) }))
      .sort((a, b) => a.name.localeCompare(b.name, "nl")),
  };

  writeFileSync(OUT, JSON.stringify(dataset));
  console.log(`Wrote ${path.relative(ROOT, OUT)}: ${dataset.municipalities.length} municipalities.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`\nFailed: ${err.message}`);
    console.error("Check your internet connection, or whether Statbel moved a file (see SOURCES in this script).");
    process.exit(1);
  });
}
