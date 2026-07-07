import axios from "axios";
import { getAuthToken } from "@/lib/api/auth-utils";
import type { EquipmentListResponse } from "../types";

export interface CategoryConfigAddon {
  name: string;
  description: string;
  price: string;
  per_day: boolean;
}

export interface CategoryConfigPolicy {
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
  const token = await getAuthToken();

  const formData = new FormData();
  formData.append("category", payload.categoryId);
  if (payload.campaign_tax) {
    formData.append("campaign_tax", payload.campaign_tax);
  }
  payload.addons.forEach((addon, i) => {
    formData.append(`addon[${i}][name]`, addon.name);
    formData.append(`addon[${i}][description]`, addon.description);
    formData.append(`addon[${i}][price]`, addon.price);
    formData.append(`addon[${i}][per_day]`, String(addon.per_day));
  });
  payload.policies.forEach((policy, i) => {
    formData.append(`policy[${i}][title]`, policy.title);
    formData.append(`policy[${i}][description]`, policy.description);
  });

  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/common-config/`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const createEquipment = async (body: FormData) => {
  const token = await getAuthToken();

  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/equipment-details/`,
    body,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const getEquipmentList = async (
  params: { page?: number } = {},
): Promise<EquipmentListResponse> => {
  const { page = 1 } = params;
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/equipment-details/`,
    {
      params: { page },
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );
  return res.data;
};

export const deleteEquipment = async (id: string) => {
  const token = await getAuthToken();

  const res = await axios.delete(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/equipment-details/${id}/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const updateEquipment = async (body: FormData, id: string) => {
  const token = await getAuthToken();

  try {
    const res = await axios.patch(
      `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/equipment-details/${id}/basic-details/`,
      body,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    return res.data;
  } catch (err) {
    const res = await axios.patch(
      `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/equipment-details/${id}/`,
      body,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    return res.data;
  }
};

export const getEquipmentDetails = async (id: string) => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/equipment-details/${id}/fetch/basic-details/`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const deleteIncludedItem = async (equipmentId: string, itemId: string) => {
  const token = await getAuthToken();

  const res = await axios.delete(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/equipment-details/${equipmentId}/rental-item/${itemId}/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const deleteKitItem = async (equipmentId: string, itemId: string) => {
  const token = await getAuthToken();

  const res = await axios.delete(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/equipment-details/${equipmentId}/kit-item/${itemId}/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const deleteKitGroup = async (equipmentId: string, groupId: string) => {
  const token = await getAuthToken();

  const res = await axios.delete(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/equipment-details/${equipmentId}/kit-group/${groupId}/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const getCategoryConfigs = async () => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/common-config/`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const deleteCategoryAddon = async (configId: string, addonId: string) => {
  const token = await getAuthToken();

  const res = await axios.delete(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/common-config/${configId}/remove-addon/`,
    {
      data: { id: addonId },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const deleteCategoryPolicy = async (configId: string, policyId: string) => {
  const token = await getAuthToken();

  const res = await axios.delete(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/common-config/${configId}/remove-policy/`,
    {
      data: { id: policyId },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};
