import { useMemo } from "react";
import { useAppStore } from "@/stores/useAppStore";
import { StatusBadge } from "@/components/status-badge";

export function StatusCounts() {
  const applications = useAppStore((s) => s.applications);
  const statuses = useAppStore((s) => s.statuses);
  const setFilters = useAppStore((s) => s.setFilters);

  const counts = useMemo(() => {
    const map = new Map<number, number>();
    for (const a of applications) {
      map.set(a.status_id, (map.get(a.status_id) ?? 0) + 1);
    }
    return map;
  }, [applications]);

  const total = applications.length;

  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          By status
        </h2>
        <span className="text-xs text-muted-foreground">{total} total</span>
      </div>
      <ul className="grid grid-cols-2 gap-2">
        {statuses.map((s) => {
          const n = counts.get(s.id) ?? 0;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => void setFilters({ status_id: s.id })}
                disabled={n === 0}
                className="flex w-full items-center justify-between rounded-md border px-3 py-2 text-left transition-colors hover:bg-muted disabled:opacity-50 disabled:hover:bg-background"
              >
                <StatusBadge name={s.name} />
                <span className="tabular-nums text-sm font-medium">{n}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
