import { useMemo } from "react";
import { useAppStore } from "@/stores/useAppStore";
import { CategoryBadge } from "@/components/category-badge";

export function CategoryCounts() {
  const applications = useAppStore((s) => s.applications);
  const categories = useAppStore((s) => s.categories);
  const setFilters = useAppStore((s) => s.setFilters);

  const counts = useMemo(() => {
    const map = new Map<number, number>();
    for (const a of applications) {
      map.set(a.category_id, (map.get(a.category_id) ?? 0) + 1);
    }
    return map;
  }, [applications]);

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
        By category
      </h2>
      <ul className="grid grid-cols-2 gap-2">
        {categories.map((c) => {
          const n = counts.get(c.id) ?? 0;
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => void setFilters({ category_id: c.id })}
                disabled={n === 0}
                className="flex w-full items-center justify-between rounded-md border px-3 py-2 text-left transition-colors hover:bg-muted disabled:opacity-50 disabled:hover:bg-background"
              >
                <CategoryBadge name={c.name} color={c.color} />
                <span className="tabular-nums text-sm font-medium">{n}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
