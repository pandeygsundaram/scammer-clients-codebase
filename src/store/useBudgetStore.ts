import { create } from "zustand";
import { v4 as uuid } from "uuid";
import type {
  BudgetList,
  LineItem,
  ShootingDay,
  DayResource,
  BudgetView,
  RentalListing,
  SeoListing,
  CallSheet,
  BreakdownScene,
  LocationInput,
  DayItem,
} from "@/components/budget/budgetTypes";
import apiClient from "@/lib/api-client";
import { DJANGO_BUDGET_V2, DJANGO_STRIPBOARD, DJANGO_BREAKDOWN } from "@/lib/apiRoutes";

/**
 * Coerce whatever the backend returns for status (e.g. "in_progress",
 * "IN-PROGRESS", "completed") into the discriminated-union value the UI
 * uses. Unknown / missing → "planning" so the card has something to render.
 */
function normaliseStatus(raw: unknown): BudgetList["status"] {
  if (typeof raw !== "string") return "planning";
  const v = raw.toLowerCase().replace(/_/g, "-");
  if (v === "in-progress" || v === "completed" || v === "planning") return v;
  if (v === "finished" || v === "done") return "completed";
  return "planning";
}

/**
 * Optional rental cart-item overrides for `addRentalToBudget`. Any subset of
 * the producer cart's rental fields; the backend sets each only if present.
 */
export interface RentalCartConfig {
  rental_item?: string;
  service_rate?: string;
  service_rate_type?: string[];
  variant_type?: string;
  service_variant?: string;
  deliverable?: string[];
  additional_service?: string[];
  add_ons?: string[];
  equipment_pricing?: string;
  from_date?: string;
  to_date?: string;
  start_time?: string;
  end_time?: string;
  quantity?: number;
  callsheet?: string[];
}

interface BudgetStore {
  lists: BudgetList[];
  activeListId: string | null;
  // The last `movieId` passed to `fetchLists`. Stored so add-to-budget
  // actions can auto-refresh the lists (and the backend-computed totals
  // on each card) without each caller needing to thread movieId through.
  lastFetchedMovieId: string | null;
  lineItems: LineItem[];
  shootingDays: ShootingDay[];
  dayItems: Record<string, DayItem[]>;
  callSheets: CallSheet[];
  breakdownScenes: BreakdownScene[];
  rentals: RentalListing[];
  seoItems: SeoListing[];
  currentView: BudgetView;
  compareSource: "line-items" | "day-wise";
  loading: boolean;
  error: string | null;

  fetchLists: (movieId: string) => Promise<void>;
  addList: (name: string, movieId?: string) => Promise<string>;
  updateList: (id: string, title: string) => Promise<boolean>;
  deleteList: (id: string) => Promise<boolean>;
  setActiveList: (id: string) => void;
  setView: (view: BudgetView, compareSource?: "line-items" | "day-wise") => void;

  fetchCallSheets: () => Promise<void>;
  fetchBreakdownScenes: (movieId: string) => Promise<void>;

  fetchLineItems: (budgetId: string) => Promise<void>;
  fetchShootingDays: (budgetId: string) => Promise<void>;
  fetchDayItems: (dayId: string) => Promise<void>;
  addItemsToDay: (dayId: string, items: { category: string; object_id: string }[]) => Promise<boolean>;
  addCustomItemToDay: (dayId: string, item: { item_name: string; type: string; qunatity: number; rate: string; unit: string; note: string }) => Promise<boolean>;
  removeDayItem: (dayId: string, itemId: string) => Promise<void>;
  removeDayLocation: (dayId: string, locationId: string) => Promise<void>;
  addShootingDay: (
    payload: {
      movie_budget: string;
      day_number: number;
      shoot_date: string;
      call_sheets: string[];
      locations: LocationInput[];
      scene: string[];
    }
  ) => Promise<string>;
  updateShootingDay: (id: string, updates: Partial<ShootingDay>) => Promise<void>;

  fetchRentals: () => Promise<void>;
  fetchSeoItems: () => Promise<void>;

  addRentalToBudget: (
    rentalItemId: string,
    config?: RentalCartConfig,
    listId?: string,
  ) => Promise<boolean>;
  addSeoToBudget: (seoServiceId: string, addons?: { add_on: string; quantity: number }[]) => Promise<boolean>;
  addCastCrewToBudget: (
    userId: string,
    billingRateId: string,
    listId?: string,
    opts?: { duration?: number; quantity?: number },
  ) => Promise<boolean>;

