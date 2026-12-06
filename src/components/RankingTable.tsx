"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { fmtEuro, fmtInt, fmtOne, fmtPct, fmtSigned } from "@/lib/format";
import type { Summary } from "@/lib/types";
import { ArrowUpDown } from "./icons";

type Key = keyof Pick<
  Summary,
  "name" | "pop" | "medianAge" | "incomePerResident" | "houseMedian" | "houseChange5y" | "affordability" | "foreignPct"
>;

const COLUMNS: { key: Key; label: string; title: string; format: (s: Summary) => string; numeric: boolean }[] = [
  { key: "name", label: "Gemeente", title: "", format: (s) => s.name, numeric: false },
  { key: "pop", label: "Inwoners", title: "Op 1 januari", format: (s) => fmtInt(s.pop), numeric: true },
  { key: "medianAge", label: "Med. leeftijd", title: "De helft van de inwoners is jonger", format: (s) => fmtInt(s.medianAge), numeric: true },
  { key: "incomePerResident", label: "Inkomen/inw.", title: "Netto belastbaar inkomen per inwoner", format: (s) => fmtEuro(s.incomePerResident), numeric: true },
  { key: "houseMedian", label: "Huis (mediaan)", title: "Mediaanprijs van een verkocht huis", format: (s) => fmtEuro(s.houseMedian), numeric: true },
  { key: "houseChange5y", label: "5 jaar", title: "Verandering mediaanprijs huis over vijf jaar", format: (s) => fmtSigned(s.houseChange5y), numeric: true },
  { key: "affordability", label: "Jaarinkomens", title: "Mediaanprijs huis gedeeld door het gemiddelde inkomen per aangifte", format: (s) => fmtOne(s.affordability), numeric: true },
  { key: "foreignPct", label: "Niet-Belg", title: "Aandeel inwoners zonder Belgische nationaliteit", format: (s) => fmtPct(s.foreignPct), numeric: true },
];

export function RankingTable({ rows, regions }: { rows: Summary[]; regions: { code: string; name: string }[] }) {
  const [sort, setSort] = useState<{ key: Key; desc: boolean }>({ key: "pop", desc: true });
  const [region, setRegion] = useState("all");
  const [showAll, setShowAll] = useState(false);

  const sorted = useMemo(() => {
    const list = rows.filter((r) => region === "all" || r.rgn === region);
    return list.sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp = typeof av === "string" ? av.localeCompare(bv as string, "nl") : (av as number) - (bv as number);
      return sort.desc ? -cmp : cmp;
    });
  }, [rows, sort, region]);

  const shown = showAll ? sorted : sorted.slice(0, 25);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm" role="group" aria-label="Filter op gewest">
        {[{ code: "all", name: "Heel België" }, ...regions].map((r) => (
          <button
            key={r.code}
            type="button"
            aria-pressed={region === r.code}
            onClick={() => setRegion(r.code)}
            className={`rounded-full border px-3 py-1 ${
              region === r.code ? "border-accent bg-accent-soft text-accent" : "border-line bg-card text-muted hover:text-ink"
            }`}
          >
            {r.name}
          </button>
        ))}
      </div>
      <div className="border-line bg-card overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-line text-muted border-b text-xs">
            <tr>
              <th className="w-10 px-3 py-3 text-right font-medium">#</th>
              {COLUMNS.map((c) => (
                <th
                  key={c.key}
                  title={c.title || undefined}
                  aria-sort={sort.key === c.key ? (sort.desc ? "descending" : "ascending") : undefined}
                  className={`px-3 py-3 font-medium ${c.numeric ? "text-right" : "text-left"}`}
                >
                  <button
                    type="button"
                    onClick={() => setSort((s) => ({ key: c.key, desc: s.key === c.key ? !s.desc : c.numeric }))}
                    className={`hover:text-ink inline-flex items-center gap-1 ${sort.key === c.key ? "text-ink" : ""}`}
                  >
                    {c.label}
                    <ArrowUpDown className="size-3 opacity-60" />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-line divide-y">
            {shown.map((r, i) => (
              <tr key={r.code} className="hover:bg-paper">
                <td className="text-muted px-3 py-2.5 text-right tabular-nums">{i + 1}</td>
                {COLUMNS.map((c) => (
                  <td
                    key={c.key}
                    className={`px-3 py-2.5 ${c.numeric ? "text-right font-mono tabular-nums" : ""} ${
                      c.key === "houseChange5y" && r.houseChange5y != null ? (r.houseChange5y > 0 ? "text-up" : "text-down") : ""
                    }`}
                  >
                    {c.key === "name" ? (
                      <Link href={`/gemeente/${r.slug}`} className="font-medium hover:underline">
                        {r.name}
                        <span className="text-muted ml-2 text-xs font-normal">{r.provName.replace("Provincie ", "")}</span>
                      </Link>
                    ) : (
                      c.format(r)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sorted.length > 25 && (
        <button type="button" onClick={() => setShowAll((s) => !s)} className="text-accent text-sm hover:underline">
          {showAll ? "Toon minder" : `Toon alle ${sorted.length} gemeenten`}
        </button>
      )}
    </div>
  );
}
