import { useEffect } from "react";
import { useAppStore } from "@/stores/useAppStore";
import { StatusCounts } from "@/components/dashboard/status-counts";
import { CategoryCounts } from "@/components/dashboard/category-counts";
import { WeeklyChart } from "@/components/dashboard/weekly-chart";
import { StaleList } from "@/components/dashboard/stale-list";

export function DashboardPage() {
  const init = useAppStore((s) => s.init);
  const loaded = useAppStore((s) => s.loaded);
  const error = useAppStore((s) => s.error);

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
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <StatusCounts />
        <CategoryCounts />
      </div>
      <WeeklyChart />
      <StaleList />
    </div>
  );
}
