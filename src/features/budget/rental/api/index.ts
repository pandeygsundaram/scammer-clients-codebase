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
  params: { page?: number; category?: string } = {},
) {
  const { page = 1, category } = params;
  return apiClient.get(DJANGO_BUDGET_V2.rentalListing(), {
    params: {
      page,
      ...(category ? { category } : {}),
    },
  });
}

export async function getRentCategories() {
  return apiClient.get("/api/rental/rent-category/", {
    params: {
      paginate: false,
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

/**
 * Query params the backend uses to price a rental selection. All optional;
 * the backend computes each component only for the params it receives. Mirrors
 * `ProducerRentalDetail._extract_query_params` in the Django rental app.
 */
export interface RentalPricingParams {
  /** StudioServiceRate PK (the selected service). */
  service?: string;
  /** ServiceRateTypePricing / StudioVariantRateTypePricing PKs (Full Suite: many). */
  rate_type?: string[];
  /** StudioVariantRateTypePricing (Direct Variant) or StudioServiceVariant (Full Suite mix) PK. */
  variant?: string;
  rate_type_quantity?: number | string;
  deliverable?: string[];
  additional_service?: string[];
  add_ons?: string[];
  equipment_pricing?: string;
  equipment_quantity?: number | string;
  callsheet?: string[];
}

/**
 * Backend-driven pricing for a rental selection.
 *
 * Hits the same `producer/rental/{id}/` detail endpoint but with the selection
 * query params, so the server returns the authoritative pricing breakdown
 * (`base_cost`, `platform_fee`, `sub_total`, `tax` rate, `tax_amount`, `total`,
 * ...) instead of the frontend computing it with a hardcoded GST rate.
 */
export const getRentalPricing = async (
  id: string,
  params: RentalPricingParams,
) => {
  const token = await getAuthToken();

  const search = new URLSearchParams();
  if (params.service) search.append("service", params.service);
  (params.rate_type ?? []).forEach((v) => v && search.append("rate_type", v));
  if (params.variant) search.append("variant", params.variant);
  if (params.rate_type_quantity != null) {
    search.append("rate_type_quantity", String(params.rate_type_quantity));
  }
  (params.deliverable ?? []).forEach((v) => v && search.append("deliverable", v));
  (params.additional_service ?? []).forEach(
    (v) => v && search.append("additional_service", v),
  );
  (params.add_ons ?? []).forEach((v) => v && search.append("add_ons", v));
  if (params.equipment_pricing) {
    search.append("equipment_pricing", params.equipment_pricing);
  }
  if (params.equipment_quantity != null) {
    search.append("equipment_quantity", String(params.equipment_quantity));
  }
  (params.callsheet ?? []).forEach((v) => v && search.append("callsheet", v));

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/producer/rental/${id}/?${search.toString()}`,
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
