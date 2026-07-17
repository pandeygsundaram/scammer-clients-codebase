import apiClient from "@/lib/api-client";
import type {
  CallbackScheduleForm,
  ExtendTimelineForm,
  PaymentNegotiationForm,
  RejectionMessageForm,
  ShootingScheduleForm,
  ShootingScheduleMode,
} from "../domain/forms";
import { calculateInclusiveDays } from "../domain/application-utils";

export interface PrivateChatRoom {
  id: number;
  name: string;
  slug: string;
  is_group: boolean;
}

export interface MessageSuggestion {
  id: string;
  status: string;
  message: string;
  created_at: string;
}

export async function getMessageSuggestions(
  status: string,
): Promise<MessageSuggestion[]> {
  const response = await apiClient.get(
    "/audition-projects/message-suggestions/",
    { params: { status } },
  );
  const payload = (response as any)?.data ?? response;
  const suggestions = payload?.data ?? payload;
  return Array.isArray(suggestions) ? suggestions : [];
}

export async function getApplicationChatRoom(
  applicationId: string,
): Promise<PrivateChatRoom> {
  const response = await apiClient.post("/application-room/", {
    application: applicationId,
  });
  const payload = (response as any)?.data ?? response;
  return (payload?.data ?? payload) as PrivateChatRoom;
}

export async function sendCallbackSchedule(
  applicationId: string,
  form: CallbackScheduleForm,
) {
  return apiClient.post("/audition-projects/callback-schedule/", {
    application: applicationId,
    date: form.date,
    call_time_from: form.call_time_from,
    call_time_to: form.call_time_to,
    location: form.location.trim(),
    address: form.address.trim(),
    state: form.state.trim(),
    city: form.city.trim(),
    pincode: form.pincode.trim(),
    google_map_link: form.google_map_link.trim(),
    subject: form.subject.trim(),
    message: form.message.trim(),
  });
}

export async function sendRejectionMessage(
  applicationId: string,
  form: RejectionMessageForm,
) {
  return apiClient.patch(`/audition-projects/application-listing/${applicationId}/status/`, {
    application_status: "rejected",
    subject: form.subject.trim(),
    reject_reason: form.reject_reason.trim(),
  });
}

export async function sendShootingSchedule(
  applicationId: string,
  mode: ShootingScheduleMode,
  form: ShootingScheduleForm,
) {
  const payload: Record<string, unknown> = {
    application: applicationId,
    subject: form.subject.trim(),
    message: form.message.trim(),
  };

  if (mode === "shooting_details") {
    const totalShootDays = calculateInclusiveDays(
      form.shooting_start_date,
      form.shooting_end_date,
    );

    const optionalDetails = {
      total_shoot_days: totalShootDays || undefined,
      shooting_start_date: form.shooting_start_date,
      shooting_end_date: form.shooting_end_date,
      call_time_from: form.call_time_from,
      call_time_to: form.call_time_to,
      location: form.location.trim(),
      address: form.address.trim(),
      state: form.state.trim(),
      city: form.city.trim(),
      pincode: form.pincode.trim(),
      google_map_link: form.google_map_link.trim(),
    };

    Object.entries(optionalDetails).forEach(([key, value]) => {
      if (value) payload[key] = value;
    });
  }

  return apiClient.post("/audition-projects/shooting-schedule/", payload);
}

export async function sendPaymentNegotiation(
  applicationId: string,
  form: PaymentNegotiationForm,
) {
  const totalShootDays = calculateInclusiveDays(
    form.shooting_start_date,
    form.shooting_end_date,
  );

  const payload: Record<string, unknown> = {
    application: applicationId,
    professional_fee: Number(form.professional_fee),
    total_shoot_days: totalShootDays,
    shooting_start_date: form.shooting_start_date,
    shooting_end_date: form.shooting_end_date,
    subject: form.subject.trim(),
    message: form.message.trim(),
    payment_method: form.payment_method,
    payment_note: form.payment_note.trim(),
  };

  if (form.payment_method === "full_payment") {
    payload.payment_due_date = form.payment_due_date;
  } else {
    payload.payment_structures = form.payment_structures.map((item) => ({ ...item }));
  }

  return apiClient.post("/audition-projects/payment-negotiation/", payload);
}

export async function extendAuditionTimeline(roleId: string, form: ExtendTimelineForm) {
  return apiClient.post(`/audition-projects/audition-role/${roleId}/extend-expiry/`, {
    new_date: form.new_date,
    subject: form.subject.trim(),
    message: form.message.trim(),
  });
}

export function getApiError(error: unknown, fallback: string): string {
  const candidate = error as { response?: { data?: { message?: string; detail?: string } } };
  return candidate.response?.data?.message ?? candidate.response?.data?.detail ?? fallback;
}