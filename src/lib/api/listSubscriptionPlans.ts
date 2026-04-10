import apiClient from '../api-client';

export interface ListAllPlans {
  monthly: Plan[];
  yearly: Plan[];
}

export interface PlanDataById {
  status_code: number;
  status: boolean;
  message: string;
  data: Plan;
}

export interface Plan {
  id: string;
  description: string;
  stakeholder: string;
  tagline: string;
  name: string;
  kind: string;
  trial_days: number;
  discount_months: number;
  prices: Price[];
  movie_pricing: any[]; // update if structure is defined later
  features: Feature[];
  limits: Limit[];
  is_active: boolean;
}

export interface Price {
  id: string;
  period: string;
  price_type:  string;
  amount: string; // kept as string because API returns "699.00"
  actual_amount: string;
  discount_percentage: number;
  display_monthly_equivalent: string | null;
  display_regular_monthly_equivalent: string | null;
  marketing_label: string | null;
  gst_percentage: number;
  gst: number;
  inclusive_of_gst: number;
  tagline: string;
  is_most_popular: boolean;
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

export interface SubscriptionPayload {
  bill_cycle_id: string;
  plan_id?: string;
}

export const listSubscriptionPlansAPI = {
  getAll: async (category: string): Promise<ListAllPlans> => {
    try {
      const res = await apiClient.get('/api/subscriptions/plans/', {
        params: { category }
      }) as any;
      return res;
    } catch (error: any) {
      console.error("❌ Error fetching Plans:", error);
      throw new Error(error.response?.data?.message || error.message || `Failed to fetch Plans: HTTP ${error.response?.status}`);
    }
  },

  getPlanById: async (id: string): Promise<PlanDataById> => {
    try {
      const res = await apiClient.get(`/api/subscriptions/plans/${id}/`) as any;
      return res;
    } catch (error: any) {
      console.error("❌ Error fetching Plan:", error);
      throw new Error(error.response?.data?.message || error.message || `Failed to fetch Plan: HTTP ${error.response?.status}`);
    }
  },

  async createSubscriptionPlan(payload: SubscriptionPayload) {
    try {
      const res = await apiClient.post('/api/subscriptions/subscribe/', payload) as any;
      return res;
    } catch (error: any) {
      console.error("❌ Subscribe response error:", error);
      const err = error.response?.data || {};
      const message =
        err.error?.error?.description ||
        err.message ||
        err.detail ||
        `Failed to subscribe: HTTP ${error.response?.status || 'Unknown'}`;
      throw new Error(message);
    }
  },
};  
