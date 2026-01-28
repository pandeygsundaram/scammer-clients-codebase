/**
 * Centralized hooks for auditions module
 * All audition-related hooks consolidated in one place
 * @module auditions/lib/hooks
 */

"use client";

import { useEffect, useCallback } from "react";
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

/**
 * Main hook for auditions data and operations
 * Provides access to auditions list, filters, selection, and CRUD operations
 */
export const useAuditions = () => {
  const dispatch = useAppDispatch();
  const state = useAppSelector((state) => state.audition);

  // Load on mount
  useEffect(() => {
    // dispatch(fetchAuditionById(state.filters));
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

/**
 * Hook for audition filter management
 * Provides filter state and update functions for search, status, sort
 */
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

/**
 * Hook for audition action handlers (create, update, delete)
 * Wraps CRUD operations with toast notifications
 */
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
