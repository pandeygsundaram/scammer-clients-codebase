import {
  bookingDeadlineAPI,
  issuePricingAPI,
} from '@/lib/api/issuePricing';

import { MEDIA_TYPE } from './pricing.constants';

export const magazinePricingAPI = {
  getUpcomingEntries() {
    return issuePricingAPI.getAll(MEDIA_TYPE);
  },

  getExpiredEntries() {
    return issuePricingAPI.getExpired(MEDIA_TYPE);
  },

  createEdition(payload: {
    name: string;
    start_date: string;
    price_multiplier: number;
  }) {
    return issuePricingAPI.create({
      media_type: MEDIA_TYPE,
      ...payload,
    });
  },

  updateEdition(
    id: string,
    payload: Partial<{
      name: string;
      start_date: string;
      price_multiplier: number;
      is_active: boolean;
    }>,
  ) {
    return issuePricingAPI.update(id, payload);
  },

  deleteEdition(id: string) {
    return issuePricingAPI.delete(id);
  },

  getBookingDeadline() {
    console.log("Fteching----",MEDIA_TYPE)
    return bookingDeadlineAPI.get(MEDIA_TYPE);
  },

  updateBookingDeadline(id: string, booking_deadline: number) {
    return bookingDeadlineAPI.update(id, { booking_deadline });
  },
};
