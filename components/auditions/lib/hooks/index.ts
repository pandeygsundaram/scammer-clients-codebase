"use client";

import { useEffect, useCallback, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/shared/store/hooks";
import { useToast } from "@/hooks/use-toast";
import {
  // fetchAuditions,
  fetchAuditionById,
  fetchStatistics,
  createAudition,
  updateAudition,
  deleteAudition,
  setFilters,
  clearFilters,
  selectAudition,
  clearSelectedAudition,
  toggleSelectAudition,
} from "@/components/auditions/redux/auditionSlice";
import { useRouter, useSearchParams } from "next/navigation";
import { api, apiClient } from "@/shared/lib/api/client";
import { RoleData } from "../../components/CreateAudition/CreateAudition";

export const useAuditions = () => {
  const dispatch = useAppDispatch();
  const state = useAppSelector((state) => state.audition);

  // Load on mount
  useEffect(() => {
    dispatch(fetchStatistics());
  }, []);

  return {
    // State
    auditions: state.auditions,
    selectedAudition: state.selectedAudition,
    statistics: state.statistics,
    filters: state.filters,
    loading: state.loading,
    error: state.error,
    selectedIds: state.selectedIds,

    // Thunks
    loadAuditions: (filters?: any) =>
      dispatch(fetchAuditionById(filters || state.filters)),
    loadAuditionById: (id: string) => dispatch(fetchAuditionById(id)),
    loadStatistics: () => dispatch(fetchStatistics()),
    create: (data: any) => dispatch(createAudition(data)),
    createNew: (data: any) => dispatch(createAudition(data)), // Alias for compatibility
    update: (id: string, data: any) => dispatch(updateAudition({ id, data })),
    delete: (id: string) => dispatch(deleteAudition(id)),

    // Sync actions
    setFilters: (filters: any) => dispatch(setFilters(filters)),
    clearFilters: () => dispatch(clearFilters()),
    selectAudition: (id: string) => dispatch(selectAudition(id)),
    toggleSelectAudition: (id: string) => dispatch(toggleSelectAudition(id)),
    clearSelected: () => dispatch(clearSelectedAudition()),
  };
};

export const useAuditionFilters = () => {
  const { filters, setFilters, loadAuditions } = useAuditions();

  const updateFilter = useCallback(
    (key: string, value: any) => {
      const newFilters = { ...filters, [key]: value };
      setFilters(newFilters);
      loadAuditions(newFilters);
    },
    [filters, setFilters, loadAuditions],
  );

  const updateSearch = useCallback(
    (search: string) => updateFilter("search", search),
    [updateFilter],
  );

  const updateStatus = useCallback(
    (status: string) => updateFilter("status", status),
    [updateFilter],
  );

  const updateSort = useCallback(
    (sort: string) => updateFilter("sort", sort),
    [updateFilter],
  );

  return {
    filters,
    updateFilter,
    updateSearch,
    updateStatus,
    updateSort,
  };
};

export const useAuditionActions = () => {
  const { create: createNew, update, delete: deleteAudition } = useAuditions();
  const { toast } = useToast();

  const handleCreate = useCallback(
    async (data: any) => {
      try {
        await createNew(data);
        toast({
          title: "Success",
          description: "Audition created successfully",
        });
        return true;
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to create audition",
          variant: "destructive",
        });
        return false;
      }
    },
    [createNew, toast],
  );

  const handleUpdate = useCallback(
    async (id: string, data: any) => {
      try {
        await update(id, data);
        toast({
          title: "Success",
          description: "Audition updated successfully",
        });
        return true;
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to update audition",
          variant: "destructive",
        });
        return false;
      }
    },
    [update, toast],
  );

  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await deleteAudition(id);
        toast({
          title: "Success",
          description: "Audition deleted successfully",
        });
        return true;
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete audition",
          variant: "destructive",
        });
        return false;
      }
    },
    [deleteAudition, toast],
  );

  return {
    handleCreate,
    handleUpdate,
    handleDelete,
  };
};

