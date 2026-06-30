import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getRentalCategories,
  getStudiosListAgency,
  parseStudiosListPage,
  getCities,
  addStudio,
  deleteStudio,
  deleteRentalLayout,
  getServicesField,
  updateStudio,
  getViewBookings,
  getStates,
  getEquipmentFields,
  getRentalServiceFields,
} from ".";

export const useStudiosListAgency = () => {
  return useInfiniteQuery({
    queryKey: ["studios-agency"],
    queryFn: ({ pageParam }) =>
      getStudiosListAgency({ page: pageParam as number }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) => {
      const { next } = parseStudiosListPage(lastPage);
      return next ? (lastPageParam as number) + 1 : undefined;
    },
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

export const useDeleteRentalLayout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      rentalDetailsId,
      layoutId,
    }: {
      rentalDetailsId: string;
      layoutId: string;
    }) => deleteRentalLayout(rentalDetailsId, layoutId),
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

export const useEquipmentFields = (subcategoryId: string) => {
  return useQuery({
    queryKey: ["equipment-fields", subcategoryId],
    queryFn: () => getEquipmentFields(subcategoryId),
    enabled: !!subcategoryId,
  });
};

export const useRentalServiceFields = (categoryCode: string) => {
  return useQuery({
    queryKey: ["rental-service-fields", categoryCode],
    queryFn: () => getRentalServiceFields(categoryCode),
    enabled: !!categoryCode,
  });
};
