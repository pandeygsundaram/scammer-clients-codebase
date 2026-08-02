import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createEquipment, getEquipmentList, parseEquipmentListPage, deleteEquipment, updateEquipment, getEquipmentDetails, deleteIncludedItem, deleteKitItem, deleteKitGroup, saveCategoryConfig, SaveCategoryConfigPayload, getCategoryConfigs, deleteCategoryAddon, deleteCategoryPolicy, getEquipmentBundles, createEquipmentBundle } from "./index";

export const EQUIPMENT_LIST_KEY = ["equipment-list"];

export const useEquipmentList = (category?: string) => {
  return useInfiniteQuery({
    queryKey: category ? [...EQUIPMENT_LIST_KEY, category] : EQUIPMENT_LIST_KEY,
    queryFn: ({ pageParam }) =>
      getEquipmentList({ page: pageParam as number, category }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) => {
      const { next } = parseEquipmentListPage(lastPage);
      return next ? (lastPageParam as number) + 1 : undefined;
    },
  });
};

export const useCreateEquipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: FormData) => createEquipment(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EQUIPMENT_LIST_KEY });
    },
  });
};

export const useDeleteEquipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteEquipment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EQUIPMENT_LIST_KEY });
    },
  });
};

export const useUpdateEquipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: FormData }) => updateEquipment(body, id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: EQUIPMENT_LIST_KEY });
      queryClient.invalidateQueries({ queryKey: ["equipment-details", variables.id] });
    },
  });
};

export const useEquipmentDetails = (id: string | null) => {
  return useQuery({
    queryKey: ["equipment-details", id],
    queryFn: () => getEquipmentDetails(id!),
    enabled: !!id,
    staleTime: 30000,
    gcTime: 60000,
  });
};

export const useDeleteIncludedItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ equipmentId, itemId }: { equipmentId: string; itemId: string }) =>
      deleteIncludedItem(equipmentId, itemId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["equipment-details", variables.equipmentId] });
    },
  });
};

export const useDeleteKitItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ equipmentId, itemId }: { equipmentId: string; itemId: string }) =>
      deleteKitItem(equipmentId, itemId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["equipment-details", variables.equipmentId] });
    },
  });
};

export const useDeleteKitGroup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ equipmentId, groupId }: { equipmentId: string; groupId: string }) =>
      deleteKitGroup(equipmentId, groupId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["equipment-details", variables.equipmentId] });
    },
  });
};

export const useSaveCategoryConfig = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SaveCategoryConfigPayload) => saveCategoryConfig(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["category-configs"] });
    },
  });
};

export const useCategoryConfigs = (enabled = true) => {
  return useQuery({
    queryKey: ["category-configs"],
    queryFn: getCategoryConfigs,
    enabled,
    staleTime: 30000,
    gcTime: 60000,
  });
};

export const useDeleteCategoryAddon = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ configId, addonId }: { configId: string; addonId: string }) =>
      deleteCategoryAddon(configId, addonId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["category-configs"] });
    },
  });
};

export const useDeleteCategoryPolicy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ configId, policyId }: { configId: string; policyId: string }) =>
      deleteCategoryPolicy(configId, policyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["category-configs"] });
    },
  });
};

export const useEquipmentBundles = (category?: string, enabled = true) => {
  return useQuery({
    queryKey: ["equipment-bundles", category],
    queryFn: () => getEquipmentBundles({ category }),
    enabled,
  });
};

export const useCreateEquipmentBundle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: FormData | Record<string, unknown>) => createEquipmentBundle(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipment-bundles"] });
      queryClient.invalidateQueries({ queryKey: EQUIPMENT_LIST_KEY });
    },
  });
};

export const useCategoryEquipmentInventory = (categoryCode: string, enabled = true) => {
  return useQuery({
    queryKey: ["category-equipment-inventory", categoryCode],
    queryFn: () => getEquipmentList({ category: categoryCode }),
    enabled: enabled && !!categoryCode,
  });
};
