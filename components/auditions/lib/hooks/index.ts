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
import { api } from "@/shared/lib/api/client";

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

  const res: any = await api.uploadFile(
    "/audition-projects/send-offer/",
    formData,
  );

  return res.data;
}
