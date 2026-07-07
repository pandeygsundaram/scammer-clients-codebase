import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createEquipment, getEquipmentList, deleteEquipment, updateEquipment, getEquipmentDetails, deleteIncludedItem, deleteKitItem, deleteKitGroup, saveCategoryConfig, SaveCategoryConfigPayload, getCategoryConfigs, deleteCategoryAddon, deleteCategoryPolicy } from "./index";

export const EQUIPMENT_LIST_KEY = ["equipment-list"];

export const useEquipmentList = () => {
  return useQuery({
    queryKey: EQUIPMENT_LIST_KEY,
    queryFn: () => getEquipmentList(),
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
    staleTime: 0,
    gcTime: 0,
  });
};

export const useDeleteIncludedItem = () => {
  return useMutation({
    mutationFn: ({ equipmentId, itemId }: { equipmentId: string; itemId: string }) =>
      deleteIncludedItem(equipmentId, itemId),
  });
};

export const useDeleteKitItem = () => {
  return useMutation({
    mutationFn: ({ equipmentId, itemId }: { equipmentId: string; itemId: string }) =>
      deleteKitItem(equipmentId, itemId),
  });
};

export const useDeleteKitGroup = () => {
  return useMutation({
    mutationFn: ({ equipmentId, groupId }: { equipmentId: string; groupId: string }) =>
      deleteKitGroup(equipmentId, groupId),
  });
};

export const useSaveCategoryConfig = () => {
  return useMutation({
    mutationFn: (payload: SaveCategoryConfigPayload) => saveCategoryConfig(payload),
  });
};

export const useCategoryConfigs = (enabled = true) => {
  return useQuery({
    queryKey: ["category-configs"],
    queryFn: getCategoryConfigs,
    enabled,
    staleTime: 0,
    gcTime: 0,
  });
};

export const useDeleteCategoryAddon = () => {
  return useMutation({
    mutationFn: ({ configId, addonId }: { configId: string; addonId: string }) =>
      deleteCategoryAddon(configId, addonId),
  });
};

export const useDeleteCategoryPolicy = () => {
  return useMutation({
    mutationFn: ({ configId, policyId }: { configId: string; policyId: string }) =>
      deleteCategoryPolicy(configId, policyId),
  });
};
