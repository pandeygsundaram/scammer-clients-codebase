import { API_ENDPOINTS, getAuthToken } from './config';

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
}

export const listSubscriptionPlansAPI = {

  // Get all Plans
  getAll: async (category: string): Promise<ListAllPlans> => {
    const token = await getAuthToken();
    
    const response = await fetch(`${API_ENDPOINTS.subscriptionPlan.getAll}?category=${category}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.log('❌ Error response:', errorText);
      throw new Error(`Failed to fetch Plans: ${response.status} ${response.statusText}`);
    }

    const data: ListAllPlans  = await response.json();
    return data;
  },

  // Get Plan by ID
  getPlanById: async (id: string): Promise<PlanDataById> => {
    const token = await getAuthToken();
    
    const response = await fetch(`${API_ENDPOINTS.subscriptionPlan.getPlanById(id)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.log('❌ Error response:', errorText);
      throw new Error(`Failed to fetch Plans: ${response.status} ${response.statusText}`);
    }

    const data: PlanDataById  = await response.json();
    return data;
  },

async createSubscriptionPlan(payload: SubscriptionPayload) {
      try {
        const token = await getAuthToken();
        console.log('📡 Creating subscription plan with payload:', payload);
        
        const response = await fetch(API_ENDPOINTS.subscriptionPlan.subscribe, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
        
        if (!response.ok) {
          let errorData: any = {};
          try { errorData = await response.json(); } catch {}
          console.log(`❌ Create billboard error (${response.status}):`, JSON.stringify(errorData, null, 2));
          throw new Error(`Failed to Subscribe Plan: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        return data;
      } catch (error: any) {
        console.error('❌ Error subscribing to plan:', error);
        throw error;
      }
    },
};