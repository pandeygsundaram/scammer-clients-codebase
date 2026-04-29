import { useQuery } from "@tanstack/react-query";
import { getRentalCategories, getStudiosListAgency } from ".";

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
  });
};
