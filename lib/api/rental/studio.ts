import { getAuthToken } from "../config";

export const getRentalCategories = async (category: string) => {
  const token = await getAuthToken();

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/rental/rent-category/?category=${category}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // ✅ inside headers
      },
    },
  );

  if (!res.ok) throw new Error("Failed");

  return res.json();
};

export const getServicesField = async (category: string) => {
  const token = await getAuthToken();

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/rental/rental-service-fields/?category=${category}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // ✅ inside headers
      },
    },
  );

  if (!res.ok) throw new Error("Failed");

  return res.json();
};

export const getStudiosListAgency = async () => {
  const token = await getAuthToken();

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}//api/rental/rental-details/`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // ✅ inside headers
      },
    },
  );

  if (!res.ok) throw new Error("Failed");

  return res.json();
};

export const addStudio = async (body: any) => {
  const token = await getAuthToken();

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/rental/rental-details/`,
    {
      method: "POST",
      headers: {
        // "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`, // ✅ inside headers
      },
      body,
    },
  );

  if (!res.ok) throw new Error("Failed");

  return res.json();
};
