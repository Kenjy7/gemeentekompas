import type { Metadata } from "next";
import { Suspense } from "react";
import { Comparer, type CompareItem } from "@/components/Comparer";
import { load } from "@/lib/data";
import { immoMedian, incomePerResident } from "@/lib/metrics";

export const metadata: Metadata = { title: "Vergelijk gemeenten" };

export default function ComparePage() {
  const { data, summaries } = load();
  const incomeYears = Object.keys(data.belgium.inc).sort();
  const immoYears = Object.keys(data.belgium.immo).sort();
  const items: CompareItem[] = summaries.map((s) => {
    const m = data.municipalities.find((x) => x.code === s.code)!;
    return {
      ...s,
      income: Object.fromEntries(incomeYears.map((y) => [y, incomePerResident(m, y)])),
      house: Object.fromEntries(immoYears.map((y) => [y, immoMedian(m, y)])),
    };
  });

  return (
    <div className="space-y-8">
      <header className="max-w-3xl space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight">Vergelijk gemeenten</h1>
        <p className="text-muted text-lg">Zet tot drie gemeenten naast elkaar. De link in je adresbalk kan je delen.</p>
      </header>
      <Suspense fallback={<div className="bg-card border-line h-40 animate-pulse rounded-xl border" />}>
        <Comparer items={items} incomeYears={incomeYears} immoYears={immoYears} />
      </Suspense>
    </div>
  );
}
