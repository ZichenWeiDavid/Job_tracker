import { format, parseISO } from "date-fns";

function parseSqliteDate(s: string): Date {
  // SQLite `datetime('now')` returns 'YYYY-MM-DD HH:MM:SS' in UTC, without a Z.
  if (s.length === 19 && s[10] === " ") {
    return new Date(s.replace(" ", "T") + "Z");
  }
  return new Date(s);
}

export function formatDate(isoDate: string): string {
  return format(parseISO(isoDate), "MMM d, yyyy");
}

export function daysSince(isoDatetime: string): number {
  const then = parseSqliteDate(isoDatetime).getTime();
  const ms = Date.now() - then;
  return Math.max(0, Math.floor(ms / 86_400_000));
}

export function daysSinceLabel(isoDatetime: string): string {
  const d = daysSince(isoDatetime);
  if (d === 0) return "today";
  if (d === 1) return "1 day";
  return `${d} days`;
}
