import { create } from "zustand";
import { v4 as uuid } from "uuid";
import type {
  BudgetList,
  LineItem,
  ShootingDay,
  DayResource,
  BudgetView,
  CastCrewMember,
  RentalListing,
  SeoListing,
} from "@/components/budget/budgetTypes";
import apiClient from "@/lib/api-client";
import { DJANGO_BUDGET_V2, DJANGO_STRIPBOARD } from "@/lib/apiRoutes";

interface BudgetStore {
  lists: BudgetList[];
  activeListId: string | null;
  lineItems: LineItem[];
  shootingDays: ShootingDay[];
  castCrew: CastCrewMember[];
  rentals: RentalListing[];
  seoItems: SeoListing[];
  currentView: BudgetView;
  loading: boolean;
  error: string | null;

  fetchLists: (movieId: string) => Promise<void>;
  addList: (name: string, movieId?: string) => Promise<string>;
  setActiveList: (id: string) => void;
  setView: (view: BudgetView) => void;

  fetchLineItems: (budgetId: string) => Promise<void>;
  fetchShootingDays: (budgetId: string) => Promise<void>;
  addShootingDay: (day: Omit<ShootingDay, "id">, budgetId?: string) => Promise<string>;
  updateShootingDay: (id: string, updates: Partial<ShootingDay>) => Promise<void>;

  fetchCastCrew: (budgetId: string) => Promise<void>;
  fetchRentals: () => Promise<void>;
  fetchSeoItems: () => Promise<void>;

  addRentalToBudget: (rentalItemId: string) => Promise<boolean>;
  addSeoToBudget: (seoServiceId: string, addons?: { add_on: string; quantity: number }[]) => Promise<boolean>;

  addResourceToDay: (dayId: string, resource: Omit<DayResource, "id">) => Promise<void>;
  updateResource: (dayId: string, resourceId: string, updates: Partial<DayResource>) => void;
  removeResource: (dayId: string, resourceId: string) => void;

  addLineItem: (item: Omit<LineItem, "id">) => void;
  removeLineItem: (id: string) => void;
}

export const useBudgetStore = create<BudgetStore>((set, get) => ({
  lists: [],
  activeListId: null,
  lineItems: [],
  shootingDays: [],
  castCrew: [],
  rentals: [],
  seoItems: [],
  currentView: "home",
  loading: false,
  error: null,

  async fetchLists(movieId) {
    set({ loading: true, error: null });
    try {
      const res: any = await apiClient.get(DJANGO_BUDGET_V2.budgetCreate(), { params: { movie: movieId } });
      const data: any[] = res?.data?.results ?? res?.results ?? (Array.isArray(res?.data) ? res.data : []);
      const lists: BudgetList[] = data.map((b: any) => ({
        id: String(b.id),
        name: b.title ?? b.name ?? "Untitled",
        status: "planning",
        createdAt: b.created_at ?? new Date().toLocaleString(),
        agency: "",
        designation: "",
        collaboratorCount: 0,
      }));
      set((s) => ({
        lists,
        activeListId: s.activeListId ?? (lists[0]?.id ?? null),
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
      await apiClient.post(DJANGO_BUDGET_V2.budgetCreate(), { title: name, movie: movieId });
      // v2 creation doesn't return ID — re-fetch the list to get it
      const listRes: any = await apiClient.get(DJANGO_BUDGET_V2.budgetCreate(), { params: { movie: movieId } });
      const data: any[] = listRes?.data?.results ?? listRes?.results ?? (Array.isArray(listRes?.data) ? listRes.data : []);
      const lists: BudgetList[] = data.map((b: any) => ({
        id: String(b.id),
        name: b.title ?? b.name ?? "Untitled",
        status: "planning",
        createdAt: b.created_at ?? new Date().toLocaleString(),
        agency: "",
        designation: "",
        collaboratorCount: 0,
      }));
      const newList = lists.find((l) => l.name === name) ?? lists[0];
      const id = newList?.id ?? uuid();
      set((s) => ({
        lists,
        activeListId: s.activeListId ?? id,
      }));
      return id;
    } catch {
      const id = uuid();
      set((s) => ({
        lists: [...s.lists, { id, name, status: "planning", createdAt: new Date().toLocaleString(), agency: "", designation: "", collaboratorCount: 0 }],
        activeListId: s.activeListId ?? id,
      }));
      return id;
    }
  },

  setActiveList(id) {
    set({ activeListId: id });
  },

  setView(view) {
    set({ currentView: view });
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
              subCategory: cat.label ?? "",
              name: item.name ?? item.role ?? "Untitled",
              agency: item.media?.name ?? "",
              role: item.role ?? item.subdepartment ?? "",
              rate: parseFloat(item.price_per_day ?? item.per_day_rate ?? "0"),
              days: item.duration ?? item.quantity ?? 1,
              subtotal: parseFloat(item.total_amount ?? item.calculated_amount ?? "0"),
              imageUrl: item.image ?? "",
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
        dayNo: d.day_number ?? d.dayNo ?? 1,
        shootDate: d.shoot_date ?? d.shootDate ?? "",
        locationName: d.location_name ?? "",
        sceneNumbers: d.scenes ?? [],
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

  async addShootingDay(day, budgetId) {
    try {
      const res: any = await apiClient.post(DJANGO_BUDGET_V2.days(), {
        movie_budget: budgetId ?? get().activeListId,
        shoot_date: day.shootDate,
        day_number: day.dayNo,
        location_name: day.locationName,
        production_note: day.productionNote,
      });
      const d = res?.data ?? res;
      const id = String(d.id);
      set((s) => ({ shootingDays: [...s.shootingDays, { ...day, id }] }));
      return id;
    } catch {
      const id = uuid();
      set((s) => ({ shootingDays: [...s.shootingDays, { ...day, id }] }));
      return id;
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

  async fetchCastCrew(budgetId) {
    try {
      const res: any = await apiClient.get(DJANGO_STRIPBOARD.castCrewListing(), { params: { budget: budgetId } });
      const data = res?.data ?? res;
      const castCrew: CastCrewMember[] = [];
      for (const typeGroup of data?.departments ?? []) {
        const memberType: "Cast" | "Crew" = typeGroup.type === "Cast" ? "Cast" : "Crew";
        for (const dept of typeGroup.departments ?? []) {
          for (const m of dept.members ?? []) {
            castCrew.push({
              id: String(m.id),
              name: m.name ?? "Unknown",
              type: memberType,
              role: m.role ?? dept.department ?? "",
              location: "",
              pincode: "",
              about: "",
              imageUrl: m.image ?? "",
            });
          }
        }
      }
      set({ castCrew });
    } catch {
      // keep existing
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

  async addRentalToBudget(rentalItemId) {
    const budgetId = get().activeListId;
    if (!budgetId) return false;
    try {
      const today = new Date().toISOString().slice(0, 10);
      const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      const cartRes: any = await apiClient.post(DJANGO_BUDGET_V2.cart(), {
        item_type: "rental",
        rental_item: rentalItemId,
        from_date: today,
        to_date: tomorrow,
        start_time: "9:00",
        end_time: "19:00",
        quantity: 1,
      });
      const cartItemId = (cartRes?.data ?? cartRes)?.cart_item_id ?? (cartRes?.data ?? cartRes)?.id;
      if (!cartItemId) return false;
      await apiClient.post(DJANGO_BUDGET_V2.marketingBudget(), { cartitem: cartItemId, budget: budgetId });
      await get().fetchLineItems(budgetId);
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