export function useIntersection(callback: () => void) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && callback(),
      { threshold: 0.7 },
    );

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [callback]);

  return ref;
}

export const useAuditionTab = () => {
  const searchParams = useSearchParams();
  const router = useRouter();

  const setAuditionTab = useCallback(
    (tab: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", tab);
      router.push(`?${params.toString()}`);
    },
    [router, searchParams],
  );

  return { setAuditionTab };
};

export async function handleForm(
  payload: any,
  selectedTalent: string,
  project: any,
) {
  const formData = new FormData();

  formData.append("receiver", selectedTalent);
  formData.append("role_category", payload.role_category);
  formData.append("project_type", project.project_type.id);
  formData.append("payment_basis", payload.payment_basis);

  formData.append("category", payload.category);
  formData.append("title", payload.title);
  formData.append("subject", payload.subject);
  formData.append("description", payload.description);
  formData.append("message", payload.message);
  formData.append("character_arc", payload.character_arc);
  formData.append("main_char_relation", payload.main_char_relation);
  formData.append("character_type", payload.character_type);
  formData.append("dialogue_amount", payload.dialogue_amount);
  formData.append("has_character_info", "true");

  formData.append("has_audition_data", "true");
  formData.append("audition_format", payload.audition_format);
  formData.append("submission_deadline", payload.submission_deadline);
  formData.append("audition_script", payload.audition_script);

  formData.append("total_amount", payload.total_amount);
  formData.append("address", "Address 1");
  formData.append("city", payload.city);
  formData.append("state", payload.state);
  formData.append("pincode", payload.pincode);
  formData.append("map_location", payload.map_location);

  formData.append("shoot_date_from", payload.shoot_date_from);
  formData.append("shoot_date_to", payload.shoot_date_to);
  formData.append("responded_by", payload.responded_by);

  const res: any = await apiClient.uploadFile(
    "/audition-projects/send-offer/",
    formData,
  );

  return res;
}

export type AuditionListItem = {
  id: string;
  type: string;
  title: string;
  experience_level: string;
  num_of_opening: number;
  description: string | null;
  project_setup: {
    id: string;
    project_name: string;
    movie: {
      id: string;
      title: string;
    };
    created_at?: string; // optional (not present in detail API)
  };
  payment: {
    id: string;
    payment_basis: {
      id: string;
      name: string;
      code: string;
      description: string | null;
    };
    total_amount: string;
    rate_negotiable: boolean;
    payment_description: string | null;
  };
  audition_end_date: string | null;
  no_of_application?: number;
  shortlisted?: number;
  created_at?: string;
};

export function normalizeAuditionDetailToListItem(
  detail: any,
): AuditionListItem {
  return {
    id: detail.id,

    // normalize type (API gives enum like cast_actor)
    type:
      detail.type === "cast_actor"
        ? "Cast / Actor"
        : detail.type === "crew_technician"
          ? "Crew / Technician"
          : detail.type || "",

    title: detail.title,

    // normalize experience_level (API gives enum)
    experience_level: detail.experience_requirements.experience_level.name,

    num_of_opening: detail.num_of_opening,
    description: detail.description ?? null,

    project_setup: {
      id: detail.project_setup?.id,
      project_name: detail.project_setup?.project_name,
      movie: {
        id: detail.project_setup?.movie?.id,
        title: detail.project_setup?.movie?.title,
      },
      // detail API doesn’t provide created_at – keep old value if exists
    },

    payment: {
      id: detail.payment?.id,
      payment_basis: {
        id: detail.payment?.payment_basis?.id,
        name: detail.payment?.payment_basis?.name,
        code: detail.payment?.payment_basis?.code,
        description: detail.payment?.payment_basis?.description ?? null,
      },
      total_amount: detail.payment?.total_amount,
      rate_negotiable: detail.payment?.rate_negotiable ?? false,
      payment_description: detail.payment?.payment_description ?? null,
    },

    audition_end_date: detail.audition_end_date ?? null,

    // These fields exist only in list API, not detail API → preserve previous values
    no_of_application: undefined,
    shortlisted: undefined,
    created_at: undefined,
  };
}

