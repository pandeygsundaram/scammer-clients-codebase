import { API_ENDPOINTS, getAuthToken } from "./config";

export interface Language {
  id: string;   // UUID
  name: string; // English, Hindi...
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
    const token = await getAuthToken();
    if (!token) throw new Error("Not authenticated");

    const resp = await fetch(API_ENDPOINTS.locations.languages, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const json: LanguageListResponse = await resp.json();
    return json?.data?.results || [];
  },
};
