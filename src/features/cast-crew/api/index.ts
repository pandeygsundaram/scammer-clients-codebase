import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";

type AuditionParams = {
  page?: number;
  viewMode: "productions" | "roles";
  search?: string;
  gender?: string;
  age?: string;
  ordering?: string;
};

type OfferListingParams = {
  page?: number;
  status?: string;
};

type UpdateOfferStatusPayload = {
  id: string;
  formData: FormData;
};

// Replace useGetAuditionsQuery
export const useGetAuditionsQuery = (params: AuditionParams) => {
  return useQuery({
    queryKey: ["auditions", params],
    queryFn: async () => {
      const url =
        params.viewMode === "roles"
          ? "/audition-projects/audition-role-listing/"
          : "/audition-projects/audition-listing/";
      const isUuid = (val: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

      const queryParams: any = { page: params.page || 1 };
      if (params.search) queryParams.search = params.search;
      // Only send gender if it's a valid UUID (not a plain string like "male"/"female")
      if (params.gender && params.gender !== "any" && isUuid(params.gender)) queryParams.gender = params.gender;
      if (params.age && params.age !== "any") queryParams.age = params.age;
      if (params.ordering) queryParams.ordering = params.ordering;

      const res = await api.getWithParams(url, queryParams);
      return res.data;
    },
  });
};

export const OFFER_LISTINGS_KEY = "offerListings";

/**
 * Offers the signed-in talent has received - the "Interested in you" tab.
 *
 * Scope comes from the token (`Offer.receiver = request.user`), so there is no
 * user param.
 */
export const useGetOfferListingsQuery = (params: OfferListingParams) => {
  return useQuery({
    queryKey: [OFFER_LISTINGS_KEY, params],
    queryFn: async () => {
      const query: Record<string, unknown> = { page: params?.page || 1 };
      if (params?.status && params.status !== "all") query.status = params.status;

      const res = await api.getWithParams(
        "/audition-projects/offer-listing/",
        query,
      );
      return res.data;
    },
  });
};

/**
 * Accept / counter / reject an offer.
 *
 * `PATCH /api/audition-projects/offer-listing/<id>/status/`, multipart because
 * the serializer takes an optional file and nested `counter_offer[...]` keys.
 *
 * Returns the RTK Query tuple shape - `[trigger, { isLoading }]`, with
 * `trigger(...).unwrap()` - because that is what the call sites were written
 * against before this app moved to react-query.
 */
export const useUpdateOfferStatusMutation = (): [
  (payload: UpdateOfferStatusPayload) => { unwrap: () => Promise<any> },
  { isLoading: boolean },
] => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ id, formData }: UpdateOfferStatusPayload) => {
      const res = await api.patch(
        `/audition-projects/offer-listing/${id}/status/`,
        formData,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [OFFER_LISTINGS_KEY] });
    },
  });

  const trigger = (payload: UpdateOfferStatusPayload) => ({
    unwrap: () => mutation.mutateAsync(payload),
  });

  return [trigger, { isLoading: mutation.isPending }];
};

