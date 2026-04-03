import apiClient from "../api-client";

export interface Newspaper {
  id: string;
  name: string;
  [key: string]: any;
}

export const newspapersAPI = {
  async getAll(): Promise<Newspaper[]> {
    try {
      const res = (await apiClient.get('/api/newspaper/newsagency-details/')) as any;
      const data = res.data || res;

      if (data?.results && Array.isArray(data.results)) {
        return data.results;
      }

      if (Array.isArray(data)) {
        return data;
      }

      if (data?.id) {
        return [data];
      }

      return [];
    } catch (error) {
      console.error("❌ Error fetching newsagency:", error);
      return [];
    }
  },

  async getFirst(): Promise<string | null> {
    const newspapers = await this.getAll();
    if (newspapers.length > 0) {
      return newspapers[0].id;
    }
    return null;
  },
};
