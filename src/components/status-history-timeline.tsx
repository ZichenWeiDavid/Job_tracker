import { useEffect, useState } from "react";
import { getDb } from "@/lib/db/connection";
import {
  listHistory,
  type StatusHistoryEntry,
} from "@/lib/repositories/statusHistory";
import { StatusBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/date";

function formatChangedAt(s: string): string {
  // Stored as 'YYYY-MM-DD HH:MM:SS' UTC.
  const d =
    s.length === 19 && s[10] === " "
      ? new Date(s.replace(" ", "T") + "Z")
      : new Date(s);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function StatusHistoryTimeline({
  applicationId,
  reloadToken,
}: {
  applicationId: number;
  reloadToken: number;
}) {
  const [entries, setEntries] = useState<StatusHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const db = await getDb();
      const rows = await listHistory(db, applicationId);
      if (!cancelled) {
        setEntries(rows);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applicationId, reloadToken]);

  if (loading) {
    return <p className="text-xs text-muted-foreground">Loading history…</p>;
  }
  if (entries.length === 0) {
    return <p className="text-xs text-muted-foreground">No history yet.</p>;
  }

  return (
    <ol className="space-y-3 border-l border-border pl-4">
      {entries.map((e) => (
        <li key={e.id} className="relative">
          <span
            aria-hidden
            className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-foreground"
          />
          <div className="flex items-center gap-2">
            <StatusBadge name={e.status} />
            <span className="text-xs text-muted-foreground">
              {formatChangedAt(e.changed_at)}
            </span>
          </div>
          {e.note && (
            <p className="mt-1 text-sm text-foreground/90">{e.note}</p>
          )}
        </li>
      ))}
    </ol>
  );
}

export { formatDate };
