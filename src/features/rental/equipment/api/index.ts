import axios from "axios";
import { getAuthToken } from "@/lib/api/auth-utils";

export const createEquipment = async (body: FormData) => {
  const token = await getAuthToken();

  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/rental/equipment-details/`,
    body,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};
