import apiClient from "../api-client";

interface FestivalPeriodBackend {
  id?: string | number;
  name: string;
  price_multiplier: number | string;
  start_date: string;
  end_date: string;
  is_active?: boolean | number | string;
  media_type?: string;
  created_at?: string;
  updated_at?: string;
}

export interface FestivalPeriod {
  id?: string | number;
  name: string;
  start_date: string;
  end_date: string;
  price_increase: number;
  active?: boolean;
  media_type?: string;
  created_at?: string;
  updated_at?: string;
}
type MediaType = "newsagency" | "magazine";

export interface FestivalPeriodCreate {
  name: string;
  start_date: string;
  end_date: string;
  price_increase: number;
  active?: boolean;
  media_type: string;
}

export interface FestivalPeriodUpdate {
  name?: string;
  start_date?: string;
  end_date?: string;
  price_increase?: number;
  active?: boolean;
}

export const festivalPeriodsAPI = {
  normalizeActive(active: boolean | number | string | undefined): boolean {
    if (active === undefined || active === null) return false;
    if (typeof active === 'boolean') return active;
    if (typeof active === 'number') return active === 1;
    if (typeof active === 'string') return active === 'true' || active === '1';
    return false;
  },

  async getAll(mediaType: MediaType = "newsagency"): Promise<FestivalPeriod[]> {
    try {
      const res = await apiClient.get('/api/newspaper/ad-special-day/', {
        params: { media_type: mediaType }
      }) as any;
      
      const data = res.data || res;
      const results = data?.results || [];

      return results.map((period: FestivalPeriodBackend) => {
        const priceMultiplier = typeof period.price_multiplier === 'string' 
          ? parseFloat(period.price_multiplier) 
          : period.price_multiplier || 1.0;
        
        const priceIncrease = Math.round((priceMultiplier - 1) * 100);
        
        return {
          id: period.id,
          name: period.name,
          price_increase: priceIncrease,
          start_date: period.start_date,
          end_date: period.end_date,
          active: this.normalizeActive(period.is_active),
        };
      });
    } catch (error) {
      console.error("❌ Error fetching festival periods:", error);
      return [];
    }
  },

  async getById(id: string | number): Promise<FestivalPeriod | null> {
    try {
      const res = await apiClient.get(`/api/newspaper/ad-special-day/${id}/`) as any;
      const period = res.data || res;
      
      const priceMultiplier = typeof period.price_multiplier === 'string' 
        ? parseFloat(period.price_multiplier) 
        : period.price_multiplier || 1.0;
      
      return {
        id: period.id,
        name: period.name,
        price_increase: Math.round((priceMultiplier - 1) * 100),
        start_date: period.start_date,
        end_date: period.end_date,
        active: this.normalizeActive(period.is_active),
      };
    } catch (error) {
      console.error(`❌ Error fetching festival period ${id}:`, error);
      return null;
    }
  },

  async create(period: FestivalPeriodCreate, mediaType: MediaType = "newsagency"): Promise<FestivalPeriod> {
    const priceMultiplier = 1 + (period.price_increase / 100);
    const body = {
      name: period.name,
      start_date: period.start_date,
      end_date: period.end_date,
      price_multiplier: priceMultiplier,
      is_active: period.active !== false,
      media_type: mediaType,
    };

    const res = await apiClient.post('/api/newspaper/ad-special-day/', body) as any;
    const result = res.data || res;

    // Fetch the updated item if backend returns empty one (common in this app)
    if (!result.id) {
       const all = await this.getAll(mediaType);
       return all.find(p => p.name === period.name && p.start_date === period.start_date) || {
         id: undefined,
         ...period,
         active: period.active !== false
       };
    }

    return {
      id: result.id,
      name: result.name,
      price_increase: period.price_increase,
      start_date: result.start_date,
      end_date: result.end_date,
      active: this.normalizeActive(result.is_active),
    };
  },

  async update(id: string | number, period: FestivalPeriodUpdate): Promise<FestivalPeriod> {
    const body: any = {};
    if (period.name !== undefined) body.name = period.name;
    if (period.start_date !== undefined) body.start_date = period.start_date;
    if (period.end_date !== undefined) body.end_date = period.end_date;
    if (period.price_increase !== undefined) {
      body.price_multiplier = 1 + (period.price_increase / 100);
    }
    if (period.active !== undefined) {
      body.is_active = period.active;
    }

    const res = await apiClient.patch(`/api/newspaper/ad-special-day/${id}/`, body) as any;
    const result = res.data || res;

    if (!result.id) {
      return (await this.getById(id))!;
    }

    return {
      id: result.id,
      name: result.name,
      price_increase: Math.round(((typeof result.price_multiplier === 'string' ? parseFloat(result.price_multiplier) : result.price_multiplier) - 1) * 100),
      start_date: result.start_date,
      end_date: result.end_date,
      active: this.normalizeActive(result.is_active),
    };
  },

  async toggle(id: string | number, active: boolean): Promise<FestivalPeriod> {
    return this.update(id, { active });
  },

  async delete(id: string | number): Promise<void> {
    try {
      await apiClient.delete(`/api/newspaper/ad-special-day/${id}/`);
    } catch (error) {
      console.error(`❌ Error deleting festival period:`, error);
      throw error;
    }
  },
};
