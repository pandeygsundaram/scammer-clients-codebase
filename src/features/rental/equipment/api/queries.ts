import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createEquipment, getEquipmentList } from "./index";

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
