import { useMutation, useQuery } from "@tanstack/react-query";
import {
  createAdOrder,
  getAssignEngineersList,
  getExistingClientList,
} from ".";

export const useCreateAdOrder = () => {
  return useMutation({
    mutationFn: (body: Record<string, unknown>) => createAdOrder(body),
  });
};

export const useExistingClientList = () => {
  return useQuery({
    queryKey: ["existing-client-list"],
    queryFn: getExistingClientList,
  });
};

export const useAssignEngineersList = () => {
  return useQuery({
    queryKey: ["assign-engineers-list"],
    queryFn: getAssignEngineersList,
  });
};
