import apiClient from "../api-client";


export type MediaType = "newsagency" | "magazine";

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type LeadTime =
  | "same_day"
  | "1_day_before"
  | "2_day_before"
  | "3_day_before"
  | "4_day_before"
  | "5_day_before"
  | "1_week_before";

export const LEAD_TIME_OPTIONS: { value: LeadTime; label: string }[] = [
  { value: "same_day", label: "Same day" },
  { value: "1_day_before", label: "1 day" },
  { value: "2_day_before", label: "2 days" },
  { value: "3_day_before", label: "3 days" },
  { value: "4_day_before", label: "4 days" },
  { value: "5_day_before", label: "5 days" },
  { value: "1_week_before", label: "1 week" },
];

export type DeadlineItem = {
  id?: string;
  publication_day: DayKey;
  cutoff_time: string;
  lead_time: LeadTime;
};

export type BookingDeadlineConfig = {
  id?: string;
  media_type?: MediaType;
  same_for_all: boolean;
  deadline: DeadlineItem[];
};

export type BookingDeadlinePayload = {
  media_type: MediaType;
  same_for_all: boolean;
  deadline: DeadlineItem[];
};

export const DAYS_OF_WEEK: { key: DayKey; label: string }[] = [
  { key: "mon", label: "Monday" },
  { key: "tue", label: "Tuesday" },
  { key: "wed", label: "Wednesday" },
  { key: "thu", label: "Thursday" },
  { key: "fri", label: "Friday" },
  { key: "sat", label: "Saturday" },
  { key: "sun", label: "Sunday" },
];



export const bookingDeadlineAPI = {
  async get(
    mediaType: MediaType = "newsagency"
  ): Promise<BookingDeadlineConfig | null> {
    try {
      const res = (await apiClient.get("/api/newspaper/deadline/", {
        params: { media_type: mediaType },
      })) as any;

      const json = res.data || res;

      if (json?.data?.booking_deadline !== undefined) {
        return json.data as BookingDeadlineConfig;
      }

      if (Array.isArray(json?.data?.results) && json.data.results.length > 0) {
        return json.data.results[0] as BookingDeadlineConfig;
      }

      if (Array.isArray(json?.results) && json.results.length > 0) {
        return json.results[0] as BookingDeadlineConfig;
      }

      if (Array.isArray(json) && json.length > 0) {
        return json[0] as BookingDeadlineConfig;
      }

      return null;
    } catch (error) {
      console.warn("⚠️ Could not fetch booking deadline:", error);
      return null;
    }
  },

  async create(payload: BookingDeadlinePayload) {
    const res = (await apiClient.post(
      "/api/newspaper/deadline/",
      payload
    )) as any;

    return res.data || res;
  },

  async update(id: string, payload: BookingDeadlinePayload) {
    const res = (await apiClient.patch(
      `/api/newspaper/deadline/${id}/`,
      payload
    )) as any;

    return res.data || res;
  },

  async save(configId: string | undefined, payload: BookingDeadlinePayload) {
    if (configId) {
      return this.update(configId, payload);
    }

    return this.create(payload);
  },
};