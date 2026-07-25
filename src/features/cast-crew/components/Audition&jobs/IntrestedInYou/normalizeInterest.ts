/**
 * Maps an `Offer` row from `GET /api/audition-projects/offer-listing/`
 * (Django `SendofferSchema`) onto the display-ready shape `InterestCard`
 * renders.
 *
 * The card reads flat, pre-formatted strings - it does no formatting of its
 * own - so everything here resolves to a string or a boolean, never null.
 */

export interface NormalizedInterest {
  id: string;
  status: string;
  production: string;
  productionLogo: string;
  producer: string;
  producerCompany: string;
  verified: boolean;
  companyRating: string;
  companyReviews: string;
  memberSince: string;
  role: string;
  roleType: string;
  type: string;
  description: string;
  pay: string;
  duration: string;
  location: string;
  mapLink: string;
  shootDates: string;
  receivedDate: string;
  responseDeadline: string;
  submissionDeadline: string;
  subject: string;
  message: string;
  script: string;
  auditionScript: string;
  auditionFormat: string;
  hasAuditionData: boolean;
  hasCharacterInfo: boolean;
  characterArc: string;
  characterType: string;
  dialogueAmount: string;
  mainCharRelation: string;
}

const DATE_OPTS: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "short",
  year: "numeric",
};

function formatDate(value?: string | null): string {
  if (!value) return "";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? ""
    : parsed.toLocaleDateString("en-IN", DATE_OPTS);
}

/** "12 Mar 2026 - 20 Mar 2026", or just one side when the other is missing. */
function formatDateRange(from?: string | null, to?: string | null): string {
  const start = formatDate(from);
  const end = formatDate(to);
  if (start && end) return `${start} - ${end}`;
  return start || end;
}

function formatAmount(amount?: string | number | null): string {
  if (amount === null || amount === undefined || amount === "") return "";
  const numeric = Number(amount);
  if (Number.isNaN(numeric)) return String(amount);
  return `₹${numeric.toLocaleString("en-IN")}`;
}

/** Joins the non-empty parts of an address into one line. */
function joinParts(...parts: Array<string | null | undefined>): string {
  return parts.filter((p) => p && String(p).trim()).join(", ");
}

export function normalizeInterest(raw: any): NormalizedInterest {
  const offer = raw ?? {};
  const production = offer.production_details ?? {};
  const payment = offer.payment ?? {};

  // The offer's own pay line: total plus the basis it is charged on.
  const total = formatAmount(payment.total_amount);
  const basis = payment.payment_basis || "";
  const pay = total ? (basis ? `${total} / ${basis}` : total) : "";

  return {
    id: offer.id ?? "",
    status: offer.status ?? "",

    // Sender (the production house that sent the offer)
    production: offer.project_title || production.brand_name || "",
    productionLogo: production.image || "",
    producer: production.screen_name || production.registered_name || "",
    producerCompany: production.brand_name || production.registered_name || "",
    verified: Boolean(production.user_type),
    companyRating: "",
    companyReviews: "",
    memberSince: formatDate(production.created_at),

    // Role
    role: offer.title || offer.role_category || "",
    roleType: offer.role_category || offer.sub_department || "",
    type: offer.project_type || offer.category || "",
    description: offer.description || "",

    pay,
    duration: offer.total_days ? `${offer.total_days} days` : "",

    location: joinParts(
      offer.shooting_address,
      offer.shooting_city || offer.city_shooting,
      offer.shooting_state || offer.state_shooting,
    ),
    mapLink: offer.shooting_location_map_link || "",
    shootDates: formatDateRange(
      offer.shooting_start_date,
      offer.shooting_end_date,
    ),

    receivedDate: formatDate(offer.created_at),
    // `response_within` is a day count from when the offer landed.
    responseDeadline: offer.response_within
      ? `${offer.response_within} days`
      : "",
    submissionDeadline: formatDateRange(
      offer.audition_start_date,
      offer.audition_end_date,
    ),

    subject: offer.title || "",
    message: offer.note || offer.description || "",

    script: offer.script || "",
    auditionScript: offer.script || "",
    auditionFormat: offer.audition_format || "",
    hasAuditionData: Boolean(
      offer.audition_format ||
        offer.audition_start_date ||
        offer.has_audition_video,
    ),

    hasCharacterInfo: Boolean(offer.has_character_info),
    characterArc: offer.character_arc || "",
    characterType: offer.character_type || "",
    dialogueAmount: offer.dialogue_amount || "",
    mainCharRelation: offer.main_char_relation || "",
  };
}

/**
 * `OfferAction.AVAILABLE_STATUS` from the Django model, for the availability
 * picker on the Accept tab.
 *
 * NOTE: the third choice is stored value-first as `("Dates Negotiable",
 * "dates_negotiable")` while the other two are `(code, Label)` - the pair is
 * inverted in `apps/audition_projects/models.py`. The value below is what the
 * backend actually validates against; flagged to BE to normalise.
 */
export const AVAILABLE_STATUS: { value: string; label: string }[] = [
  { value: "fully_available_for_date", label: "Fully Available For Dates" },
  { value: "partially_available", label: "Partially Available" },
  { value: "Dates Negotiable", label: "Dates Negotiable" },
];
