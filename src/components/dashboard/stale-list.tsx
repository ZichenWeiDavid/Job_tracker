import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "@/stores/useAppStore";
import { StatusBadge } from "@/components/status-badge";
import { CategoryBadge } from "@/components/category-badge";
import { daysSince, daysSinceLabel } from "@/lib/date";

const STALE_THRESHOLD_DAYS = 14;

export function StaleList() {
  const applications = useAppStore((s) => s.applications);
  const statuses = useAppStore((s) => s.statuses);
  const select = useAppStore((s) => s.selectApplication);
  const navigate = useNavigate();

  const stale = useMemo(() => {
    const terminalIds = new Set(
      statuses.filter((s) => s.is_terminal).map((s) => s.id),
    );
    return applications
      .map((a) => ({ a, age: daysSince(a.last_updated) }))
      .filter(
        ({ a, age }) =>
          age >= STALE_THRESHOLD_DAYS && !terminalIds.has(a.status_id),
      )
      .sort((x, y) => y.age - x.age);
  }, [applications, statuses]);

  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Stale (no update in {STALE_THRESHOLD_DAYS}+ days)
        </h2>
        <span className="text-xs text-muted-foreground">{stale.length}</span>
      </div>
      <div className="rounded-lg border">
        {stale.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Nothing stale. Nice.
          </p>
        ) : (
          <ul className="divide-y">
            {stale.map(({ a }) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => {
                    navigate("/applications");
                    select(a.id);
                  }}
                  className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{a.company}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {a.position}
                    </div>
                  </div>
                  <div className="ml-3 flex items-center gap-2">
                    <CategoryBadge
                      name={a.category_name}
                      color={a.category_color}
                    />
                    <StatusBadge name={a.status_name} />
                    <span className="w-20 text-right tabular-nums text-xs text-muted-foreground">
                      {daysSinceLabel(a.last_updated)} ago
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

