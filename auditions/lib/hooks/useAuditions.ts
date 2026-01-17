// app/auditions/hooks/useAuditions.ts
'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/shared/store/hooks';
import {
  fetchAuditions,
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
} from '../../redux/auditionSlice';

export const useAuditions = () => {
  const dispatch = useAppDispatch();
  const state = useAppSelector((state) => state.audition);

  // Load on mount
  useEffect(() => {
    dispatch(fetchAuditions(state.filters));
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
      dispatch(fetchAuditions(filters || state.filters)),
    loadAuditionById: (id: string) => dispatch(fetchAuditionById(id)),
    loadStatistics: () => dispatch(fetchStatistics()),
    create: (data: any) => dispatch(createAudition(data)),
    update: (id: string, data: any) =>
      dispatch(updateAudition({ id, data })),
    delete: (id: string) => dispatch(deleteAudition(id)),

    // Sync actions
    setFilters: (filters: any) => dispatch(setFilters(filters)),
    clearFilters: () => dispatch(clearFilters()),
    selectAudition: (id: string) => dispatch(selectAudition(id)),
    toggleSelectAudition: (id: string) => dispatch(toggleSelectAudition(id)),
    clearSelected: () => dispatch(clearSelectedAudition()),
  };
};