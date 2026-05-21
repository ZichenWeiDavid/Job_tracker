import { useMemo } from "react";
import { format, parseISO, startOfWeek, addWeeks, isSameDay } from "date-fns";
import { useAppStore } from "@/stores/useAppStore";

const WEEKS_BACK = 8;

interface Bucket {
  weekStart: Date;
  label: string;
  count: number;
}

export function WeeklyChart() {
  const applications = useAppStore((s) => s.applications);

  const buckets = useMemo<Bucket[]>(() => {
    const today = new Date();
    const thisWeekStart = startOfWeek(today, { weekStartsOn: 1 }); // Monday
    const earliestStart = addWeeks(thisWeekStart, -(WEEKS_BACK - 1));

    const rows: Bucket[] = [];
    for (let i = 0; i < WEEKS_BACK; i++) {
      const weekStart = addWeeks(earliestStart, i);
      rows.push({
        weekStart,
        label: format(weekStart, "MMM d"),
        count: 0,
      });
    }

    for (const a of applications) {
      const applied = startOfWeek(parseISO(a.applied_date), {
        weekStartsOn: 1,
      });
      if (applied < earliestStart) continue;
      const idx = rows.findIndex((b) => isSameDay(b.weekStart, applied));
      if (idx >= 0) rows[idx].count++;
    }
    return rows;
  }, [applications]);

  const max = Math.max(1, ...buckets.map((b) => b.count));

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
        Applications per week (last {WEEKS_BACK})
      </h2>
      <div className="rounded-lg border p-4">
        <div className="grid grid-cols-8 items-end gap-2" style={{ height: 140 }}>
          {buckets.map((b) => {
            const heightPct = (b.count / max) * 100;
            return (
              <div
                key={b.weekStart.toISOString()}
                className="flex h-full flex-col items-center justify-end gap-1"
              >
                <span className="text-xs tabular-nums text-muted-foreground">
                  {b.count || ""}
                </span>
                <div
                  className="w-full rounded-t bg-foreground/80 transition-all"
                  style={{ height: `${heightPct}%`, minHeight: b.count ? 4 : 0 }}
                  title={`${b.label}: ${b.count}`}
                />
              </div>
            );
          })}
        </div>
        <div className="mt-2 grid grid-cols-8 gap-2">
          {buckets.map((b) => (
            <div
              key={b.weekStart.toISOString()}
              className="text-center text-[10px] uppercase tracking-wide text-muted-foreground"
            >
              {b.label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
