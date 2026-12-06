"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { fmtCompactEuro, fmtEuro, fmtInt, fmtOne, fmtPct, fmtSigned } from "@/lib/format";
import type { Summary } from "@/lib/types";
import { LineChart, type Series } from "./LineChart";

export interface CompareItem extends Summary {
  income: Record<string, number | null>;
  house: Record<string, number | null>;
}

const COLORS = [
  { stroke: "stroke-accent", fill: "fill-accent bg-accent" },
  { stroke: "stroke-region", fill: "fill-region bg-region" },
  { stroke: "stroke-women", fill: "fill-women bg-women" },
];

const ROWS: { label: string; value: (s: Summary) => string; text?: boolean }[] = [
  { label: "Provincie", value: (s) => s.provName.replace("Provincie ", ""), text: true },
  { label: "Inwoners", value: (s) => fmtInt(s.pop) },
  { label: "Mediaanleeftijd", value: (s) => `${fmtInt(s.medianAge)} jaar` },
  { label: "Zonder Belgische nationaliteit", value: (s) => fmtPct(s.foreignPct) },
  { label: "Inkomen per inwoner", value: (s) => fmtEuro(s.incomePerResident) },
  { label: "Inkomen per aangifte", value: (s) => fmtEuro(s.incomePerDeclaration) },
  { label: "Mediaanprijs huis", value: (s) => fmtEuro(s.houseMedian) },
  { label: "Huis, verandering 5 jaar", value: (s) => fmtSigned(s.houseChange5y) },
  { label: "Mediaanprijs appartement", value: (s) => fmtEuro(s.apartmentMedian) },
  { label: "Huis in jaarinkomens", value: (s) => fmtOne(s.affordability) },
];

export function Comparer({
  items,
  incomeYears,
  immoYears,
}: {
  items: CompareItem[];
  incomeYears: string[];
  immoYears: string[];
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const chosen = (params.get("g") ?? "")
    .split(",")
    .map((slug) => items.find((i) => i.slug === slug))
    .filter((i): i is CompareItem => !!i)
    .slice(0, 3);

  const setChosen = (slugs: string[]) => {
    const q = slugs.filter(Boolean).join(",");
    router.replace(q ? `${pathname}?g=${q}` : pathname, { scroll: false });
  };

  const toSeries = (pick: (i: CompareItem) => Record<string, number | null>): Series[] =>
    chosen.map((c, i) => ({ name: c.name, ...COLORS[i], values: pick(c) }));

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((slot) => (
          <div key={slot}>
            <label htmlFor={`slot-${slot}`} className="text-muted mb-1 block text-xs font-medium">
              Gemeente {slot + 1}
            </label>
            <select
              id={`slot-${slot}`}
              value={chosen[slot]?.slug ?? ""}
              onChange={(e) => {
                const next = chosen.map((c) => c.slug);
                next[slot] = e.target.value;
                setChosen(next);
              }}
              className="border-line bg-card w-full rounded-lg border px-3 py-2 text-sm"
              disabled={slot > chosen.length}
            >
              <option value="">{slot === 0 ? "Kies een gemeente" : "Voeg toe…"}</option>
              {items.map((i) => (
                <option key={i.slug} value={i.slug}>
                  {i.name}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {chosen.length === 0 ? (
        <p className="text-muted border-line rounded-xl border border-dashed p-10 text-center text-sm">
          Kies hierboven twee of drie gemeenten om ze naast elkaar te zetten.
        </p>
      ) : (
        <>
          <div className="border-line bg-card overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="border-line border-b">
                <tr>
                  <th className="px-4 py-3" />
                  {chosen.map((c, i) => (
                    <th key={c.slug} className="px-4 py-3 text-right">
                      <Link href={`/gemeente/${c.slug}`} className="inline-flex items-center gap-2 font-semibold hover:underline">
                        <span className={`size-2.5 rounded-full ${COLORS[i].fill.split(" ")[1]}`} aria-hidden />
                        {c.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-line divide-y">
                {ROWS.map((r) => (
                  <tr key={r.label}>
                    <th scope="row" className="text-muted px-4 py-2.5 text-left font-normal">
                      {r.label}
                    </th>
                    {chosen.map((c) => (
                      <td key={c.slug} className={`px-4 py-2.5 text-right ${r.text ? "" : "font-mono tabular-nums"}`}>
                        {r.value(c)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="border-line bg-card space-y-3 rounded-xl border p-5">
              <h2 className="font-semibold">Inkomen per inwoner</h2>
              <LineChart label="Inkomen per inwoner" years={incomeYears} format={fmtCompactEuro} series={toSeries((c) => c.income)} />
            </section>
            <section className="border-line bg-card space-y-3 rounded-xl border p-5">
              <h2 className="font-semibold">Mediaanprijs huis</h2>
              <LineChart label="Mediaanprijs huis" years={immoYears} format={fmtCompactEuro} series={toSeries((c) => c.house)} />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
