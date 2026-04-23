import { getAuthToken } from "@/lib/api/auth-utils";

export const getStudiosListAgency = async () => {
  const token = await getAuthToken();

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/rental/rental-details/`,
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
