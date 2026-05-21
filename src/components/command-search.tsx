import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CategoryBadge } from "@/components/category-badge";
import { StatusBadge } from "@/components/status-badge";
import { useAppStore } from "@/stores/useAppStore";
import { cn } from "@/lib/utils";

const MAX_RESULTS = 20;

export function CommandSearch() {
  const open = useAppStore((s) => s.searchOpen);
  const close = useAppStore((s) => s.closeSearch);
  const applications = useAppStore((s) => s.applications);
  const select = useAppStore((s) => s.selectApplication);
  const navigate = useNavigate();

  const [q, setQ] = useState("");
  const [highlight, setHighlight] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return applications.slice(0, MAX_RESULTS);
    return applications
      .filter((a) => {
        const hay = `${a.company} ${a.position} ${a.notes ?? ""}`.toLowerCase();
        return hay.includes(term);
      })
      .slice(0, MAX_RESULTS);
  }, [q, applications]);

  useEffect(() => {
    setHighlight(0);
  }, [q]);

  useEffect(() => {
    if (!open) {
      setQ("");
      setHighlight(0);
    }
  }, [open]);

  // Keep highlighted item visible.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const item = list.querySelectorAll<HTMLLIElement>("li")[highlight];
    item?.scrollIntoView({ block: "nearest" });
  }, [highlight]);

  function pick(id: number) {
    close();
    navigate("/applications");
    select(id);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter" && results[highlight]) {
      e.preventDefault();
      pick(results[highlight].id);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) close();
      }}
    >
      <DialogContent className="max-w-xl gap-0 p-0" showClose={false}>
        <DialogTitle className="sr-only">Search applications</DialogTitle>
        <Input
          autoFocus
          placeholder="Search company, position, notes…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKeyDown}
          className="h-12 rounded-none border-0 border-b text-base shadow-none focus-visible:ring-0"
        />
        <div className="max-h-[400px] overflow-y-auto">
          {results.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">
              No matches.
            </p>
          ) : (
            <ul ref={listRef}>
              {results.map((a, i) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => pick(a.id)}
                    onMouseEnter={() => setHighlight(i)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 px-4 py-2 text-left",
                      i === highlight && "bg-muted",
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">
                        {a.company}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {a.position}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <CategoryBadge
                        name={a.category_name}
                        color={a.category_color}
                      />
                      <StatusBadge name={a.status_name} />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex items-center justify-between border-t bg-muted/30 px-4 py-2 text-[11px] text-muted-foreground">
          <span>↑↓ navigate · ↵ open · Esc close</span>
          <span>
            {results.length} {results.length === 1 ? "result" : "results"}
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
