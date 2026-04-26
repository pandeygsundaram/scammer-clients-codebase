import { create } from "zustand";
import { v4 as uuid } from "uuid";
import type {
  BudgetList,
  LineItem,
  ShootingDay,
  DayResource,
  BudgetView,
} from "@/components/budget/budgetTypes";

interface BudgetStore {
  lists: BudgetList[];
  activeListId: string | null;
  lineItems: LineItem[];
  shootingDays: ShootingDay[];
  currentView: BudgetView;

  addList: (name: string) => string;
  setActiveList: (id: string) => void;
  setView: (view: BudgetView) => void;

  addLineItem: (item: Omit<LineItem, "id">) => void;
  removeLineItem: (id: string) => void;

  addShootingDay: (day: Omit<ShootingDay, "id">) => string;
  updateShootingDay: (id: string, updates: Partial<ShootingDay>) => void;
  addResourceToDay: (dayId: string, resource: Omit<DayResource, "id">) => void;
  updateResource: (dayId: string, resourceId: string, updates: Partial<DayResource>) => void;
  removeResource: (dayId: string, resourceId: string) => void;
}

export const useBudgetStore = create<BudgetStore>((set, get) => ({
  lists: [],
  activeListId: null,
  lineItems: [],
  shootingDays: [],
  currentView: "home",

  addList(name) {
    const id = uuid();
    set((s) => ({
      lists: [
        ...s.lists,
        {
          id,
          name,
          status: "planning",
          createdAt: new Date().toLocaleString(),
          agency: "Zilul Design Agency",
          designation: "Designation",
          collaboratorCount: 15,
        },
      ],
      activeListId: s.activeListId ?? id,
    }));
    return id;
  },

  setActiveList(id) {
    set({ activeListId: id });
  },

  setView(view) {
    set({ currentView: view });
  },

  addLineItem(item) {
    set((s) => ({ lineItems: [...s.lineItems, { ...item, id: uuid() }] }));
  },

  removeLineItem(id) {
    set((s) => ({ lineItems: s.lineItems.filter((i) => i.id !== id) }));
  },

  addShootingDay(day) {
    const id = uuid();
    set((s) => ({ shootingDays: [...s.shootingDays, { ...day, id }] }));
    return id;
  },

  updateShootingDay(id, updates) {
    set((s) => ({
      shootingDays: s.shootingDays.map((d) => (d.id === id ? { ...d, ...updates } : d)),
    }));
  },

  addResourceToDay(dayId, resource) {
    set((s) => ({
      shootingDays: s.shootingDays.map((d) =>
        d.id === dayId
          ? { ...d, resources: [...d.resources, { ...resource, id: uuid() }] }
          : d
      ),
    }));
  },

  updateResource(dayId, resourceId, updates) {
    set((s) => ({
      shootingDays: s.shootingDays.map((d) =>
        d.id === dayId
          ? {
              ...d,
              resources: d.resources.map((r) =>
                r.id === resourceId ? { ...r, ...updates } : r
              ),
            }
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
  },
}));
