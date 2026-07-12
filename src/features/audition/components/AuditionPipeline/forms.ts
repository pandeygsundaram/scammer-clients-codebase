export type CallbackScheduleForm = {
  date: string;
  call_time_from: string;
  call_time_to: string;
  location: string;
  address: string;
  state: string;
  city: string;
  pincode: string;
  google_map_link: string;
  subject: string;
  message: string;
};

export const EMPTY_CALLBACK_FORM: CallbackScheduleForm = {
  date: "",
  call_time_from: "",
  call_time_to: "",
  location: "",
  address: "",
  state: "",
  city: "",
  pincode: "",
  google_map_link: "",
  subject: "",
  message: "",
};

export type RejectionMessageForm = { subject: string; reject_reason: string };
export const EMPTY_REJECTION_MESSAGE_FORM: RejectionMessageForm = { subject: "", reject_reason: "" };

export type ShootingScheduleMode = "shooting_details" | "confirmation_message";
export type ShootingScheduleForm = {
  shooting_start_date: string;
  shooting_end_date: string;
  call_time_from: string;
  call_time_to: string;
  location: string;
  address: string;
  state: string;
  city: string;
  pincode: string;
  google_map_link: string;
  subject: string;
  message: string;
};
export const EMPTY_SHOOTING_SCHEDULE_FORM: ShootingScheduleForm = {
  shooting_start_date: "", shooting_end_date: "", call_time_from: "", call_time_to: "",
  location: "", address: "", state: "", city: "", pincode: "", google_map_link: "",
  subject: "", message: "",
};

export type PaymentMethod = "full_payment" | "installment";
export type PaymentStructureItem = { milestone: string; percentage: string; amount: string };
export type PaymentNegotiationForm = {
  professional_fee: string;
  total_shoot_days: string;
  shooting_start_date: string;
  shooting_end_date: string;
  subject: string;
  message: string;
  payment_method: PaymentMethod;
  payment_due_date: string;
  payment_note: string;
  payment_structures: PaymentStructureItem[];
};
export const DEFAULT_PAYMENT_STRUCTURES: PaymentStructureItem[] = [
  { milestone: "On Signing Agreement", percentage: "25", amount: "" },
  { milestone: "During Shoot", percentage: "25", amount: "" },
  { milestone: "On Dubbing / Post Production", percentage: "25", amount: "" },
  { milestone: "Before Publicity / Release", percentage: "25", amount: "" },
];
export const createEmptyPaymentNegotiationForm = (): PaymentNegotiationForm => ({
  professional_fee: "", total_shoot_days: "", shooting_start_date: "", shooting_end_date: "",
  subject: "", message: "", payment_method: "full_payment", payment_due_date: "", payment_note: "",
  payment_structures: DEFAULT_PAYMENT_STRUCTURES.map((item) => ({ ...item })),
});

export type ExtendTimelineForm = { new_date: string; subject: string; message: string };
export const EMPTY_EXTEND_TIMELINE_FORM: ExtendTimelineForm = { new_date: "", subject: "", message: "" };
