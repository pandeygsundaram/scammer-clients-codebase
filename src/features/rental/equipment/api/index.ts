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

