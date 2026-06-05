import apiClient from "../api-client";

let cachedUserProfile: any = null;
let cachedUserProfileAt = 0;
let userProfileInFlight: Promise<any> | null = null;
const USER_PROFILE_TTL_MS = 30_000;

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
  prices: any[];
  movie_pricing: Price[];
  features: Feature[];
  limits: Limit[];
  is_active: boolean;
}

export interface Price {
  id: string;
  price_type: string;
  amount: string;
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
  movie: string;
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
    const res = await apiClient.get('/api/subscriptions/plans/', {
      params: { category }
    }) as any;
    return res;
  },

  async saveBillingAddress(payload: SaveBillingAddressPayload) {
    try {
      const res = await apiClient.post('/api/subscriptions/billing-address/', payload) as any;
      return res;
    } catch (error: any) {
      console.error("❌ Error saving billing address:", error);
      throw error;
    }
  },

  async createOrder(payload: CreateOrderPayload) {
    try {
      const res = await apiClient.post('/api/subscriptions/producer-plan/', payload) as any;
      return res;
    } catch (error: any) {
      console.error("❌ Error subscribing to plan:", error);
      throw error;
    }
  },

  async verifyProducerPlanPayment(payload: VerifyPaymentPayload) {
    try {
      const res = await apiClient.post('/api/subscriptions/verify-purchase/', payload) as any;
      return res;
    } catch (error: any) {
      console.error("❌ Error verifying producer plan payment:", error);
      throw error;
    }
  },

  async startTrial() {
    try {
      const res = await apiClient.post('/api/accounts/start-trial/') as any;
      return res;
    } catch (error: any) {
      console.error("❌ Error starting trial:", error);
      throw error;
    }
  },

  async getUserProfile() {
    const now = Date.now();
    if (cachedUserProfile && now - cachedUserProfileAt < USER_PROFILE_TTL_MS) {
      return cachedUserProfile;
    }

    if (userProfileInFlight) {
      return userProfileInFlight;
    }

    userProfileInFlight = (async () => {
      try {
        const res = await apiClient.get('/api/accounts/user-profile/') as any;
        cachedUserProfile = res;
        cachedUserProfileAt = Date.now();
        return res;
      } catch (error: any) {
        if (cachedUserProfile) {
          return cachedUserProfile;
        }
        console.error("❌ Error fetching user profile:", error);
        throw error;
      } finally {
        userProfileInFlight = null;
      }
    })();

    try {
      return await userProfileInFlight;
    } catch (error) {
      throw error;
    }
  },
};
