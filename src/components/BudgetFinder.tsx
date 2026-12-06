"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { fmtEuro, fmtInt, fmtSigned } from "@/lib/format";
import type { Summary } from "@/lib/types";

const STEPS = [150_000, 200_000, 250_000, 300_000, 350_000, 400_000, 500_000, 750_000];

export function BudgetFinder({
  rows,
  regions,
  year,
}: {
  rows: Summary[];
  regions: { code: string; name: string }[];
  year: string;
}) {
  const [budget, setBudget] = useState(300_000);
  const [kind, setKind] = useState<"house" | "apartment">("house");
  const [region, setRegion] = useState("all");

  const matches = useMemo(() => {
    const price = (s: Summary) => (kind === "house" ? s.houseMedian : s.apartmentMedian);
    return rows
      .filter((s) => (region === "all" || s.rgn === region) && price(s) != null && price(s)! <= budget)
      .sort((a, b) => price(b)! - price(a)!);
  }, [rows, budget, kind, region]);

  const withPrice = rows.filter((s) => (kind === "house" ? s.houseMedian : s.apartmentMedian) != null).length;

  return (
    <div className="space-y-6">
      <div className="border-line bg-card grid gap-5 rounded-xl border p-5 md:grid-cols-[2fr_1fr_1fr]">
        <div className="space-y-2">
          <label htmlFor="budget" className="flex items-baseline justify-between text-sm font-medium">
            Budget
            <span className="font-mono text-xl tabular-nums">{fmtEuro(budget)}</span>
          </label>
          <input
            id="budget"
            type="range"
            min={100_000}
            max={1_000_000}
            step={10_000}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="accent-accent w-full"
          />
          <div className="flex flex-wrap gap-1.5">
            {STEPS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setBudget(s)}
                className={`rounded-md border px-2 py-0.5 text-xs ${
                  budget === s ? "border-accent text-accent" : "border-line text-muted hover:text-ink"
                }`}
              >
                {fmtEuro(s).replace(".000", "k").replace(/\s/g, "")}
              </button>
            ))}
          </div>
        </div>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Type</legend>
          {(
            [
              ["house", "Huis"],
              ["apartment", "Appartement"],
            ] as const
          ).map(([v, label]) => (
            <label key={v} className="flex items-center gap-2 text-sm">
              <input type="radio" name="kind" checked={kind === v} onChange={() => setKind(v)} className="accent-accent" />
              {label}
            </label>
          ))}
        </fieldset>
        <div className="space-y-2">
          <label htmlFor="region" className="text-sm font-medium">
            Gewest
          </label>
          <select
            id="region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="border-line bg-paper w-full rounded-lg border px-3 py-2 text-sm"
          >
            <option value="all">Heel België</option>
            {regions.map((r) => (
              <option key={r.code} value={r.code}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-sm" aria-live="polite">
        <span className="font-semibold">{matches.length}</span> van de {withPrice} gemeenten met een mediaanprijs hadden in{" "}
        {year} een mediaan{kind === "house" ? "huis" : "appartement"} onder {fmtEuro(budget)}. De duurste staan bovenaan:
        daar kom je het verst met je budget.
      </p>

      {matches.length > 0 ? (
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {matches.slice(0, 60).map((s) => {
            const price = kind === "house" ? s.houseMedian! : s.apartmentMedian!;
            const sales = kind === "house" ? s.houseSales : s.apartmentSales;
            return (
              <li key={s.code}>
                <Link
                  href={`/gemeente/${s.slug}`}
                  className="border-line bg-card hover:border-accent block rounded-xl border p-4 transition-colors"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-medium">{s.name}</span>
                    <span className="font-mono tabular-nums">{fmtEuro(price)}</span>
                  </div>
                  <div className="text-muted mt-1 flex justify-between text-xs">
                    <span>{s.provName.replace("Provincie ", "")}</span>
                    <span>
                      {fmtInt(sales)} verkopen
                      {kind === "house" && s.houseChange5y != null && <> · {fmtSigned(s.houseChange5y)} in 5 jaar</>}
                    </span>
                  </div>
                  <div className="bg-paper mt-3 h-1.5 overflow-hidden rounded-full">
                    <div className="bg-accent h-full rounded-full" style={{ width: `${(price / budget) * 100}%` }} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-muted border-line rounded-xl border border-dashed p-8 text-center text-sm">
          Geen gemeenten onder dit budget. Probeer een hoger bedrag of een ander gewest.
        </p>
      )}
      {matches.length > 60 && <p className="text-muted text-sm">En nog {matches.length - 60} andere.</p>}
    </div>
  );
}
