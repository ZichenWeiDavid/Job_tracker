import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CategoryBadge } from "@/components/category-badge";
import { CATEGORY_COLORS, ColorPicker } from "@/components/color-picker";
import type { Category } from "@/lib/repositories/categories";

export function CategoriesPage() {
  const categories = useAppStore((s) => s.categories);
  const applications = useAppStore((s) => s.applications);
  const createCategory = useAppStore((s) => s.createCategory);

  const usageById = useMemo(() => {
    const map = new Map<number, number>();
    for (const a of applications) {
      map.set(a.category_id, (map.get(a.category_id) ?? 0) + 1);
    }
    return map;
  }, [applications]);

  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState<string>(CATEGORY_COLORS[0]);
  const [createError, setCreateError] = useState<string | null>(null);

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) {
      setCreateError("Name is required");
      return;
    }
    try {
      await createCategory(name, newColor);
      setNewName("");
      setNewColor(CATEGORY_COLORS[0]);
      setCreating(false);
      setCreateError(null);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl font-semibold">Categories</h1>
          <span className="text-sm text-muted-foreground">
            {categories.length}{" "}
            {categories.length === 1 ? "category" : "categories"}
          </span>
        </div>
        {!creating && (
          <Button size="sm" onClick={() => setCreating(true)}>
            <Plus className="mr-1 h-4 w-4" />
            New category
          </Button>
        )}
      </div>

      {creating && (
        <form
          onSubmit={onCreate}
          className="space-y-3 rounded-lg border bg-muted/30 p-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="new-cat-name">Name</Label>
            <Input
              id="new-cat-name"
              autoFocus
              autoComplete="off"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Data Scientist"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Color</Label>
            <ColorPicker value={newColor} onChange={setNewColor} />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">Preview:</span>
            <CategoryBadge name={newName || "Category name"} color={newColor} />
          </div>
          {createError && (
            <p className="text-sm text-destructive" role="alert">
              {createError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setCreating(false);
                setCreateError(null);
                setNewName("");
              }}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Create
            </Button>
          </div>
        </form>
      )}

      <div className="rounded-lg border divide-y">
        {categories.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No categories. Create one to start tagging applications.
          </p>
        )}
        {categories.map((c) => (
          <CategoryRow
            key={c.id}
            category={c}
            usageCount={usageById.get(c.id) ?? 0}
          />
        ))}
      </div>
    </div>
  );
}

function CategoryRow({
  category,
  usageCount,
}: {
  category: Category;
  usageCount: number;
}) {
  const renameCategory = useAppStore((s) => s.renameCategory);
  const updateCategoryColor = useAppStore((s) => s.updateCategoryColor);
  const deleteCategory = useAppStore((s) => s.deleteCategory);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(category.name);
  const [color, setColor] = useState(category.color);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Name is required");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const ops: Promise<unknown>[] = [];
      if (trimmed !== category.name) {
        ops.push(renameCategory(category.id, trimmed));
      }
      if (color.toLowerCase() !== category.color.toLowerCase()) {
        ops.push(updateCategoryColor(category.id, color));
      }
      await Promise.all(ops);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  function requestDelete() {
    setError(null);
    if (usageCount > 0) {
      setError(
        `Used by ${usageCount} application${usageCount === 1 ? "" : "s"} — reassign them first.`,
      );
      return;
    }
    setConfirmingDelete(true);
  }

  async function confirmDelete() {
    try {
      await deleteCategory(category.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setConfirmingDelete(false);
    }
  }

  if (editing) {
    return (
      <form onSubmit={onSave} className="space-y-3 bg-muted/20 p-4">
        <div className="space-y-1.5">
          <Label htmlFor={`name-${category.id}`}>Name</Label>
          <Input
            id={`name-${category.id}`}
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Color</Label>
          <ColorPicker value={color} onChange={setColor} />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">Preview:</span>
          <CategoryBadge name={name || "Category"} color={color} />
        </div>
        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setEditing(false);
              setError(null);
              setName(category.name);
              setColor(category.color);
            }}
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-3">
        <CategoryBadge name={category.name} color={category.color} />
        <span className="text-xs text-muted-foreground">
          {usageCount === 0
            ? "unused"
            : `${usageCount} application${usageCount === 1 ? "" : "s"}`}
        </span>
      </div>
      <div className="flex items-center gap-1">
        {error && (
          <span className="mr-2 max-w-[260px] truncate text-xs text-destructive">
            {error}
            <button
              type="button"
              onClick={() => setError(null)}
              aria-label="Dismiss error"
              className="ml-1 align-middle"
            >
              <X className="inline h-3 w-3" />
            </button>
          </span>
        )}
        {confirmingDelete ? (
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-destructive">Delete?</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmingDelete(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={confirmDelete}>
              Confirm
            </Button>
          </div>
        ) : (
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setEditing(true);
                setError(null);
              }}
              aria-label={`Edit ${category.name}`}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={requestDelete}
              aria-label={`Delete ${category.name}`}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
