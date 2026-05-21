import type { SqlDatabase } from "@/lib/db/types";

export interface Category {
  id: number;
  name: string;
  color: string;
  created_at: string;
}

export async function listCategories(db: SqlDatabase): Promise<Category[]> {
  return db.select<Category>(
    "SELECT id, name, color, created_at FROM categories ORDER BY name COLLATE NOCASE",
  );
}

export async function createCategory(
  db: SqlDatabase,
  name: string,
  color: string,
): Promise<number> {
  const result = await db.execute(
    "INSERT INTO categories (name, color) VALUES (?, ?)",
    [name, color],
  );
  if (result.lastInsertId === undefined) {
    throw new Error("createCategory: INSERT did not return an id");
  }
  return result.lastInsertId;
}

export async function renameCategory(
  db: SqlDatabase,
  id: number,
  name: string,
): Promise<void> {
  await db.execute("UPDATE categories SET name = ? WHERE id = ?", [name, id]);
}

export async function updateCategoryColor(
  db: SqlDatabase,
  id: number,
  color: string,
): Promise<void> {
  await db.execute("UPDATE categories SET color = ? WHERE id = ?", [color, id]);
}

export async function deleteCategory(db: SqlDatabase, id: number): Promise<void> {
  // FK ON DELETE RESTRICT — throws if the category is referenced by any application.
  await db.execute("DELETE FROM categories WHERE id = ?", [id]);
}
