import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STYLE_BY_NAME: Record<string, string> = {
  Offer: "bg-green-100 text-green-800 border-green-200",
  Rejected: "bg-red-100 text-red-800 border-red-200",
  Withdrawn: "bg-zinc-100 text-zinc-600 border-zinc-200",
  Ghosted: "bg-zinc-100 text-zinc-600 border-zinc-200",
};

const FALLBACK = "bg-blue-50 text-blue-700 border-blue-100";

export function StatusBadge({ name }: { name: string }) {
  const cls = STYLE_BY_NAME[name] ?? FALLBACK;
  return (
    <Badge variant="outline" className={cn("font-normal", cls)}>
      {name}
    </Badge>
  );
}
