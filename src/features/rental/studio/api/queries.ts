import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getRentalCategories,
  getStudiosListAgency,
  getCities,
  addStudio,
  deleteStudio,
  getServicesField,
  getStudioBasicDetails,
  updateStudio,
  getViewBookings,
  getStates,
} from ".";

export const useStudiosListAgency = () => {
  return useQuery({
    queryKey: ["studios-agency"],
    queryFn: getStudiosListAgency,
  });
};

export const useRentalCategories = (category: string) => {
  return useQuery({
    queryKey: ["rental-categories", category],
    queryFn: () => getRentalCategories(category),
    enabled: !!category,
  });
};

export const useGetCities = () => {
  return useQuery({
    queryKey: ["cities"],
    queryFn: getCities,
  });
};

export const useGetStates = () => {
  return useQuery({
    queryKey: ["states"],
    queryFn: getStates,
  });
};

export const useAddStudio = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: FormData) => addStudio(body),
    onSuccess: (newStudio) => {
      queryClient.setQueryData(["studios-agency"], (old: any) => {
        if (!old) return old;

        return {
          ...old,
          results: [newStudio, ...(old.results || [])],
        };
      });
    },
  });
};

export const useDeleteStudio = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteStudio(id),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studios-agency"] });
    },
  });
};

export const useGetServicesField = (category: string) => {
  return useQuery({
    queryKey: ["services-field", category],
    queryFn: () => getServicesField(category),
    enabled: !!category,
  });
};

export const useUpdateStudio = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: FormData }) =>
      updateStudio(body, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studios-agency"] });
    },
  });
};

export const useViewBookings = () => {
  return useQuery({
    queryKey: ["view-bookings"],
    queryFn: getViewBookings,
  });
};
