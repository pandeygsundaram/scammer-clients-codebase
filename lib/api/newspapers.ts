import { API_ENDPOINTS, getAuthToken } from "./config";

export interface Newspaper {
  id: string;
  name: string;
  [key: string]: any;
}

export const newspapersAPI = {
  async getAll(): Promise<Newspaper[]> {
    try {
      const token = getAuthToken();
      
      // Try newsagency-details endpoint
      const response = await fetch(
        "https://api.dev.cineartery.com/api/newspaper/newsagency-details/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      console.log(
        "📰 Newsagency Details response:",
        JSON.stringify(data, null, 2)
      );

      if (data?.data?.results && Array.isArray(data.data.results)) {
        return data.data.results;
      }

      if (data?.results && Array.isArray(data.results)) {
        return data.results;
      }

      if (Array.isArray(data?.data)) {
        return data.data;
      }

      if (Array.isArray(data)) {
        return data;
      }

      // If it's a single object with id, return it as an array
      if (data?.id) {
        console.log("📰 Found single newsagency:", data.id);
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
      console.log(`📰 Found ${newspapers.length} newsagencies`);
      console.log(`📰 Using first newsagency ID: ${newspapers[0].id}`);
      return newspapers[0].id;
    }
    console.warn("⚠️ No newsagencies found!");
    return null;
  },
};