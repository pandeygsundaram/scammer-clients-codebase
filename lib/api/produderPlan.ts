import { API_ENDPOINTS, getAuthToken } from "./config";

export interface ProducerPlan {
  data: Plan;
}

export interface Plan {
  id: string;
  stakeholder: string;
  name: string;
  tagline: string;
  description: string | null;
  kind: string;
  trial_days: number;
  discount_months: number | null;
  prices: any[]; // update if structure is defined later
  movie_pricing: Price[];
  features: Feature[];
  limits: Limit[];
  is_active: boolean;
}

export interface Price {
  id: string;
  price_type: string;
  amount: string; // kept as string because API returns "699.00"
  inclusive_of_gst: number;
  tagline: string;
  display_equivalent_amount: string;
  discount_percentage: number;
}

export interface Feature {
  feature: string;
  enabled: boolean;
}

export interface Limit {
  id: string;
  key: string;
  label: string;
  value: number;
}

export interface CreateOrderPayload {
  plan: string;
  movie_id: string;
}

export interface SaveBillingAddressPayload {
  full_name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  email: string;
}

export interface VerifyPaymentPayload {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export const producerPlansAPI = {
  // Get all Plans
  getAll: async (category: string): Promise<ProducerPlan> => {
    const token = await getAuthToken();

    const response = await fetch(
      `${API_ENDPOINTS.producerPlan.getAll}?category=${category}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.log("❌ Error response:", errorText);
      throw new Error(
        `Failed to fetch Plans: ${response.status} ${response.statusText}`,
      );
    }

    const data: ProducerPlan = await response.json();
    return data;
  },

  async saveBillingAddress(payload: SaveBillingAddressPayload) {
    try {
      const token = await getAuthToken();
      console.log("📡 Save Billing Address payload:", payload);

      const response = await fetch(
        API_ENDPOINTS.producerPlan.saveBillingAddress,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        let errorData: any = {};
        try {
          errorData = await response.json();
        } catch {}
        console.log(
          `❌ Save Billing Address error (${response.status}):`,
          JSON.stringify(errorData, null, 2),
        );
        throw new Error(
          `Failed to Save Billing Address: ${response.status} ${response.statusText}`,
        );
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error("❌ Error saving billing address:", error);
      throw error;
    }
  },

  async createOrder(payload: CreateOrderPayload) {
    try {
      const token = await getAuthToken();
      console.log("📡 Creating subscription plan with payload:", payload);

      const response = await fetch(
        API_ENDPOINTS.producerPlan.producerSubscribe,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        let errorData: any = {};
        try {
          errorData = await response.json();
        } catch {}
        console.log(
          `❌ Create billboard error (${response.status}):`,
          JSON.stringify(errorData, null, 2),
        );
        throw new Error(
          `Failed to Subscribe Plan: ${response.status} ${response.statusText}`,
        );
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error("❌ Error subscribing to plan:", error);
      throw error;
    }
  },

  async verifyProducerPlanPayment(payload: VerifyPaymentPayload) {
    try {
      const token = await getAuthToken();
      console.log("📡 Verifying producer plan payment:", payload);

      const response = await fetch(API_ENDPOINTS.producerPlan.verifyPayment, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let errorData: any = {};
        try {
          errorData = await response.json();
        } catch {}
        console.log(
          `❌ Verify payment error (${response.status}):`,
          JSON.stringify(errorData, null, 2),
        );
        throw new Error(
          `Failed to Verify Payment: ${response.status} ${response.statusText}`,
        );
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error("❌ Error subscribing to plan:", error);
      throw error;
    }
  },
};
