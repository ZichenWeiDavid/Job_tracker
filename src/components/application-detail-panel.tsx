import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/useAppStore";
import { StatusHistoryTimeline } from "@/components/status-history-timeline";
import type { ApplicationRow } from "@/lib/repositories/applications";

interface FormState {
  company: string;
  position: string;
  category_id: number;
  status_id: number;
  applied_date: string;
  job_url: string;
  notes: string;
  status_change_note: string;
}

function initialFormState(app: ApplicationRow): FormState {
  return {
    company: app.company,
    position: app.position,
    category_id: app.category_id,
    status_id: app.status_id,
    applied_date: app.applied_date,
    job_url: app.job_url ?? "",
    notes: app.notes ?? "",
    status_change_note: "",
  };
}

export function ApplicationDetailPanel() {
  const selectedId = useAppStore((s) => s.selectedId);
  const select = useAppStore((s) => s.selectApplication);
  const applications = useAppStore((s) => s.applications);
  const categories = useAppStore((s) => s.categories);
  const statuses = useAppStore((s) => s.statuses);
  const updateApplicationById = useAppStore((s) => s.updateApplicationById);
  const deleteApplicationById = useAppStore((s) => s.deleteApplicationById);

  const app = applications.find((a) => a.id === selectedId);

  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [historyToken, setHistoryToken] = useState(0);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (app) {
      setForm(initialFormState(app));
      setError(null);
      setConfirmingDelete(false);
    } else {
      setForm(null);
    }
  }, [app?.id, app?.last_updated]); // re-sync when the row changes underneath

  const open = selectedId !== null;
  const dirty =
    !!form &&
    !!app &&
    (form.company !== app.company ||
      form.position !== app.position ||
      form.category_id !== app.category_id ||
      form.status_id !== app.status_id ||
      form.applied_date !== app.applied_date ||
      form.job_url !== (app.job_url ?? "") ||
      form.notes !== (app.notes ?? ""));
  const statusChanged = !!form && !!app && form.status_id !== app.status_id;

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form || !app) return;
    setSaving(true);
    setError(null);
    try {
      await updateApplicationById(app.id, {
        company: form.company,
        position: form.position,
        category_id: form.category_id,
        status_id: form.status_id,
        applied_date: form.applied_date,
        job_url: form.job_url.trim() || null,
        notes: form.notes.trim() || null,
        status_change_note: statusChanged
          ? form.status_change_note.trim() || undefined
          : undefined,
      });
      setHistoryToken((t) => t + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => {
        if (!o) select(null);
      }}
    >
      <SheetContent>
        {app && form ? (
          <div className="flex h-full flex-col gap-4 overflow-hidden">
            <div className="space-y-1">
              <SheetTitle>
                {app.company} — {app.position}
              </SheetTitle>
              <p className="text-xs text-muted-foreground">
                Last updated {app.last_updated.replace(" ", " · ")}
              </p>
            </div>

            <form
              onSubmit={onSave}
              className="flex flex-1 flex-col gap-3 overflow-y-auto pr-1"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="d-company">Company</Label>
                  <Input
                    id="d-company"
                    value={form.company}
                    onChange={(e) =>
                      setForm({ ...form, company: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="d-position">Position</Label>
                  <Input
                    id="d-position"
                    value={form.position}
                    onChange={(e) =>
                      setForm({ ...form, position: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="d-category">Category</Label>
                  <NativeSelect
                    id="d-category"
                    value={form.category_id}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category_id: Number(e.target.value),
                      })
                    }
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="d-status">Status</Label>
                  <NativeSelect
                    id="d-status"
                    value={form.status_id}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status_id: Number(e.target.value),
                      })
                    }
                  >
                    {statuses.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              </div>
              {statusChanged && (
                <div className="space-y-1.5 rounded-md border border-dashed bg-muted/30 p-2">
                  <Label htmlFor="d-status-note">
                    Note for this status change (optional)
                  </Label>
                  <Input
                    id="d-status-note"
                    value={form.status_change_note}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status_change_note: e.target.value,
                      })
                    }
                    placeholder="e.g. recruiter reached out"
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="d-date">Applied date</Label>
                  <Input
                    id="d-date"
                    type="date"
                    value={form.applied_date}
                    onChange={(e) =>
                      setForm({ ...form, applied_date: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="d-url">URL</Label>
                  <Input
                    id="d-url"
                    type="url"
                    value={form.job_url}
                    onChange={(e) =>
                      setForm({ ...form, job_url: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="d-notes">Notes</Label>
                <Textarea
                  id="d-notes"
                  rows={4}
                  value={form.notes}
                  onChange={(e) =>
                    setForm({ ...form, notes: e.target.value })
                  }
                />
              </div>

              {error && (
                <p className="text-sm text-destructive" role="alert">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-between gap-2 border-t pt-3">
                {confirmingDelete ? (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-destructive">
                      Delete this application?
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmingDelete(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={async () => {
                        try {
                          await deleteApplicationById(app.id);
                        } catch (err) {
                          setError(
                            err instanceof Error
                              ? err.message
                              : String(err),
                          );
                          setConfirmingDelete(false);
                        }
                      }}
                    >
                      Confirm delete
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmingDelete(true)}
                    disabled={saving}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="mr-1 h-4 w-4" />
                    Delete
                  </Button>
                )}
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setForm(initialFormState(app))}
                    disabled={!dirty || saving || confirmingDelete}
                  >
                    Reset
                  </Button>
                  <Button
                    type="submit"
                    disabled={!dirty || saving || confirmingDelete}
                  >
                    {saving ? "Saving…" : "Save changes"}
                  </Button>
                </div>
              </div>

              <div className="space-y-2 border-t pt-4">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Status history
                </h3>
                <StatusHistoryTimeline
                  applicationId={app.id}
                  reloadToken={historyToken}
                />
              </div>
            </form>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
