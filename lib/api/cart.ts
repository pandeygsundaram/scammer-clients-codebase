import { API_ENDPOINTS, apiRequest } from './config';

export interface CartItem {
  id?: string | number;
  format_id: string | number;
  position_id: string | number;
  date: string;
  quantity?: number;
  price?: number;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export interface CartItemCreate {
  format_id: string | number;
  position_id: string | number;
  date: string;
  quantity?: number;
  [key: string]: any;
}

export interface CartItemUpdate {
  format_id?: string | number;
  position_id?: string | number;
  date?: string;
  quantity?: number;
  [key: string]: any;
}

export const cartAPI = {
  async getAll(): Promise<CartItem[]> {
    return apiRequest<CartItem[]>(API_ENDPOINTS.cart.getAll, {
      method: 'GET',
    });
  },

  async getById(id: string | number): Promise<CartItem | null> {
    try {
      return await apiRequest<CartItem>(API_ENDPOINTS.cart.getById(id), {
        method: 'GET',
      });
    } catch (error) {
      return null;
    }
  },

  async create(item: CartItemCreate): Promise<CartItem> {
    return apiRequest<CartItem>(API_ENDPOINTS.cart.create, {
      method: 'POST',
      body: JSON.stringify(item),
    });
  },

  async update(id: string | number, item: CartItemUpdate): Promise<CartItem> {
    return apiRequest<CartItem>(API_ENDPOINTS.cart.update(id), {
      method: 'PATCH',
      body: JSON.stringify(item),
    });
  },

  async delete(id: string | number): Promise<void> {
    return apiRequest<void>(API_ENDPOINTS.cart.delete(id), {
      method: 'DELETE',
    });
  },
};
