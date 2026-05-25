import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addToBudget, getAssetsDetails, getBudgetDetails } from ".";

export const useAssetDetails = (id: string) => {
  return useQuery({
    queryKey: ["asset-details", id],
    queryFn: () => getAssetsDetails(id),
    enabled: !!id,
    select: (res) => res?.data,
  });
};

export const useBudgetDetails = () => {
  return useQuery({
    queryKey: ["budget-details"],
    queryFn: getBudgetDetails,
  });
};

export const useAddToBudget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: any) => addToBudget(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budget-details"] });
    },
  });
};
