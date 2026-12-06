export function StatCard({
  label,
  value,
  note,
  children,
}: {
  label: string;
  value: string;
  note?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="border-line bg-card rounded-xl border p-4">
      <div className="text-muted text-xs font-medium">{label}</div>
      <div className="mt-1 font-mono text-2xl font-semibold tabular-nums">{value}</div>
      {note && <div className="text-muted mt-0.5 text-xs">{note}</div>}
      {children && <div className="mt-2 space-y-0.5 text-xs">{children}</div>}
    </div>
  );
}

/** "Vlaams Gewest € 34.120 (−8%)" line under a stat card. */
export function Compare({ label, value, diff }: { label: string; value: string; diff: number | null }) {
  return (
    <div className="text-muted flex justify-between gap-2">
      <span>{label}</span>
      <span className="font-mono tabular-nums">
        {value}
        {diff != null && (
          <span className="ml-1.5">
            ({diff > 0 ? "+" : diff < 0 ? "−" : "±"}
            {Math.abs(Math.round(diff))}%)
          </span>
        )}
      </span>
    </div>
  );
}
