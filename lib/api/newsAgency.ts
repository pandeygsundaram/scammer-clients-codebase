import { API_ENDPOINTS, apiRequest } from './config';

export interface NewsAgency {
  id: string | number;
  name: string;
  location?: string;
  contact?: string;
  email?: string;
  newspapers?: any[];
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export const newsAgencyAPI = {
  async getListing(): Promise<NewsAgency[]> {
    return apiRequest<NewsAgency[]>(API_ENDPOINTS.newsAgency.getListing, {
      method: 'GET',
    });
  },

  async getDetails(id: string | number): Promise<NewsAgency | null> {
    try {
      return await apiRequest<NewsAgency>(API_ENDPOINTS.newsAgency.getDetails(id), {
        method: 'GET',
      });
    } catch (error) {
      return null;
    }
  },
};
