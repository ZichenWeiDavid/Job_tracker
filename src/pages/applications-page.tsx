import { useEffect } from "react";
import { Plus } from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";
import { ApplicationsTable } from "@/components/applications-table";
import { FilterChips } from "@/components/filter-chips";
import { Button } from "@/components/ui/button";

export function ApplicationsPage() {
  const init = useAppStore((s) => s.init);
  const loaded = useAppStore((s) => s.loaded);
  const error = useAppStore((s) => s.error);
  const applications = useAppStore((s) => s.applications);
  const openQuickAdd = useAppStore((s) => s.openQuickAdd);
  const filtersActive = useAppStore(
    (s) =>
      s.filters.category_id !== undefined || s.filters.status_id !== undefined,
  );

  useEffect(() => {
    void init();
  }, [init]);

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive">
        Failed to load: {error}
      </div>
    );
  }

  if (!loaded) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl font-semibold">Applications</h1>
          <span className="text-sm text-muted-foreground">
            {applications.length} {applications.length === 1 ? "row" : "rows"}
            {filtersActive ? " (filtered)" : ""}
          </span>
        </div>
        <Button size="sm" onClick={openQuickAdd}>
          <Plus className="mr-1 h-4 w-4" />
          New
          <kbd className="ml-2 rounded bg-primary-foreground/20 px-1.5 py-0.5 font-mono text-[10px]">
            ⌘N
          </kbd>
        </Button>
      </div>
      <FilterChips />
      {applications.length === 0 ? (
        <EmptyState filtersActive={filtersActive} />
      ) : (
        <ApplicationsTable applications={applications} />
      )}
    </div>
  );
}

function EmptyState({ filtersActive }: { filtersActive: boolean }) {
  const openQuickAdd = useAppStore((s) => s.openQuickAdd);
  return (
    <div className="rounded-lg border border-dashed py-12 text-center">
      <p className="text-sm text-muted-foreground">
        {filtersActive
          ? "No applications match the current filters."
          : "No applications yet."}
      </p>
      {!filtersActive && (
        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={openQuickAdd}
        >
          <Plus className="mr-1 h-4 w-4" />
          Add your first application
        </Button>
      )}
    </div>
  );
}
