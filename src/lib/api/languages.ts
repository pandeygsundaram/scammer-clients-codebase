import apiClient from "../api-client";

export interface Language {
  id: string;
  name: string;
}

type LanguageListResponse = {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    results: Language[];
  };
};

export const languagesAPI = {
  async list(): Promise<Language[]> {
    try {
      const res = await apiClient.get('/api/locations/language/?paginate=false') as any;
      const data = res.data || res;
      return data?.results || [];
    } catch (error) {
      console.error("Error fetching languages:", error);
      return [];
    }
  },
};
