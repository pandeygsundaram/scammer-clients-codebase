import axios from "axios";

export const createAdOrder = async (body: Record<string, unknown>) => {
  const { data } = await axios.post(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/ad-order/order-creation/`,
    body,
  );

  return data;
};

export const getExistingClientList = async () => {
  const { data } = await axios.get(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/accounts/producer-list`,
  );
  return data;
};

export const getAssignEngineersList = async () => {
  const { data } = await axios.get(
    `${process.env.NEXT_PUBLIC_MOVIES_BASE_URL}/api/accounts/user-list/?user_type=crew`,
  );
  return data;
};
