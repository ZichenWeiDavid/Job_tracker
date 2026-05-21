import { useMemo } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { NavBar } from "@/components/nav-bar";
import { ApplicationsPage } from "@/pages/applications-page";
import { DashboardPage } from "@/pages/dashboard-page";
import { CategoriesPage } from "@/pages/categories-page";
import { QuickAddDialog } from "@/components/quick-add-dialog";
import { ApplicationDetailPanel } from "@/components/application-detail-panel";
import { CommandSearch } from "@/components/command-search";
import { ShortcutsOverlay } from "@/components/shortcuts-overlay";
import { useGlobalShortcuts, type Shortcut } from "@/lib/shortcuts";
import { useAppStore } from "@/stores/useAppStore";

export default function App() {
  const openQuickAdd = useAppStore((s) => s.openQuickAdd);
  const openSearch = useAppStore((s) => s.openSearch);
  const openShortcuts = useAppStore((s) => s.openShortcuts);

  const shortcuts = useMemo<Shortcut[]>(
    () => [
      {
        id: "quick-add",
        combo: "Cmd+N",
        description: "New application",
        handler: openQuickAdd,
      },
      {
        id: "search",
        combo: "Cmd+F",
        description: "Search applications",
        handler: openSearch,
      },
      {
        id: "cheatsheet",
        combo: "Cmd+/",
        description: "Show keyboard shortcuts",
        handler: openShortcuts,
      },
    ],
    [openQuickAdd, openSearch, openShortcuts],
  );
  useGlobalShortcuts(shortcuts);

  return (
    <div className="flex h-full flex-col">
      <NavBar />
      <main className="flex-1 overflow-auto p-6">
        <Routes>
          <Route path="/" element={<Navigate to="/applications" replace />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
        </Routes>
      </main>
      <QuickAddDialog />
      <ApplicationDetailPanel />
      <CommandSearch />
      <ShortcutsOverlay shortcuts={shortcuts} />
    </div>
  );
}
