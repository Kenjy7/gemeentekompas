import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LineChart } from "@/components/LineChart";
import { Pyramid } from "@/components/Pyramid";
import { Compare, StatCard } from "@/components/StatCard";
import { load } from "@/lib/data";
import { fmtCompactEuro, fmtEuro, fmtInt, fmtOne, fmtPct, fmtSigned } from "@/lib/format";
import {
  ageGroups,
  immoMedian,
  immoSales,
  incomePerDeclaration,
  incomePerResident,
  pctChange,
  pyramidShares,
} from "@/lib/metrics";
import type { Area } from "@/lib/types";

export function generateStaticParams() {
  return [...load().bySlug.keys()].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const m = load().bySlug.get((await params).slug);
  return m
    ? { title: m.name, description: `Bevolking, inkomen en vastgoedprijzen van ${m.name} (${m.provName}).` }
    : {};
}

const diff = (a: number | null, b: number | null) => pctChange(b, a);

function series(area: Area, years: string[], pick: (a: Area, y: string) => number | null) {
  return Object.fromEntries(years.map((y) => [y, pick(area, y)]));
}

export default async function MunicipalityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data, bySlug, summaries, incomeYear, immoYear } = load();
  const m = bySlug.get(slug);
  if (!m) notFound();
  const region = data.regions[m.rgn];
  const be = data.belgium;
  const summary = summaries.find((s) => s.code === m.code)!;

  const incomeYears = Object.keys(be.inc).sort();
  const immoYears = Object.keys(be.immo).sort();
  const inc = incomePerResident(m, incomeYear);
  const house = immoMedian(m, immoYear);
  const flat = immoMedian(m, immoYear, "apartments");
  const groups = ageGroups(m);
  const share = pyramidShares(m);
  const refShare = pyramidShares(be);
  const sameDistrict = summaries
    .filter((s) => s.code !== m.code && data.municipalities.find((x) => x.code === s.code)?.dstr === m.dstr)
    .sort((a, b) => b.pop - a.pop);
  const houseIncomeYears = summary.affordability;
  const regionAfford = (() => {
    const h = immoMedian(region, immoYear);
    const d = incomePerDeclaration(region, incomeYear);
    return h != null && d ? h / d : null;
  })();
  const rank = (key: "incomePerResident" | "houseMedian" | "pop") => {
    const sorted = summaries.filter((s) => s[key] != null).sort((a, b) => (b[key] as number) - (a[key] as number));
    return { pos: sorted.findIndex((s) => s.code === m.code) + 1, of: sorted.length };
  };
  const incRank = rank("incomePerResident");

  return (
    <article className="space-y-12">
      <header className="space-y-3">
        <nav aria-label="Kruimelpad" className="text-muted text-sm">
          <Link href="/" className="hover:text-ink">
            België
          </Link>{" "}
          / {region.name} / {m.provName.replace("Provincie ", "")} / {m.dstrName.replace("Arrondissement ", "")}
        </nav>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          {m.name}
          {m.nameFr !== m.name && <span className="text-muted ml-3 text-2xl font-normal">{m.nameFr}</span>}
        </h1>
        <p className="text-muted max-w-3xl text-lg">
          {m.name} telt {fmtInt(m.pop)} inwoners, de helft is jonger dan {fmtInt(m.medianAge)} jaar. Het gemiddelde
          inkomen per inwoner is {fmtEuro(inc)}, plaats {incRank.pos} van {incRank.of} gemeenten.{" "}
          {house != null
            ? `Een huis kostte er in ${immoYear} doorgaans ${fmtEuro(house)}.`
            : `Er waren in ${immoYear} te weinig huisverkopen voor een betrouwbare mediaanprijs.`}
        </p>
        <Link href={`/vergelijk?g=${slug}`} className="text-accent inline-block text-sm hover:underline">
          Vergelijk met een andere gemeente →
        </Link>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Kerncijfers">
        <StatCard label="Inwoners" value={fmtInt(m.pop)} note={`${fmtPct((m.foreign / m.pop) * 100)} zonder Belgische nationaliteit`} />
        <StatCard label="Mediaanleeftijd" value={`${fmtInt(m.medianAge)} jaar`}>
          <Compare label={region.name.replace(" Hoofdstedelijk", "")} value={`${fmtInt(region.medianAge)} jaar`} diff={null} />
          <Compare label="België" value={`${fmtInt(be.medianAge)} jaar`} diff={null} />
        </StatCard>
        <StatCard label={`Inkomen per inwoner (${incomeYear})`} value={fmtEuro(inc)}>
          <Compare
            label={region.name.replace(" Hoofdstedelijk", "")}
            value={fmtEuro(incomePerResident(region, incomeYear))}
            diff={diff(inc, incomePerResident(region, incomeYear))}
          />
          <Compare label="België" value={fmtEuro(incomePerResident(be, incomeYear))} diff={diff(inc, incomePerResident(be, incomeYear))} />
        </StatCard>
        <StatCard label={`Mediaanprijs huis (${immoYear})`} value={fmtEuro(house)} note={`${fmtInt(immoSales(m, immoYear))} verkopen`}>
          <Compare
            label={region.name.replace(" Hoofdstedelijk", "")}
            value={fmtEuro(immoMedian(region, immoYear))}
            diff={diff(house, immoMedian(region, immoYear))}
          />
          <Compare label="België" value={fmtEuro(immoMedian(be, immoYear))} diff={diff(house, immoMedian(be, immoYear))} />
        </StatCard>
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <div className="border-line bg-card space-y-4 rounded-xl border p-5">
          <div>
            <h2 className="text-lg font-semibold">Wie woont er?</h2>
            <p className="text-muted text-sm">
              {fmtPct(groups.young)} is jonger dan 20, {fmtPct(groups.working)} tussen 20 en 64 en {fmtPct(groups.old)} is
              65 of ouder. De lijntjes tonen de verdeling in heel België.
            </p>
          </div>
          <Pyramid m={share.m} f={share.f} refM={refShare.m} refF={refShare.f} name={m.name} refName="België" />
        </div>

        <div className="border-line bg-card space-y-4 rounded-xl border p-5">
          <div>
            <h2 className="text-lg font-semibold">Inkomen per inwoner</h2>
            <p className="text-muted text-sm">
              Gemiddeld netto belastbaar inkomen per inwoner, {incomeYears[0]}-{incomeYear}. Per aangifte is dat{" "}
              {fmtEuro(incomePerDeclaration(m, incomeYear))}.
            </p>
          </div>
          <LineChart
            label={`Inkomen per inwoner in ${m.name}, ${region.name} en België`}
            years={incomeYears}
            format={fmtCompactEuro}
            series={[
              { name: m.name, stroke: "stroke-accent", fill: "fill-accent bg-accent", values: series(m, incomeYears, (a, y) => incomePerResident(a, y)) },
              { name: region.name, stroke: "stroke-region", fill: "fill-region bg-region", values: series(region, incomeYears, (a, y) => incomePerResident(a, y)) },
              { name: "België", stroke: "stroke-belgium", fill: "fill-belgium bg-belgium", dashed: true, values: series(be, incomeYears, (a, y) => incomePerResident(a, y)) },
            ]}
          />
        </div>
      </section>

      <section className="border-line bg-card space-y-5 rounded-xl border p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Vastgoedprijzen</h2>
            <p className="text-muted max-w-2xl text-sm">
              Mediaanprijs van verkochte woningen per jaar. Statbel toont een mediaan pas vanaf 16 verkopen; jaren met
              minder verkopen vallen weg uit de lijn.
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-6 text-sm">
            <div>
              <dt className="text-muted text-xs">Huis</dt>
              <dd className="font-mono text-lg tabular-nums">{fmtEuro(house)}</dd>
            </div>
            <div>
              <dt className="text-muted text-xs">Appartement</dt>
              <dd className="font-mono text-lg tabular-nums">{fmtEuro(flat)}</dd>
            </div>
            <div>
              <dt className="text-muted text-xs">Huis, 5 jaar</dt>
              <dd className="font-mono text-lg tabular-nums">{fmtSigned(summary.houseChange5y)}</dd>
            </div>
          </dl>
        </div>
        <LineChart
          wide
          label={`Mediaanprijs van huizen en appartementen in ${m.name}`}
          years={immoYears}
          format={fmtCompactEuro}
          series={[
            { name: `Huizen in ${m.name}`, stroke: "stroke-accent", fill: "fill-accent bg-accent", values: series(m, immoYears, (a, y) => immoMedian(a, y)) },
            { name: `Appartementen in ${m.name}`, stroke: "stroke-women", fill: "fill-women bg-women", values: series(m, immoYears, (a, y) => immoMedian(a, y, "apartments")) },
            { name: `Huizen in ${region.name}`, stroke: "stroke-region", fill: "fill-region bg-region", dashed: true, values: series(region, immoYears, (a, y) => immoMedian(a, y)) },
          ]}
        />
        <div className="bg-paper rounded-lg p-4 text-sm">
          <span className="font-semibold">Betaalbaarheid: </span>
          {houseIncomeYears != null ? (
            <>
              een doorsneehuis kost hier {fmtOne(houseIncomeYears)} keer het gemiddelde jaarinkomen per aangifte
              {regionAfford != null && <> (in het gewest {fmtOne(regionAfford)} keer)</>}. Dat zegt iets over de
              verhouding tussen prijzen en inkomens van de mensen die er al wonen, niet over wat jij kan lenen.
            </>
          ) : (
            "niet te berekenen zonder mediaanprijs voor huizen."
          )}
        </div>
      </section>

      {sameDistrict.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Andere gemeenten in het arrondissement {m.dstrName.replace("Arrondissement ", "")}</h2>
          <ul className="flex flex-wrap gap-2">
            {sameDistrict.map((s) => (
              <li key={s.code}>
                <Link
                  href={`/gemeente/${s.slug}`}
                  className="border-line bg-card hover:border-accent hover:text-accent inline-block rounded-full border px-3 py-1 text-sm"
                >
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
