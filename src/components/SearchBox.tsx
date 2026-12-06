"use client";

import { useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "./icons";

export interface SearchItem {
  slug: string;
  name: string;
  sub: string;
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export function SearchBox({ items, placeholder = "Zoek een gemeente…" }: { items: SearchItem[]; placeholder?: string }) {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    const n = norm(q.trim());
    if (!n) return [];
    const starts = items.filter((i) => norm(i.name).startsWith(n));
    const contains = items.filter((i) => !norm(i.name).startsWith(n) && norm(`${i.name} ${i.sub}`).includes(n));
    return [...starts, ...contains].slice(0, 8);
  }, [q, items]);

  const go = (slug: string) => router.push(`/gemeente/${slug}`);

  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        Zoek een gemeente
      </label>
      <Search className="text-muted pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2" />
      <input
        id={id}
        role="combobox"
        aria-expanded={open && results.length > 0}
        aria-controls={`${id}-list`}
        aria-activedescendant={results[active] ? `${id}-${results[active].slug}` : undefined}
        autoComplete="off"
        value={q}
        placeholder={placeholder}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && results[active]) {
            go(results[active].slug);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        className="border-line bg-card focus:border-accent w-full rounded-xl border py-3.5 pr-4 pl-12 text-base shadow-sm outline-none"
      />
      {open && results.length > 0 && (
        <ul
          id={`${id}-list`}
          role="listbox"
          className="border-line bg-card absolute z-20 mt-2 w-full overflow-hidden rounded-xl border shadow-lg"
        >
          {results.map((r, i) => (
            <li
              key={r.slug}
              id={`${id}-${r.slug}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                go(r.slug);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-baseline justify-between gap-4 px-4 py-2.5 ${
                i === active ? "bg-accent-soft" : ""
              }`}
            >
              <span className="font-medium">{r.name}</span>
              <span className="text-muted truncate text-xs">{r.sub}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
