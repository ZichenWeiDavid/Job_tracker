import { useRef, useState } from "react";
import { Download, Upload, Settings2, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { getDb } from "@/lib/db/connection";
import { exportJsonToDownloads, exportCsvToDownloads } from "@/lib/export";
import { importIntoDb, parsePayload, ImportError } from "@/lib/import";
import { useAppStore } from "@/stores/useAppStore";

type Status =
  | { kind: "idle" }
  | { kind: "busy"; label: string }
  | { kind: "ok"; message: string }
  | { kind: "err"; message: string };

export function DataMenu() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [pendingImport, setPendingImport] = useState<File | null>(null);
  const init = useAppStore((s) => s.init);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function reset() {
    setStatus({ kind: "idle" });
    setPendingImport(null);
  }

  async function onExportJson() {
    setStatus({ kind: "busy", label: "Exporting JSON…" });
    try {
      const db = await getDb();
      const path = await exportJsonToDownloads(db);
      setStatus({ kind: "ok", message: `Saved to ${path}` });
    } catch (e) {
      setStatus({
        kind: "err",
        message: e instanceof Error ? e.message : String(e),
      });
    }
  }

  async function onExportCsv() {
    setStatus({ kind: "busy", label: "Exporting CSV…" });
    try {
      const db = await getDb();
      const path = await exportCsvToDownloads(db);
      setStatus({ kind: "ok", message: `Saved to ${path}` });
    } catch (e) {
      setStatus({
        kind: "err",
        message: e instanceof Error ? e.message : String(e),
      });
    }
  }

  function triggerImport() {
    setStatus({ kind: "idle" });
    fileInputRef.current?.click();
  }

  function onFilePicked(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-picking the same file later
    if (!file) return;
    setPendingImport(file);
  }

  async function runImport() {
    if (!pendingImport) return;
    const file = pendingImport;
    setStatus({ kind: "busy", label: "Importing…" });
    setPendingImport(null);
    try {
      const text = await file.text();
      const payload = parsePayload(text);
      const db = await getDb();
      const { counts } = await importIntoDb(db, payload);
      useAppStore.setState({ loaded: false });
      await init();
      setStatus({
        kind: "ok",
        message: `Imported ${counts.applications} applications, ${counts.categories} categories, ${counts.statuses} statuses, ${counts.status_history} history rows.`,
      });
    } catch (e) {
      const msg =
        e instanceof ImportError
          ? e.message
          : e instanceof Error
            ? e.message
            : String(e);
      setStatus({ kind: "err", message: msg });
    }
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Data menu"
        onClick={() => {
          reset();
          setOpen(true);
        }}
      >
        <Settings2 className="h-4 w-4" />
      </Button>
      <Dialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) reset();
        }}
      >
        <DialogContent>
          <div className="space-y-1">
            <DialogTitle>Export &amp; import</DialogTitle>
            <DialogDescription>
              JSON is a full roundtrip-able backup. CSV is for spreadsheets.
            </DialogDescription>
          </div>

          {pendingImport ? (
            <div className="space-y-3 rounded-md border border-destructive/40 bg-destructive/5 p-3">
              <p className="text-sm">
                Importing{" "}
                <code className="rounded bg-background px-1 py-0.5">
                  {pendingImport.name}
                </code>{" "}
                will <strong>replace all current data</strong> (applications,
                categories, statuses, history). This cannot be undone.
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPendingImport(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={runImport}
                >
                  Replace data
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid gap-2">
              <Button
                variant="outline"
                onClick={onExportJson}
                disabled={status.kind === "busy"}
                className="justify-start"
              >
                <Download className="mr-2 h-4 w-4" />
                Export everything as JSON
              </Button>
              <Button
                variant="outline"
                onClick={onExportCsv}
                disabled={status.kind === "busy"}
                className="justify-start"
              >
                <Download className="mr-2 h-4 w-4" />
                Export applications as CSV
              </Button>
              <Button
                variant="outline"
                onClick={triggerImport}
                disabled={status.kind === "busy"}
                className="justify-start"
              >
                <Upload className="mr-2 h-4 w-4" />
                Import JSON (replaces all data)
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={onFilePicked}
                className="hidden"
              />
            </div>
          )}

          {status.kind === "busy" && (
            <p className="text-sm text-muted-foreground">{status.label}</p>
          )}
          {status.kind === "ok" && (
            <p className="flex items-start gap-1.5 text-sm text-green-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{status.message}</span>
            </p>
          )}
          {status.kind === "err" && (
            <p className="text-sm text-destructive" role="alert">
              {status.message}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
