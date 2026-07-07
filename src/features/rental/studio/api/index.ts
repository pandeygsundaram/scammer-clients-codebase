import axios from "axios";
import { getAuthToken } from "@/lib/api/auth-utils";
import { DJANGO_BASE } from "@/lib/apiRoutes";

export type StudiosListPage = {
  results: unknown[];
  next: string | null;
  count: number | null;
};

/** Normalize DRF pagination envelope (`{ results, next, count }` or nested `{ data: … }`). */
export function parseStudiosListPage(response: unknown): StudiosListPage {
  const res = response as Record<string, unknown>;
  const data = res?.data as Record<string, unknown> | undefined;
  const envelope =
    data && Array.isArray(data.results) ? data : res;

  const countRaw = envelope?.count ?? envelope?.total_count;
  const count = typeof countRaw === "number" ? countRaw : null;

  return {
    results: (Array.isArray(envelope?.results) ? envelope.results : []) as unknown[],
    next:
      (envelope?.links as { next?: string } | undefined)?.next ??
      (typeof envelope?.next === "string" ? envelope.next : null),
    count,
  };
}

export const getStudiosListAgency = async (
  params: { page?: number } = {},
) => {
  const { page = 1 } = params;
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/rental-details/`,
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

export const getRentalCategories = async (category: string) => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/rent-category/?category=${category}`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // ✅ inside headers
      },
    },
  );

  return res.data;
};

export const getServicesField = async (category: string) => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/rental-service-fields/?category=${category}`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // ✅ inside headers
      },
    },
  );

  return res.data;
};

export const addStudio = async (body: FormData) => {
  const token = await getAuthToken();

  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/rental-details/`,
    body,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const updateStudio = async (body: FormData, id: string) => {
  const token = await getAuthToken();

  const res = await axios.patch(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/rental-details/${id}/basic-details/`,
    body,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const getCities = async () => {
  const token = await getAuthToken();

  const response = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/hoarding/city-list/`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

export const getStates = async () => {
  const token = await getAuthToken();

  const response = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/hoarding/state-list/?paginate=false`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

export const deleteStudio = async (id: string) => {
  const token = await getAuthToken();

  const res = await axios.delete(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/rental-details/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const deleteRentalLayout = async (
  rentalDetailsId: string,
  layoutId: string,
) => {
  const token = await getAuthToken();

  const res = await axios.delete(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/rental-details/${rentalDetailsId}/rental-layout/${layoutId}/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const getViewBookings = async () => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/ad-order/agency-order/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const getEquipmentFields = async (category: string) => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/equipment-fields/?category=${category}`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const getRentalServiceFields = async (categoryCode: string) => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/rental-service-fields/?category=${categoryCode}&paginate=false`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};