export function normalizeAuditionResponse(apiData: any): RoleData {
  return {
    id: apiData.id,
    roleFor: apiData.type === "cast_actor" ? "Cast" : "Crew",
    roleType: apiData.type,

    characterName: apiData.title,
    role_category: apiData.role_category?.id ?? null,
    experienceLevel: apiData.experience_level ?? "",
    numberOfOpenings: apiData.num_of_opening ?? 0,
    characterDescription: apiData.description ?? "",

    department: apiData.department ?? null,
    position: apiData.position ?? "",
    other_department: apiData.other_department ?? "",
    other_subdepartment: apiData.other_subdepartment ?? "",
    subdepartment: apiData.subdepartment ?? null,
    internship_category: apiData.payment?.internship_category ?? "",

    gender: apiData.gender_role?.join(", ") ?? "",
    ageRangeMin: apiData.age_from ?? 0,
    ageRangeMax: apiData.age_to ?? 0,

    characterType: apiData.character?.character_type ?? "",
    sceneCount: apiData.character?.scenes ?? "",
    dialogueType: apiData.character?.dialogue_amount ?? "",
    characterArc: apiData.character?.character_arc ?? "",
    relationshipToProtagonist: apiData.character?.main_char_relation ?? "",

    auditionFormat: apiData.audition_format ?? "",
    auditionLocation: apiData.audition_address ?? "",
    auditionCity: apiData.audition_city ?? "",
    auditionState: apiData.audition_state ?? "",
    auditionPinCode: apiData.audition_pin ?? "",
    has_audition_timing: apiData.has_audition_timing ?? false,

    audition_start_time: apiData.audition_start_time ?? "",
    audition_end_time: apiData.audition_end_time ?? "",

    auditionStartDate: apiData.audition_start_date ?? "",
    auditionEndDate: apiData.audition_end_date ?? "",
    callbackDate: apiData.callback_date ?? "",

    auditionMapLink: apiData.audition_map_link ?? "",
    shootingMapLink: apiData.shooting_map_link ?? "",
    shootingPinCode: apiData.shooting_pin ?? "",
    callSheetStartTime: apiData.call_sheet_start_time ?? "",
    callSheetEndTime: apiData.callsheet_end_time ?? "",

    shootingLocation: apiData.location_info ?? "",
    shootingCity: apiData.shooting_city ?? "",
    shootingCountry: apiData.shooting_country ?? "",
    travelRequired: apiData.travel_option ?? [],
    shootingStartDate: apiData.shooting_start_date ?? "",
    shootingEndDate: apiData.shooting_end_date ?? "",
    totalShootDays: apiData.total_days ?? 0,
    workDaysPerWeek: apiData.work_day_per_week ?? "",
    estimatedWrapDate: apiData.estimated_wrap_day ?? "",

    unionAffiliation: apiData.union_affiliation ?? "",
    unionJurisdiction: apiData.union_jurisdiction ?? "",
    unionWaiver: apiData.open_to_non_union_member ?? false,

    heightMin: apiData.physical_requirements?.height_min ?? "",
    heightMax: apiData.physical_requirements?.height_max ?? "",
    weightRequirement: apiData.physical_requirements?.weight_build_note ?? "",
    build:
      apiData.physical_requirements?.body_type?.map((b: any) => b.id) ?? [],
    skinTone:
      apiData.physical_requirements?.skin_tone?.map((s: any) => s.id) ?? [],
    ethnicity:
      apiData.physical_requirements?.ethnicity?.map((a: any) => a.id) ?? [],
    hairType: apiData.physical_requirements?.hair_type?.id ?? "",
    facialHair: apiData.physical_requirements?.hair_facial?.id ?? "",
    distinctiveFeatures:
      apiData.physical_requirements?.distinctive_feature ?? "",

    languageFluency:
      apiData.skill_requirements?.language_skills?.map((l: any) => l.id) ?? [],
    actingSkills:
      apiData.skill_requirements?.acting_skills?.map((s: any) => s.id) ?? [],
    physicalSkills:
      apiData.skill_requirements?.physical_skills?.map((s: any) => s.id) ?? [],
    musicalSkills:
      apiData.skill_requirements?.musical_skills?.map((s: any) => s.id) ?? [],
    otherTalents: apiData.skill_requirements?.other_talents ?? "",

    intimacyLevel: apiData.content_requirements?.intimacy_level?.id ?? "",
    nudityLevel: apiData.content_requirements?.nudity_level?.id ?? "",
    intimacyCoordinator:
      apiData.content_requirements?.intimacy_coordination ?? false,
    specialEffects: apiData.content_requirements?.special_effect ?? false,
    sensitiveContent: apiData.content_requirements?.sensitive_content ?? "",
    previousWorkType:
      apiData.experience_requirements?.work_type?.map((w: any) => w.id) ?? [],

    paymentStructure: apiData.payment?.payment_structure ?? "",
    paymentBasis: apiData.payment?.payment_basis?.id ?? null,
    compensationType: apiData.payment?.payment_basis?.id ?? null,
    rateAmount: apiData.payment?.total_amount ?? "",
    rateNegotiable: apiData.payment?.rate_negotiable ?? false,
    advancePayment: apiData.payment?.advance_payment?.id ?? "",
    balancePayment: apiData.payment?.balance_payment?.id ?? "",
    overtimeRate: apiData.payment?.over_time_rate?.id ?? "",
    holidayRate: apiData.payment?.holiday_rate?.id ?? "",
    custom_additional_compensations:
      apiData.payment?.custom_additional_compensations ?? [],
    paymentSchedule: apiData.payment?.payment_schedule ?? "",
    gstBillRequired: apiData.payment?.gst_bill_required ? "yes" : "no",
    tdsApplicable: apiData.payment?.tds_applicable ?? false,
    paymentNotes: apiData.payment?.payment_description ?? "",
    travelExpenses: apiData.payment?.out_station_travel_covered ?? false,
    perDiem: apiData.payment?.daily_allowances ?? null,
    perDiemAmount: apiData.payment?.daily_allowances ?? "",
    accommodation: apiData.payment?.accommodation?.id ?? "",
    meals: apiData.payment?.food_on_set?.id ?? "",
    transportation: apiData.payment?.transport?.id ?? "",
    parkingProvided: apiData.payment?.transport?.code ?? false,
    insuranceProvided: apiData.payment?.insurance_provided ?? false,
    certificateProvided: apiData.payment?.certificate_provided ?? false,
    collegeCredit: apiData.payment?.college_credit_available ?? false,

    pickUp: {
      pickup_address: apiData.pickup_dropdown?.pickup_address ?? "",
      pick_up_city: apiData.pickup_dropdown?.pick_up_city ?? "",
      pick_up_state: apiData.pickup_dropdown?.pick_up_state ?? "",
      pick_up_pincode: apiData.pickup_dropdown?.pick_up_pincode ?? "",
      pick_up_google_map_location:
        apiData.pickup_dropdown?.pick_up_google_map_location ?? "",
      pick_up_time: apiData.pickup_dropdown?.pick_up_time ?? "",

      drop_off_address: apiData.pickup_dropdown?.drop_off_address ?? "",
      drop_off_city: apiData.pickup_dropdown?.drop_off_city ?? "",
      drop_off_state: apiData.pickup_dropdown?.drop_off_state ?? "",
      drop_off_pincode: apiData.pickup_dropdown?.drop_off_pincode ?? "",
      drop_off_google_map_location:
        apiData.pickup_dropdown?.drop_off_google_map_location ?? "",
      drop_off_time: apiData.pickup_dropdown?.drop_off_time ?? "",
    },

    payment_made_in: "",
    payment_made_in_custom: "",
    advance_payment_custom: "",
    payment_schedule_custom: "",
    holiday_rate_custom: "",
    over_time_rate_custom: "",
  };
}
