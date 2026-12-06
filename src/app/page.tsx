import { RankingTable } from "@/components/RankingTable";
import { SearchBox } from "@/components/SearchBox";
import { StatCard } from "@/components/StatCard";
import { load } from "@/lib/data";
import { fmtEuro, fmtInt, fmtPct } from "@/lib/format";
import { immoMedian, incomePerResident } from "@/lib/metrics";

export default function HomePage() {
  const { data, summaries, incomeYear, immoYear } = load();
  const be = data.belgium;
  const regions = Object.values(data.regions).map((r) => ({ code: r.code, name: r.name.replace(" Hoofdstedelijk", "") }));

  return (
    <div className="space-y-12">
      <section className="max-w-3xl space-y-5">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Elke Belgische gemeente in cijfers</h1>
        <p className="text-muted text-lg">
          Hoeveel mensen er wonen, hoe oud ze zijn, wat ze verdienen en wat een huis er kost. Gebaseerd op open data van
          Statbel, vergeleken met je gewest en heel België.
        </p>
        <SearchBox items={summaries.map((s) => ({ slug: s.slug, name: s.name, sub: s.provName }))} />
      </section>

      <section aria-labelledby="be-title" className="space-y-3">
        <h2 id="be-title" className="text-muted text-sm font-semibold tracking-wide uppercase">
          België
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Inwoners" value={fmtInt(be.pop)} note={`${fmtPct((be.foreign / be.pop) * 100)} zonder Belgische nationaliteit`} />
          <StatCard label="Mediaanleeftijd" value={`${fmtInt(be.medianAge)} jaar`} note="De helft is jonger, de helft ouder" />
          <StatCard label={`Inkomen per inwoner (${incomeYear})`} value={fmtEuro(incomePerResident(be, incomeYear))} note="Netto belastbaar, gemiddeld" />
          <StatCard
            label={`Mediaanprijs huis (${immoYear})`}
            value={fmtEuro(immoMedian(be, immoYear))}
            note={`Appartement: ${fmtEuro(immoMedian(be, immoYear, "apartments"))}`}
          />
        </div>
      </section>

      <section aria-labelledby="rank-title" className="space-y-4">
        <div>
          <h2 id="rank-title" className="text-2xl font-semibold tracking-tight">
            Ranglijst
          </h2>
          <p className="text-muted mt-1 text-sm">
            Klik op een kolom om te sorteren. &quot;Jaarinkomens&quot; is hoeveel keer het gemiddelde jaarinkomen per
            aangifte een doorsneehuis kost: hoe lager, hoe betaalbaarder.
          </p>
        </div>
        <RankingTable rows={summaries} regions={regions} />
      </section>
    </div>
  );
}
