import { getAuthToken } from "@/lib/api/auth-utils";
import axios from "axios";

export const getAssetsListingProducer = async () => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/rental/producer/rental-listing/?page=7`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // ✅ inside headers
      },
    },
  );

  return res.data;
};

export const getAssetsDetails = async (id: string) => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/rental/producer/rental/${id}`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // ✅ inside headers
      },
    },
  );

  return res.data;
};

export const getBudgetDetails = async () => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/budget`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // ✅ inside headers
      },
    },
  );

  return res.data;
};

export const addToBudget = async (body: any) => {
  const token = await getAuthToken();

  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/marketing-budget`,
    body,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // ✅ inside headers
      },
    },
  );

  return res.data;
};

export const createBookingProducer = async (body: any) => {
  const token = await getAuthToken();

  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/marketing-budget`,
    body,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // ✅ inside headers
      },
    },
  );

  return res.data;
};
