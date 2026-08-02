import axios from "axios";
import apiClient from "@/lib/api-client";
import type { EquipmentListResponse, EquipmentDetail } from "../types";

export interface CategoryConfigAddon {
  id?: string;
  name: string;
  description: string;
  price: string;
  per_day: boolean;
}

export interface CategoryConfigPolicy {
  id?: string;
  title: string;
  description: string;
}

export interface SaveCategoryConfigPayload {
  categoryId: string;
  campaign_tax: string;
  addons: CategoryConfigAddon[];
  policies: CategoryConfigPolicy[];
}

export const saveCategoryConfig = async (payload: SaveCategoryConfigPayload) => {
  const formData = new FormData();
  formData.append("category", payload.categoryId);
  if (payload.campaign_tax) {
    formData.append("campaign_tax", payload.campaign_tax);
  }
  payload.addons.forEach((addon, i) => {
    if (addon.id) {
      formData.append(`addon[${i}][id]`, addon.id);
    }
    formData.append(`addon[${i}][name]`, addon.name);
    formData.append(`addon[${i}][description]`, addon.description);
    formData.append(`addon[${i}][price]`, addon.price);
    formData.append(`addon[${i}][per_day]`, String(addon.per_day));
  });
  payload.policies.forEach((policy, i) => {
    if (policy.id) {
      formData.append(`policy[${i}][id]`, policy.id);
    }
    formData.append(`policy[${i}][title]`, policy.title);
    formData.append(`policy[${i}][description]`, policy.description);
  });

  return apiClient.post("/rental/common-config/", formData);
};

export const createEquipment = async (body: FormData) => {
  return apiClient.post("/rental/equipment-details/", body);
};

export type EquipmentListPage = {
  results: EquipmentDetail[];
  next: string | null;
  count: number | null;
};

/** Normalize DRF pagination envelope (`{ results, next, count }` or nested `{ data: … }`). */
export function parseEquipmentListPage(response: unknown): EquipmentListPage {
  const res = response as Record<string, unknown>;
  const data = res?.data as Record<string, unknown> | undefined;
  const envelope = data && Array.isArray(data.results) ? data : res;

  const countRaw = envelope?.total_count ?? envelope?.count;
  const count = typeof countRaw === "number" ? countRaw : null;

  return {
    results: (Array.isArray(envelope?.results) ? envelope.results : []) as EquipmentDetail[],
    next:
      (envelope?.links as { next?: string } | undefined)?.next ??
      (typeof envelope?.next === "string" ? envelope.next : null),
    count,
  };
}

export const getEquipmentList = async (
  params: { page?: number; category?: string } = {},
): Promise<EquipmentListResponse> => {
  const { page = 1, category } = params;
  return apiClient.get("/rental/equipment-details/", {
    params: { page, category },
  });
};

export const deleteEquipment = async (id: string) => {
  return apiClient.delete(`/rental/equipment-details/${id}/`);
};

export const updateEquipment = async (body: FormData, id: string) => {
  try {
    return await apiClient.patch(`/rental/equipment-details/${id}/basic-details/`, body);
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return await apiClient.patch(`/rental/equipment-details/${id}/`, body);
    }
    throw err;
  }
};

export const getEquipmentDetails = async (id: string) => {
  return apiClient.get(`/rental/equipment-details/${id}/fetch/basic-details/`);
};

export const deleteIncludedItem = async (equipmentId: string, itemId: string) => {
  return apiClient.delete(`/rental/equipment-details/${equipmentId}/rental-item/${itemId}/`);
};

export const deleteKitItem = async (equipmentId: string, itemId: string) => {
  return apiClient.delete(`/rental/equipment-details/${equipmentId}/kit-item/${itemId}/`);
};

export const deleteKitGroup = async (equipmentId: string, groupId: string) => {
  return apiClient.delete(`/rental/equipment-details/${equipmentId}/kit-group/${groupId}/`);
};

export const getCategoryConfigs = async () => {
  return apiClient.get("/rental/common-config/");
};

export const deleteCategoryAddon = async (configId: string, addonId: string) => {
  return apiClient.delete(`/rental/common-config/${configId}/remove-addon/`, {
    data: { id: addonId },
  });
};

export const deleteCategoryPolicy = async (configId: string, policyId: string) => {
  return apiClient.delete(`/rental/common-config/${configId}/remove-policy/`, {
    data: { id: policyId },
  });
};

export const getEquipmentBundles = async (params: { category?: string } = {}) => {
  return apiClient.get("/rental/equipment-bundles/", { params });
};

export const createEquipmentBundle = async (body: FormData | Record<string, unknown>) => {
  return apiClient.post("/rental/equipment-bundles/", body);
};
