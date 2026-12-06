import type { Metadata } from "next";
import { load } from "@/lib/data";

export const metadata: Metadata = { title: "Over de data" };

export default function AboutPage() {
  const { data, incomeYear, immoYear } = load();
  return (
    <article className="max-w-3xl space-y-8">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight">Over de data</h1>
        <p className="text-muted text-lg">
          Alle cijfers komen uit de open data van Statbel, het Belgische statistiekbureau. Gemeentekompas haalt de
          bestanden op, rekent ze om en zet ze naast elkaar.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Bronnen</h2>
        <ul className="border-line bg-card divide-line divide-y rounded-xl border">
          {data.sources.map((s) => (
            <li key={s.key} className="p-4 text-sm">
              <a href={s.url} className="font-medium hover:underline">
                {s.title}
              </a>
              <div className="text-muted mt-0.5">
                {s.file} · {s.period}
              </div>
            </li>
          ))}
        </ul>
        <p className="text-muted text-sm">
          Licentie: Creative Commons Naamsvermelding 4.0 (CC BY 4.0). Bron: Statbel (Algemene Directie Statistiek,
          Statistics Belgium). Opgehaald op {data.generatedAt}.
        </p>
      </section>

      <section className="space-y-3 text-sm leading-relaxed">
        <h2 className="text-xl font-semibold">Wat de cijfers betekenen</h2>
        <dl className="space-y-4">
          <div>
            <dt className="font-semibold">Inwoners en leeftijd</dt>
            <dd className="text-muted">
              De officiële bevolking op 1 januari. De mediaanleeftijd is de leeftijd waarbij de helft van de inwoners
              jonger is en de helft ouder.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Inkomen per inwoner ({incomeYear})</dt>
            <dd className="text-muted">
              Het totale netto belastbare inkomen uit de personenbelasting, gedeeld door het aantal inwoners. Het
              inkomen per aangifte deelt hetzelfde totaal door het aantal aangiftes (een koppel doet één gezamenlijke
              aangifte). Vrijgestelde inkomens zoals kindergeld en sommige uitkeringen tellen niet mee, en een gemiddelde
              wordt omhooggetrokken door hoge inkomens.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Vastgoedprijzen ({immoYear})</dt>
            <dd className="text-muted">
              De mediaanprijs van woningen die in dat jaar verkocht werden, volgens de aard in de verkoopakte. Statbel
              geeft pas een mediaan vanaf 16 verkopen met een geldige prijs. Kleine gemeenten hebben daarom soms geen
              prijs voor appartementen of villa&apos;s.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Huis in jaarinkomens</dt>
            <dd className="text-muted">
              De mediaanprijs van een huis gedeeld door het gemiddelde inkomen per aangifte. Een ruwe maat voor de
              verhouding tussen prijzen en inkomens in een gemeente, geen leencapaciteit.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Gemeentegrenzen</dt>
            <dd className="text-muted">
              De cijfers volgen de gemeenten zoals ze sinds de fusies van 1 januari 2025 bestaan (565 gemeenten). Statbel
              rekent oudere jaren terug naar die grenzen, zodat de reeksen vergelijkbaar blijven.
            </dd>
          </div>
        </dl>
      </section>

      <section className="space-y-2 text-sm">
        <h2 className="text-xl font-semibold">Zelf de data vernieuwen</h2>
        <p className="text-muted">
          Het script <code className="font-mono">scripts/fetch-statbel.mjs</code> downloadt de drie bestanden en maakt
          er één JSON-bestand van. Draai <code className="font-mono">pnpm data</code> en bouw de site opnieuw.
        </p>
      </section>
    </article>
  );
}
