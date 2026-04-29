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

export const getRentalCategories = async (category: string) => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/rental/rent-category/?category=${category}`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // ✅ inside headers
      },
    },
  );

  return res.data;
};

export const getServicesField = async (category: string) => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/rental/rental-service-fields/?category=${category}`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // ✅ inside headers
      },
    },
  );

  return res.data;
};

export const getAssetsListingProducer = async () => {
  const token = await getAuthToken();

  const res = await axios.get(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/rental/producer/rental-listing/`,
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

export const addStudio = async (body: any) => {
  const token = await getAuthToken();

  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/rental/rental-details/`,
    {
      headers: {
        // "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`, // ✅ inside headers
      },
      body,
    },
  );

  return res.data;
};
