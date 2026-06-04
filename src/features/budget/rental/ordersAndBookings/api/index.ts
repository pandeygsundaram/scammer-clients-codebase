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

export const addStudio = async (body: FormData) => {
  const token = await getAuthToken();

  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/rental/rental-details/`,
    body,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return res.data;
};
