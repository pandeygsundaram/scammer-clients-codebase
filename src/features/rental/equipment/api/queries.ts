import { useMutation } from "@tanstack/react-query";
import { createEquipment } from "./index";

export const useCreateEquipment = () => {
  return useMutation({
    mutationFn: (body: FormData) => createEquipment(body),
  });
};
