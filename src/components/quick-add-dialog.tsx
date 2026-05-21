import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/useAppStore";

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function QuickAddDialog() {
  const open = useAppStore((s) => s.quickAddOpen);
  const close = useAppStore((s) => s.closeQuickAdd);
  const categories = useAppStore((s) => s.categories);
  const statuses = useAppStore((s) => s.statuses);
  const addApplication = useAppStore((s) => s.addApplication);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (categories.length === 0 || statuses.length === 0) {
    return null;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const company = String(data.get("company") ?? "").trim();
    const position = String(data.get("position") ?? "").trim();
    if (!company || !position) {
      setError("Company and position are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await addApplication({
        company,
        position,
        category_id: Number(data.get("category_id")),
        status_id: Number(data.get("status_id")),
        applied_date: String(data.get("applied_date")),
        job_url: (String(data.get("job_url") ?? "").trim() || null) as string | null,
        notes: (String(data.get("notes") ?? "").trim() || null) as string | null,
      });
      form.reset();
      close();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) close();
      }}
    >
      <DialogContent>
        <div className="space-y-1">
          <DialogTitle>New application</DialogTitle>
          <DialogDescription>
            Tab between fields. Enter to save. Esc to cancel.
          </DialogDescription>
        </div>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="qa-company">Company</Label>
            <Input
              id="qa-company"
              name="company"
              autoFocus
              autoComplete="off"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qa-position">Position</Label>
            <Input
              id="qa-position"
              name="position"
              autoComplete="off"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="qa-category">Category</Label>
              <NativeSelect
                id="qa-category"
                name="category_id"
                defaultValue={categories[0]?.id}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="qa-status">Status</Label>
              <NativeSelect
                id="qa-status"
                name="status_id"
                defaultValue={statuses[0]?.id}
              >
                {statuses.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="qa-date">Applied date</Label>
              <Input
                id="qa-date"
                name="applied_date"
                type="date"
                defaultValue={todayIso()}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="qa-url">URL (optional)</Label>
              <Input id="qa-url" name="job_url" type="url" placeholder="https://" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qa-notes">Notes (optional)</Label>
            <Textarea id="qa-notes" name="notes" rows={3} />
          </div>
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
