import { API_ENDPOINTS, getAuthToken } from './config';

export interface PricingApiResponse {
  monthly: Plan[];
  yearly: Plan[];
}

export interface Plan {
  id: string;
  stakeholder: string;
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
  marketing_label: string | null;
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

export const listSubscriptionPlansAPI = {

  // Get all Plans
  getAll: async (category: string): Promise<PricingApiResponse> => {
    const token = await getAuthToken();
    
    const response = await fetch(`${API_ENDPOINTS.subscriptionPlan.getAll}?category=${category}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('📡 Response status:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Error response:', errorText);
      throw new Error(`Failed to fetch Plans: ${response.status} ${response.statusText}`);
    }

    const data: PricingApiResponse  = await response.json();
    console.log('✅ Plans loaded:', data);
    return data;
  },
};