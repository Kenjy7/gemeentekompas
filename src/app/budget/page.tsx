import type { Metadata } from "next";
import { BudgetFinder } from "@/components/BudgetFinder";
import { load } from "@/lib/data";

export const metadata: Metadata = { title: "Waar kan ik kopen?" };

export default function BudgetPage() {
  const { data, summaries, immoYear } = load();
  return (
    <div className="space-y-8">
      <header className="max-w-3xl space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight">Waar kan ik kopen?</h1>
        <p className="text-muted text-lg">
          Kies een budget en zie in welke gemeenten de helft van de verkochte woningen in {immoYear} goedkoper was. Een
          mediaan is een middenwaarde: er zijn altijd duurdere en goedkopere woningen.
        </p>
      </header>
      <BudgetFinder
        rows={summaries}
        year={immoYear}
        regions={Object.values(data.regions).map((r) => ({ code: r.code, name: r.name }))}
      />
    </div>
  );
}
