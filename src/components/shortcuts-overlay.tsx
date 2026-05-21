import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAppStore } from "@/stores/useAppStore";
import type { Shortcut } from "@/lib/shortcuts";

const SYMBOL_MAP: Record<string, string> = {
  cmd: "⌘",
  meta: "⌘",
  shift: "⇧",
  alt: "⌥",
  option: "⌥",
  ctrl: "⌃",
};

function formatCombo(combo: string): string {
  return combo
    .split("+")
    .map((p) => SYMBOL_MAP[p.toLowerCase()] ?? p.toUpperCase())
    .join(" ");
}

export function ShortcutsOverlay({ shortcuts }: { shortcuts: Shortcut[] }) {
  const open = useAppStore((s) => s.shortcutsOpen);
  const close = useAppStore((s) => s.closeShortcuts);

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) close();
      }}
    >
      <DialogContent>
        <div className="space-y-1">
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>
            Esc to close.
          </DialogDescription>
        </div>
        <ul className="divide-y">
          {shortcuts.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between py-2.5"
            >
              <span className="text-sm">{s.description}</span>
              <kbd className="rounded border bg-muted px-2 py-1 font-mono text-xs">
                {formatCombo(s.combo)}
              </kbd>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
