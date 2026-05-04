import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getRentalCategories,
  getStudiosListAgency,
  getCities,
  addStudio,
  deleteStudio,
  getServicesField,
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

export const useAddStudio = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: FormData) => addStudio(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studios-agency"] });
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
