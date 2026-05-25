import { getAuthToken } from "@/lib/api/auth-utils";
import axios from "axios";

export const getProducerOrder = async () => {
  const token = await getAuthToken();

  const response = await axios.get(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/ad-order/order`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

export const getAgencyOrder = async () => {
  const token = await getAuthToken();

  const response = await axios.get(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/ad-order/agency-order`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};
