import { useQuery } from "@tanstack/react-query";
import { getAgencyOrder, getProducerOrder } from ".";

export const useProducerOrder = () => {
  return useQuery({
    queryKey: ["producer-orders"],
    queryFn: getProducerOrder,
  });
};

export const useAgencyOrder = () => {
  return useQuery({
    queryKey: ["agency-orders"],
    queryFn: getAgencyOrder,
  });
};
