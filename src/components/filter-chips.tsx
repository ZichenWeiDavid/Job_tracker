import { useAppStore } from "@/stores/useAppStore";
import { cn } from "@/lib/utils";

export function FilterChips() {
  const { categories, statuses, filters, setFilters } = useAppStore();

  return (
    <div className="space-y-2">
      <ChipRow label="Category">
        <Chip
          active={filters.category_id === undefined}
          onClick={() => void setFilters({ category_id: undefined })}
        >
          All
        </Chip>
        {categories.map((c) => (
          <Chip
            key={c.id}
            active={filters.category_id === c.id}
            color={c.color}
            onClick={() => void setFilters({ category_id: c.id })}
          >
            {c.name}
          </Chip>
        ))}
      </ChipRow>
      <ChipRow label="Status">
        <Chip
          active={filters.status_id === undefined}
          onClick={() => void setFilters({ status_id: undefined })}
        >
          All
        </Chip>
        {statuses.map((s) => (
          <Chip
            key={s.id}
            active={filters.status_id === s.id}
            onClick={() => void setFilters({ status_id: s.id })}
          >
            {s.name}
          </Chip>
        ))}
      </ChipRow>
    </div>
  );
}

function ChipRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-20 shrink-0 text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Chip({
  active,
  color,
  onClick,
  children,
}: {
  active: boolean;
  color?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors",
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-background text-foreground hover:bg-muted",
      )}
    >
      {color && (
        <span
          aria-hidden
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: color }}
        />
      )}
      {children}
    </button>
  );
}
