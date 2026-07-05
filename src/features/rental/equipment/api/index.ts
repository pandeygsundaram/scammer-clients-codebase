import axios from "axios";
import { getAuthToken } from "@/lib/api/auth-utils";
import type { EquipmentListResponse } from "../types";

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
