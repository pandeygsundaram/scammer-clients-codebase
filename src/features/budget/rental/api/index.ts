import { getAuthToken } from "@/lib/api/auth-utils";
import apiClient from "@/lib/api-client";
import { DJANGO_BUDGET_V2 } from "@/lib/apiRoutes";
import axios from "axios";

/**
 * Paginated rental listing for the producer marketplace.
 *
 * Routes through the shared `apiClient` so the backend base URL, the
 * auth bearer header, and the trailing-slash convention all match the
 * rest of the project. The previous standalone axios setup pointed at
 * `NEXT_PUBLIC_MOVIES_BASE_URL` which was empty in `.env` — that turned
 * every URL into a relative path that hit the Next.js dev server
 * (308 -> 404) instead of the Django backend.
 *
 * `apiClient`'s response interceptor unwraps `response.data`, so the
 * resolved value here is the DRF pagination envelope directly:
 *   { results: Item[], next: string | null, count: number }
 */
export type RentalListingCategory =
  | "studio"
  | "vehicle"
  | "props"
  | "locations"
  | "costumes"
  | "equipment";

export async function getAssetsListingProducer(
  params: { page?: number; category?: RentalListingCategory } = {},
) {
  const { page = 1, category } = params;
  return apiClient.get(DJANGO_BUDGET_V2.rentalListing(), {
    params: {
      page,
      ...(category ? { category } : {}),
    },
  });
}

export const getAssetsDetails = async (id: string) => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/producer/rental/${id}/`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const getBudgetDetails = async () => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/budget/`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const addToBudget = async (body: any) => {
  const token = await getAuthToken();

  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/marketing-budget/`,
    body,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const getAgencyPortfolio = async (agencyId: string) => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/producer/agency-portfolio/`,
    {
      params: { agency: agencyId },
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};

export const getCommonConfig = async (categoryId?: string) => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/common-config/`,
    {
      params: categoryId ? { category: categoryId } : undefined,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};
