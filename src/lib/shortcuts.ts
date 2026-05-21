import { useEffect } from "react";

export interface Shortcut {
  id: string;
  combo: string; // "Cmd+N", "Cmd+/", "Cmd+F", "Shift+?"
  description: string;
  handler: (e: KeyboardEvent) => void;
}

function comboMatches(combo: string, e: KeyboardEvent): boolean {
  const parts = combo.toLowerCase().split("+");
  const key = parts.pop()!;
  const needsCmd = parts.includes("cmd") || parts.includes("meta");
  const needsShift = parts.includes("shift");
  const needsAlt = parts.includes("alt") || parts.includes("option");
  const needsCtrl = parts.includes("ctrl");

  // On macOS, treat Cmd as meta. On other OSes, fall back to ctrl.
  const cmdPressed = e.metaKey || (needsCmd && !e.metaKey && e.ctrlKey);
  if (needsCmd && !cmdPressed) return false;
  if (!needsCmd && e.metaKey) return false;
  if (needsCtrl !== e.ctrlKey && !needsCmd) return false;
  if (needsShift !== e.shiftKey) return false;
  if (needsAlt !== e.altKey) return false;

  return e.key.toLowerCase() === key.toLowerCase();
}

export function useGlobalShortcuts(shortcuts: Shortcut[]) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      for (const s of shortcuts) {
        if (comboMatches(s.combo, e)) {
          e.preventDefault();
          s.handler(e);
          return;
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [shortcuts]);
}