  addResourceToDay: (dayId: string, resource: Omit<DayResource, "id">) => Promise<void>;
  updateResource: (dayId: string, resourceId: string, updates: Partial<DayResource>) => void;
  removeResource: (dayId: string, resourceId: string) => void;

  addLineItem: (item: Omit<LineItem, "id">) => void;
  removeLineItem: (id: string) => void;
}

export const useBudgetStore = create<BudgetStore>((set, get) => ({
  lists: [],
  activeListId: null,
  lastFetchedMovieId: null,
  lineItems: [],
  shootingDays: [],
  dayItems: {},
  callSheets: [],
  breakdownScenes: [],
  rentals: [],
  seoItems: [],
  currentView: "home",
  compareSource: "line-items",
  loading: false,
  error: null,

  async fetchLists(movieId) {
    set({ loading: true, error: null });
    try {
      const res: any = await apiClient.get(DJANGO_BUDGET_V2.budgetCreate(), { params: { movie: movieId } });
      const data: any[] = res?.data?.results ?? res?.results ?? [];
      const lists: BudgetList[] = data.map((b: any) => ({
        id: String(b.id),
        name: b.title ?? b.name ?? "Untitled",
        // Backend split: `stage` carries the planning/finished workflow
        // (UI's `status`), while `status` carries the lock state — see
        // `locked` below. Fall back to legacy `status` for older payloads.
        status: normaliseStatus(b.stage ?? b.status),
        createdAt: b.created_at ?? new Date().toLocaleString(),
        updatedAt: b.updated_at ?? b.last_modified,
        agency: b.agency ?? "",
        designation: b.designation ?? "",
        collaboratorCount: b.collaborator_count ?? 0,
        imageUrl: b.image ?? b.thumbnail ?? "",
        totalBudget: b.total_budget ?? b.budget_amount ?? "",
        memberPhotos: Array.isArray(b.members) ? b.members.map((m: any) => m.image ?? m.avatar ?? "").filter(Boolean) : [],
        // Lock state comes from the backend's `status` field ("Lock" /
        // "Unlock"). Boolean `locked` is honored first if present, so a
        // future contract change can ship without breaking the UI.
        locked:
          typeof b.locked === "boolean"
            ? b.locked
            : typeof b.status === "string"
              ? b.status.toLowerCase() === "lock"
              : undefined,
        itemsCount:
          typeof b.total_items === "number"
            ? b.total_items
            : typeof b.items_count === "number"
              ? b.items_count
              : typeof b.line_items_count === "number"
                ? b.line_items_count
                : undefined,
        shootingDaysCount:
          typeof b.total_days === "number"
            ? b.total_days
            : typeof b.shooting_days_count === "number"
              ? b.shooting_days_count
              : typeof b.days_count === "number"
                ? b.days_count
                : undefined,
        castCrewAmount: b.crew_budget ?? b.cast_crew_amount ?? b.cast_crew_total,
        rentalAmount: b.rental_budget ?? b.rental_amount ?? b.rental_total,
        marketingAmount:
          b.marketing_budget ?? b.marketing_amount ?? b.marketing_total,
      }));
      set((s) => ({
        lists,
        activeListId: s.activeListId ?? (lists[0]?.id ?? null),
        lastFetchedMovieId: movieId,
        loading: false,
      }));
    } catch (e: any) {
      set({ loading: false, error: e?.message ?? "Failed to fetch budgets" });
    }
  },

  async addList(name, movieId) {
    if (!movieId) {
      const id = uuid();
      set((s) => ({
        lists: [...s.lists, { id, name, status: "planning", createdAt: new Date().toLocaleString(), agency: "", designation: "", collaboratorCount: 0 }],
        activeListId: s.activeListId ?? id,
      }));
      return id;
    }
    try {
      const createRes: any = await apiClient.post(DJANGO_BUDGET_V2.budgetCreate(), { title: name, movie: movieId });
      const created = createRes?.data ?? createRes;
      const id = String(created?.id ?? "");
      const newEntry: BudgetList = {
        id: id || uuid(),
        name: created?.title ?? created?.name ?? name,
        status: "planning",
        createdAt: created?.created_at ?? new Date().toLocaleString(),
        agency: "",
        designation: "",
        collaboratorCount: 0,
      };
      set((s) => ({
        lists: [...s.lists, newEntry],
        activeListId: s.activeListId ?? newEntry.id,
      }));
      return newEntry.id;
    } catch {
      const id = uuid();
      set((s) => ({
        lists: [...s.lists, { id, name, status: "planning", createdAt: new Date().toLocaleString(), agency: "", designation: "", collaboratorCount: 0 }],
        activeListId: s.activeListId ?? id,
      }));
      return id;
    }
  },

  async updateList(id, title) {
    const trimmed = title.trim();
    if (!trimmed) return false;
    // Optimistic rename so the sidebar/cards reflect the change instantly.
    const prev = get().lists;
    set((s) => ({
      lists: s.lists.map((l) => (l.id === id ? { ...l, name: trimmed } : l)),
    }));
    try {
      await apiClient.patch(DJANGO_BUDGET_V2.budgetUpdate(id), { title: trimmed });
      return true;
    } catch {
      // Roll back if the server rejected the rename.
      set({ lists: prev });
      return false;
    }
  },

  async deleteList(id) {
    // Snapshot so we can restore on failure. If the deleted list was the
    // active one, pick the next available list as the new active (or null
    // when the user has no lists left).
    const prev = get().lists;
    const prevActive = get().activeListId;
    const nextActive =
      prevActive === id
        ? prev.find((l) => l.id !== id)?.id ?? null
        : prevActive;
    set({
      lists: prev.filter((l) => l.id !== id),
      activeListId: nextActive,
    });
    try {
      await apiClient.delete(DJANGO_BUDGET_V2.budgetDelete(id));
      return true;
    } catch {
      set({ lists: prev, activeListId: prevActive });
      return false;
    }
  },

  setActiveList(id) {
    set({ activeListId: id });
  },

  setView(view, src) {
    set({ currentView: view, ...(src ? { compareSource: src } : {}) });
  },

  async fetchCallSheets() {
    try {
      const res: any = await apiClient.get(DJANGO_BUDGET_V2.callSheets());
      const data: any[] = res?.data?.data ?? res?.data ?? res?.results ?? (Array.isArray(res) ? res : []);
      const callSheets: CallSheet[] = data.map((c: any) => ({
        id: String(c.id),
        name: c.name ?? "",
        code: c.code ?? "",
        from_time: c.from_time ?? "",
        to_time: c.to_time ?? "",
      }));
      set({ callSheets });
    } catch {
      // keep existing
    }
  },

  async fetchBreakdownScenes(movieId) {
    try {
      const spRes: any = await apiClient.get(DJANGO_BREAKDOWN.screenplayWithBreakdown(movieId));
      const screenplayId: string = (spRes?.data ?? spRes)?.screenplayId ?? (spRes?.data ?? spRes)?.screenplay_id ?? "";
      if (!screenplayId) return;
      const res: any = await apiClient.get(DJANGO_BREAKDOWN.byScreenplay(screenplayId));
      const data: any[] = res?.data?.results ?? res?.results ?? (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
      const breakdownScenes: BreakdownScene[] = data.map((s: any) => ({
        id: String(s.id),
        scene_number: s.scene_number ?? 0,
        scene_label: s.scene_label ?? s.heading ?? "",
        description: s.description ?? "",
        int_ext: s.int_ext ?? "INT",
        day_night: s.day_night ?? "DAY",
        pages: s.pages ?? "",
      }));
      set({ breakdownScenes });
    } catch {
      // keep existing
    }
  },

  async fetchLineItems(budgetId) {
    try {
      const res: any = await apiClient.get(DJANGO_BUDGET_V2.budgetItems(budgetId));
      const data = res?.data ?? res;
      const lineItems: LineItem[] = [];

      const mapCategory = (section: any, dept: LineItem["department"]) => {
        for (const cat of section?.categories ?? []) {
          for (const item of cat?.items ?? []) {
            lineItems.push({
              id: String(item.id),
              listId: budgetId,
              department: dept,
              categoryCode: cat.type ?? "",
              subCategory: cat.label ?? "",
              name: item.name ?? item.role ?? "Untitled",
              agency: item.media?.name ?? "",
              role: item.role ?? item.subdepartment ?? "",
              rate: parseFloat(item.price_per_day ?? item.per_day_rate ?? "0"),
              days: item.duration ?? item.quantity ?? 1,
              subtotal: parseFloat(item.total_amount ?? item.calculated_amount ?? "0"),
              imageUrl: item.media?.image ?? item.image ?? "",
            });
          }
        }
      };

      mapCategory(data.marketing, "marketing");
      mapCategory(data.rental, "rental");
      mapCategory(data.cast_crew, "cast-crew");

      set({ lineItems });
    } catch {
      // keep existing
    }
  },

  async fetchShootingDays(budgetId) {
    set({ loading: true });
    try {
      const res: any = await apiClient.get(DJANGO_BUDGET_V2.days(), { params: { budget: budgetId } });
      const data: any[] = res?.data?.results ?? res?.results ?? (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
      const shootingDays: ShootingDay[] = data.map((d: any) => ({
        id: String(d.id),
        listId: budgetId,
        dayNo: d.day_number ?? 1,
        shootDate: d.shoot_date ?? "",
        locationName: (d.locations?.[0]?.location_name) ?? d.location_name ?? "",
        locations: d.locations ?? [],
        sceneIds: (d.scene ?? []).map(String),
        callSheetIds: (d.call_sheets ?? []).map(String),
        callSheetAdded: !!d.call_sheets?.length,
        productionNote: d.production_note ?? "",
        totalCost: parseFloat(d.total_cost ?? "0"),
        resources: (d.resources ?? []).map((r: any) => ({
          id: String(r.id),
          shootingRequirement: r.shooting_requirement ?? "",
          role: r.role ?? "",
          qty: r.qty ?? 1,
          rate: parseFloat(r.rate ?? "0"),
          unit: r.unit ?? "day",
          totalAmt: parseFloat(r.total_amt ?? "0"),
          note: r.note ?? "",
        })),
        isUnitMove: !!d.is_unit_move,
      }));
      set({ shootingDays, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  async addShootingDay(payload) {
    try {
      const res: any = await apiClient.post(DJANGO_BUDGET_V2.days(), payload);
      const d = res?.data?.data ?? res?.data ?? res;
      const id = String(d.id);
      const newDay: ShootingDay = {
        id,
        listId: payload.movie_budget,
        dayNo: payload.day_number,
        shootDate: payload.shoot_date,
        locationName: payload.locations[0]?.location_name ?? "",
        locations: payload.locations,
        sceneIds: payload.scene,
        callSheetIds: payload.call_sheets,
        callSheetAdded: payload.call_sheets.length > 0,
        productionNote: "",
        totalCost: 0,
        resources: [],
      };
      set((s) => ({ shootingDays: [...s.shootingDays, newDay] }));
      return id;
    } catch {
      const id = uuid();
      set((s) => ({
        shootingDays: [
          ...s.shootingDays,
          {
            id,
            listId: payload.movie_budget,
            dayNo: payload.day_number,
            shootDate: payload.shoot_date,
            locationName: payload.locations[0]?.location_name ?? "",
            locations: payload.locations,
            sceneIds: payload.scene,
            callSheetIds: payload.call_sheets,
            callSheetAdded: payload.call_sheets.length > 0,
            productionNote: "",
            totalCost: 0,
            resources: [],
          },
        ],
      }));
      return id;
    }
  },

  async fetchDayItems(dayId) {
    try {
      const res: any = await apiClient.get(DJANGO_BUDGET_V2.dayGetItems(dayId));
      const data = res?.data?.data ?? res?.data ?? res;
      const items: DayItem[] = [];
      for (const [category, entries] of Object.entries(data)) {
        if (!Array.isArray(entries)) continue;
        for (const entry of entries as any[]) {
          items.push({
            id: String(entry.id),
            category,
            item_details: {
              id: String(entry.item_details?.id ?? entry.id),
              name: entry.item_details?.name ?? entry.name ?? "",
              image: entry.item_details?.image ?? null,
              role: entry.item_details?.role ?? "",
              price_per_day: entry.item_details?.price_per_day ?? null,
              total_amount: entry.item_details?.total_amount ?? "0.00",
            },
          });
        }
      }
      set((s) => ({ dayItems: { ...s.dayItems, [dayId]: items } }));
    } catch {
      // keep existing
    }
  },

  async addItemsToDay(dayId, items) {
    try {
      await apiClient.post(DJANGO_BUDGET_V2.dayAddItems(dayId), { items });
      await get().fetchDayItems(dayId);
      return true;
    } catch {
      return false;
    }
  },

  async addCustomItemToDay(dayId, item) {
    try {
      await apiClient.post(DJANGO_BUDGET_V2.dayAddCustom(dayId), item);
      await get().fetchDayItems(dayId);
      return true;
    } catch {
      return false;
    }
  },

  async removeDayItem(dayId, itemId) {
    set((s) => ({
      dayItems: {
        ...s.dayItems,
        [dayId]: (s.dayItems[dayId] ?? []).filter((i) => i.id !== itemId),
      },
    }));
    try {
      await apiClient.delete(DJANGO_BUDGET_V2.dayRemoveItem(dayId, itemId));
    } catch {
      // optimistic delete stays
    }
  },

  async removeDayLocation(dayId, locationId) {
    try {
      await apiClient.delete(DJANGO_BUDGET_V2.dayRemoveLocation(dayId, locationId));
      await get().fetchShootingDays(get().activeListId ?? "");
    } catch {
      // best-effort
    }
  },

  async updateShootingDay(id, updates) {
    set((s) => ({
      shootingDays: s.shootingDays.map((d) => (d.id === id ? { ...d, ...updates } : d)),
    }));
    try {
      await apiClient.patch(DJANGO_BUDGET_V2.day(id), {
        ...(updates.locationName !== undefined && { location_name: updates.locationName }),
        ...(updates.productionNote !== undefined && { production_note: updates.productionNote }),
        ...(updates.shootDate !== undefined && { shoot_date: updates.shootDate }),
      });
    } catch {
      // optimistic update already applied
    }
  },

  async fetchRentals() {
    try {
      const res: any = await apiClient.get(DJANGO_BUDGET_V2.rentalListing());
      const data: any[] = res?.data?.results ?? res?.results ?? [];
      const rentals: RentalListing[] = data.map((r: any) => ({
        id: String(r.id),
        name: r.name ?? "",
        category: r.category ?? "",
        description: r.description ?? "",
        imageUrl: r.images?.[0]?.image ?? "",
        minRate: r.min_rate ?? null,
        city: r.agency_details?.city ?? r.city?.name ?? "",
      }));
      set({ rentals });
    } catch {
      // keep existing
    }
  },

  async fetchSeoItems() {
    try {
      const res: any = await apiClient.get(DJANGO_BUDGET_V2.seoListing());
      const data: any[] = res?.data?.results ?? res?.results ?? [];
      const seoItems: SeoListing[] = data.map((s: any) => ({
        id: String(s.id),
        name: s.media?.name ?? s.category?.platform ?? "Untitled",
        platform: s.category?.platform ?? "",
        basePackageName: s.base_package_name ?? s.service?.base_package_name ?? "",
        basePackagePrice: parseFloat(s.base_package_price ?? s.service?.base_package_price ?? "0"),
        imageUrl: s.media?.image ?? "",
        mediaName: s.media?.name ?? "",
      }));
      set({ seoItems });
    } catch {
      // keep existing
    }
  },

  async addRentalToBudget(rentalItemId, config, listId) {
    // Caller can target a specific budget list; otherwise fall back to the
    // currently-active list (prior behaviour, kept for back-compat callers
    // that pass only `rentalItemId`).
    const budgetId = listId ?? get().activeListId;
    if (!budgetId) return false;
    try {
      const today = new Date().toISOString().slice(0, 10);
      const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      // Defaults keep the one-arg callers working; `config` (built from the
      // producer's current selection) overrides dates/times/quantity and adds
      // the resolvable pricing PKs (service_rate, service_rate_type, etc.).
      const cartRes: any = await apiClient.post(DJANGO_BUDGET_V2.cart(), {
        item_type: "rental",
        rental_item: rentalItemId,
        from_date: today,
        to_date: tomorrow,
        start_time: "9:00",
        end_time: "19:00",
        quantity: 1,
        ...(config ?? {}),
      });
      const cartItemId = (cartRes?.data ?? cartRes)?.cart_item_id ?? (cartRes?.data ?? cartRes)?.id;
      if (!cartItemId) return false;
      await apiClient.post(DJANGO_BUDGET_V2.marketingBudget(), { cartitem: cartItemId, budget: budgetId });
      await get().fetchLineItems(budgetId);
      // Refresh the lists so the dashboard cards show the new totals
      // (rental_budget, total_budget, total_items) for this budget.
      const movieId = get().lastFetchedMovieId;
      if (movieId) await get().fetchLists(movieId);
      return true;
    } catch {
      return false;
    }
  },

  async addSeoToBudget(seoServiceId, addons = []) {
    const budgetId = get().activeListId;
    if (!budgetId) return false;
    try {
      const cartRes: any = await apiClient.post(DJANGO_BUDGET_V2.cart(), {
        item_type: "seo",
        seo_service: seoServiceId,
        seo_addons: addons,
      });
      const cartItemId = (cartRes?.data ?? cartRes)?.cart_item_id ?? (cartRes?.data ?? cartRes)?.id;
      if (!cartItemId) return false;
      await apiClient.post(DJANGO_BUDGET_V2.marketingBudget(), { cartitem: cartItemId, budget: budgetId });
      await get().fetchLineItems(budgetId);
      const movieId = get().lastFetchedMovieId;
      if (movieId) await get().fetchLists(movieId);
      return true;
    } catch {
      return false;
    }
  },

  async addCastCrewToBudget(userId, billingRateId, listId, opts) {
    // Caller can target a specific budget list; otherwise we fall back to
    // whichever list is currently active in the store (the prior behaviour).
    const budgetId = listId ?? get().activeListId;
    if (!budgetId) return false;
    try {
      await apiClient.post(DJANGO_BUDGET_V2.marketingBudget(), {
        cast_crew: {
          user: userId,
          billing_rate: billingRateId,
          is_custom: false,
          quantity: opts?.quantity ?? 1,
          duration: opts?.duration ?? 1,
        },
        budget: budgetId,
      });
      // Refresh the lists so the dashboard cards reflect the new
      // backend-computed totals (crew_budget, total_budget, total_items).
      // Without this the user sees the old amounts until a hard reload.
      const movieId = get().lastFetchedMovieId;
      if (movieId) await get().fetchLists(movieId);
      return true;
    } catch {
      return false;
    }
  },

  addLineItem(item) {
    set((s) => ({ lineItems: [...s.lineItems, { ...item, id: uuid() }] }));
  },

  removeLineItem(id) {
    set((s) => ({ lineItems: s.lineItems.filter((i) => i.id !== id) }));
  },

  async addResourceToDay(dayId, resource) {
    const tempId = uuid();
    set((s) => ({
      shootingDays: s.shootingDays.map((d) =>
        d.id === dayId
          ? { ...d, resources: [...d.resources, { ...resource, id: tempId }] }
          : d
      ),
    }));
    try {
      const res: any = await apiClient.post(DJANGO_BUDGET_V2.dayAddCustom(dayId), {
        shooting_requirement: resource.shootingRequirement,
        role: resource.role,
        qty: resource.qty,
        rate: resource.rate,
        unit: resource.unit,
        total_amt: resource.totalAmt,
        note: resource.note,
      });
      const apiId = String((res?.data ?? res)?.id ?? "");
      if (apiId && apiId !== tempId) {
        set((s) => ({
          shootingDays: s.shootingDays.map((d) =>
            d.id === dayId
              ? { ...d, resources: d.resources.map((r) => r.id === tempId ? { ...r, id: apiId } : r) }
              : d
          ),
        }));
      }
    } catch {
      // optimistic update stays
    }
  },

  updateResource(dayId, resourceId, updates) {
    set((s) => ({
      shootingDays: s.shootingDays.map((d) =>
        d.id === dayId
          ? { ...d, resources: d.resources.map((r) => (r.id === resourceId ? { ...r, ...updates } : r)) }
          : d
      ),
    }));
  },

  removeResource(dayId, resourceId) {
    set((s) => ({
      shootingDays: s.shootingDays.map((d) =>
        d.id === dayId
          ? { ...d, resources: d.resources.filter((r) => r.id !== resourceId) }
          : d
      ),
    }));
    apiClient.delete(DJANGO_BUDGET_V2.dayRemoveItem(dayId, resourceId)).catch(() => {});
  },
}));
