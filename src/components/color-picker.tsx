import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const CATEGORY_COLORS = [
  "#3b82f6", // blue
  "#10b981", // emerald
  "#8b5cf6", // violet
  "#f59e0b", // amber
  "#ef4444", // red
  "#ec4899", // pink
  "#14b8a6", // teal
  "#f97316", // orange
  "#6366f1", // indigo
  "#64748b", // slate
] as const;

export function ColorPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (color: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {CATEGORY_COLORS.map((c) => {
        const selected = c.toLowerCase() === value.toLowerCase();
        return (
          <button
            key={c}
            type="button"
            aria-label={`Pick ${c}`}
            aria-pressed={selected}
            onClick={() => onChange(c)}
            className={cn(
              "relative h-6 w-6 rounded-full transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              selected && "ring-2 ring-foreground ring-offset-2",
            )}
            style={{ backgroundColor: c }}
          >
            {selected && (
              <Check
                className="absolute inset-0 m-auto h-3.5 w-3.5 text-white drop-shadow"
                strokeWidth={3}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
