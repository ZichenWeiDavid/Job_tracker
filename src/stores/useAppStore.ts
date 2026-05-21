import { create } from "zustand";
import { getDb } from "@/lib/db/connection";
import {
  createApplication,
  deleteApplication,
  listApplications,
  updateApplication,
  type ApplicationRow,
  type CreateApplicationInput,
  type ListFilters,
  type UpdateApplicationInput,
} from "@/lib/repositories/applications";
import {
  listCategories,
  createCategory as createCategoryRepo,
  renameCategory as renameCategoryRepo,
  updateCategoryColor as updateCategoryColorRepo,
  deleteCategory as deleteCategoryRepo,
  type Category,
} from "@/lib/repositories/categories";
import { listStatuses, type Status } from "@/lib/repositories/statuses";

interface AppState {
  applications: ApplicationRow[];
  categories: Category[];
  statuses: Status[];
  filters: ListFilters;
  loaded: boolean;
  loading: boolean;
  error: string | null;

  // UI state
  quickAddOpen: boolean;
  searchOpen: boolean;
  shortcutsOpen: boolean;
  selectedId: number | null;

  // Lifecycle
  init: () => Promise<void>;
  refresh: () => Promise<void>;
  refreshCategories: () => Promise<void>;
  setFilters: (next: Partial<ListFilters>) => Promise<void>;

  // UI actions
  openQuickAdd: () => void;
  closeQuickAdd: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openShortcuts: () => void;
  closeShortcuts: () => void;
  selectApplication: (id: number | null) => void;

  // Application mutations
  addApplication: (input: CreateApplicationInput) => Promise<number>;
  updateApplicationById: (
    id: number,
    input: UpdateApplicationInput,
  ) => Promise<void>;
  deleteApplicationById: (id: number) => Promise<void>;

  // Category mutations
  createCategory: (name: string, color: string) => Promise<number>;
  renameCategory: (id: number, name: string) => Promise<void>;
  updateCategoryColor: (id: number, color: string) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  applications: [],
  categories: [],
  statuses: [],
  filters: {},
  loaded: false,
  loading: false,
  error: null,
  quickAddOpen: false,
  searchOpen: false,
  shortcutsOpen: false,
  selectedId: null,

  async init() {
    if (get().loaded || get().loading) return;
    set({ loading: true, error: null });
    try {
      const db = await getDb();
      const [applications, categories, statuses] = await Promise.all([
        listApplications(db, get().filters),
        listCategories(db),
        listStatuses(db),
      ]);
      set({
        applications,
        categories,
        statuses,
        loaded: true,
        loading: false,
      });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : String(e),
        loading: false,
      });
    }
  },

  async refresh() {
    set({ loading: true, error: null });
    try {
      const db = await getDb();
      const applications = await listApplications(db, get().filters);
      set({ applications, loading: false });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : String(e),
        loading: false,
      });
    }
  },

  async refreshCategories() {
    const db = await getDb();
    const categories = await listCategories(db);
    set({ categories });
  },

  async setFilters(next) {
    set({ filters: { ...get().filters, ...next } });
    await get().refresh();
  },

  openQuickAdd() {
    set({ quickAddOpen: true });
  },
  closeQuickAdd() {
    set({ quickAddOpen: false });
  },
  openSearch() {
    set({ searchOpen: true });
  },
  closeSearch() {
    set({ searchOpen: false });
  },
  openShortcuts() {
    set({ shortcutsOpen: true });
  },
  closeShortcuts() {
    set({ shortcutsOpen: false });
  },
  selectApplication(id) {
    set({ selectedId: id });
  },

  async addApplication(input) {
    const db = await getDb();
    const id = await createApplication(db, input);
    await get().refresh();
    return id;
  },

  async updateApplicationById(id, input) {
    const db = await getDb();
    await updateApplication(db, id, input);
    await get().refresh();
  },

  async deleteApplicationById(id) {
    const db = await getDb();
    await deleteApplication(db, id);
    if (get().selectedId === id) set({ selectedId: null });
    await get().refresh();
  },

  async createCategory(name, color) {
    const db = await getDb();
    const id = await createCategoryRepo(db, name, color);
    await get().refreshCategories();
    return id;
  },

  async renameCategory(id, name) {
    const db = await getDb();
    await renameCategoryRepo(db, id, name);
    // Applications JOIN categories on read, so refresh applications too.
    await Promise.all([get().refreshCategories(), get().refresh()]);
  },

  async updateCategoryColor(id, color) {
    const db = await getDb();
    await updateCategoryColorRepo(db, id, color);
    await Promise.all([get().refreshCategories(), get().refresh()]);
  },

  async deleteCategory(id) {
    const db = await getDb();
    await deleteCategoryRepo(db, id);
    await get().refreshCategories();
  },
}));
