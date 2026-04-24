import axios from "axios";
import { getAuthToken } from "@/lib/api/auth-utils";

export const getStudiosListAgency = async () => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/rental/rental-details/`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};
