import type { Metadata } from "next";
import Link from "next/link";
import { load } from "@/lib/data";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Gemeentekompas", template: "%s · Gemeentekompas" },
  description:
    "Elke Belgische gemeente in cijfers: bevolking, leeftijd, inkomen en vastgoedprijzen, op basis van open data van Statbel.",
};

const NAV = [
  { href: "/", label: "Ranglijst" },
  { href: "/budget", label: "Waar kan ik kopen?" },
  { href: "/vergelijk", label: "Vergelijk" },
  { href: "/over", label: "Over de data" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { data } = load();
  return (
    <html lang="nl-BE">
      <body className="flex min-h-dvh flex-col antialiased">
        <div className="flex h-1" aria-hidden>
          <span className="flex-1 bg-black" />
          <span className="flex-1 bg-[#fdda24]" />
          <span className="flex-1 bg-[#ef3340]" />
        </div>
        <header className="border-line bg-card border-b">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              Gemeente<span className="text-accent">kompas</span>
            </Link>
            <nav aria-label="Hoofdmenu" className="text-muted flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="hover:text-ink">
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        {data.sample && (
          <div className="bg-accent-soft text-ink border-line border-b px-4 py-2 text-center text-sm">
            Voorbeeldmodus: {data.municipalities.length} gemeenten. Voer <code className="font-mono">pnpm data</code>{" "}
            uit om alle {565} Belgische gemeenten van Statbel op te halen.
          </div>
        )}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">{children}</main>
        <footer className="border-line text-muted border-t">
          <div className="mx-auto max-w-6xl px-4 py-6 text-xs sm:px-6">
            Bron: Statbel (Algemene Directie Statistiek), open data onder licentie CC BY 4.0. Bewerking en
            visualisatie: Gemeentekompas. Gegevens opgehaald op {data.generatedAt}.{" "}
            <Link href="/over" className="underline">
              Over de data
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
