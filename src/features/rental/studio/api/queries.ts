import { useQuery } from "@tanstack/react-query";
import { getStudiosListAgency } from ".";

export const useStudiosListAgency = () => {
  return useQuery({
    queryKey: ["studios-agency"],
    queryFn: getStudiosListAgency,
  });
};
